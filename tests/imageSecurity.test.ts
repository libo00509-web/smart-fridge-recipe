import { afterEach, describe, expect, it, vi } from 'vitest';
import sharp from 'sharp';
import { prepareImages } from '../server/recognition';
import { preparePhoto } from '../src/recognition/photos.web';
import { recognitionMessages } from '../src/recognition/client';
import { MAX_FILE_BYTES } from '../src/recognition/imageLimits';

afterEach(() => vi.unstubAllGlobals());

const formats = ['png', 'jpeg', 'webp'] as const;
async function synthetic(format: (typeof formats)[number]) {
  return sharp({ create: { width: 4, height: 3, channels: 3, background: 'red' } })
    .toFormat(format)
    .toBuffer();
}
describe('bounded local image handling', () => {
  it.each(formats)('checks the declared type against actual %s pixels', async (format) => {
    const data = (await synthetic(format)).toString('base64');
    for (const mime of formats) {
      const result = prepareImages({
        consent: true,
        images: [{ data, mimeType: 'image/' + mime }],
      });
      if (mime !== format) await expect(result).rejects.toThrow('INVALID_IMAGE');
      else {
        const [jpg] = await result;
        expect((await sharp(jpg).metadata()).format).toBe('jpeg');
      }
    }
  });
  it('rejects a truncated PNG even with matching signature', async () => {
    const data = (await synthetic('png')).subarray(0, 12).toString('base64');
    await expect(
      prepareImages({ consent: true, images: [{ data, mimeType: 'image/png' }] }),
    ).rejects.toThrow('INVALID_IMAGE');
  });
  it('stops cancelled server work before processing a batch', async () => {
    await expect(
      prepareImages({ consent: true, images: [{}] }, AbortSignal.abort()),
    ).rejects.toThrow('TIMEOUT');
  });
  const asset = { uri: 'blob:synthetic', width: 4, height: 3 };
  it('rejects oversized inputs and remote URIs before loading', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    for (const change of [{ width: 6000, height: 4001 }, { fileSize: MAX_FILE_BYTES + 1 }]) {
      await expect(preparePhoto({ ...asset, ...change })).rejects.toThrow(
        recognitionMessages.IMAGE_TOO_LARGE!,
      );
    }
    await expect(
      preparePhoto({ ...asset, uri: 'https://invalid.example/image.png' }),
    ).rejects.toThrow(recognitionMessages.INVALID_IMAGE!);
    expect(fetch).not.toHaveBeenCalled();
  });
  async function file(type = 'image/png') {
    return new File([new Uint8Array(await synthetic('png'))], 'synthetic.png', { type });
  }
  it('checks file signature before browser decoding', async () => {
    const decode = vi.fn();
    vi.stubGlobal('createImageBitmap', decode);
    await expect(preparePhoto({ ...asset, file: await file('image/jpeg') })).rejects.toThrow(
      recognitionMessages.INVALID_IMAGE!,
    );
    expect(decode).not.toHaveBeenCalled();
  });
  it('closes an oversized decoded bitmap even when the picker underestimated its size', async () => {
    const close = vi.fn();
    vi.stubGlobal('createImageBitmap', async () => ({ width: 6000, height: 4001, close }));
    await expect(preparePhoto({ ...asset, file: await file() })).rejects.toThrow(
      recognitionMessages.IMAGE_TOO_LARGE!,
    );
    expect(close).toHaveBeenCalledOnce();
  });
  it('clears the canvas and closes the bitmap on rendering failure', async () => {
    const close = vi.fn();
    const canvas = { width: 0, height: 0, getContext: () => null };
    vi.stubGlobal('createImageBitmap', async () => ({ ...asset, close }));
    vi.stubGlobal('document', { createElement: () => canvas });
    await expect(preparePhoto({ ...asset, file: await file() })).rejects.toThrow(
      recognitionMessages.INVALID_IMAGE!,
    );
    expect(close).toHaveBeenCalledOnce();
    expect([canvas.width, canvas.height]).toEqual([0, 0]);
  });
});
