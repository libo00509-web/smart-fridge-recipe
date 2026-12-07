import type { ImagePickerAsset } from 'expo-image-picker';
import { recognitionMessages } from './client';
export async function preparePhoto(
  photo: ImagePickerAsset,
): Promise<{ data: string; mimeType: string }> {
  if ((photo.fileSize ?? 0) > 12 * 1024 * 1024)
    throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
  let bitmap: ImageBitmap;
  try {
    const blob = await (await fetch(photo.uri)).blob();
    if (blob.size > 12 * 1024 * 1024) throw new Error('size');
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(blob.type)) throw new Error('type');
    bitmap = await createImageBitmap(blob);
  } catch {
    throw new Error(recognitionMessages.INVALID_IMAGE);
  }
  try {
    if (bitmap.width * bitmap.height > 24_000_000)
      throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    const ratio = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error(recognitionMessages.INVALID_IMAGE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
    canvas.width = canvas.height = 0;
    if (!data) throw new Error(recognitionMessages.INVALID_IMAGE);
    return { data, mimeType: 'image/jpeg' };
  } finally {
    bitmap.close();
  }
}
