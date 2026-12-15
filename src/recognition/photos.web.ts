import {
  exceedsPhotoLimits,
  imageMime,
  MAX_FILE_BYTES,
  MAX_PIXELS,
  MAX_UPLOAD_BYTES,
} from './imageLimits';
import type { ImagePickerAsset } from 'expo-image-picker';
import { recognitionMessages } from './client';
export async function preparePhoto(
  photo: ImagePickerAsset,
  signal?: AbortSignal,
  budget?: number,
): Promise<{ data: string; mimeType: string }> {
  if (exceedsPhotoLimits(photo)) throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
  let bitmap: ImageBitmap | undefined;
  let canvas: HTMLCanvasElement | undefined;
  try {
    signal?.throwIfAborted();
    if (!photo.file && !/^(blob:|data:image\/(jpeg|png|webp);base64,)/i.test(photo.uri))
      throw new Error();
    const blob = photo.file ?? (await (await fetch(photo.uri, { signal })).blob());
    if (blob.size > MAX_FILE_BYTES) throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    const header = new Uint8Array(await blob.slice(0, 12).arrayBuffer());
    if (!blob.type || imageMime(header) !== blob.type) throw new Error();
    signal?.throwIfAborted();
    bitmap = await createImageBitmap(blob);
    signal?.throwIfAborted();
    if (!bitmap.width || !bitmap.height) throw new Error();
    if (bitmap.width * bitmap.height > MAX_PIXELS)
      throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    const ratio = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(recognitionMessages.INVALID_IMAGE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    bitmap = undefined;
    let data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    if (budget)
      for (const quality of [0.65, 0.5]) {
        if (!data || data.length * 0.75 <= budget) break;
        data = canvas.toDataURL('image/jpeg', quality).split(',')[1];
      }
    if (
      data &&
      (data.length * 3) / 4 - (data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0) >
        Math.min(MAX_UPLOAD_BYTES, budget ?? MAX_UPLOAD_BYTES)
    )
      throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    if (!data) throw new Error(recognitionMessages.INVALID_IMAGE);
    return { data, mimeType: 'image/jpeg' };
  } catch (error) {
    if (signal?.aborted) throw new Error(recognitionMessages.TIMEOUT);
    if (error instanceof Error && error.message === recognitionMessages.IMAGE_TOO_LARGE)
      throw error;
    throw new Error(recognitionMessages.INVALID_IMAGE);
  } finally {
    bitmap?.close();
    if (canvas) canvas.width = canvas.height = 0;
  }
}
