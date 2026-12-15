export const MAX_PIXELS = 24_000_000;
export const MAX_FILE_BYTES = 12 * 1024 * 1024;
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;

export function exceedsPhotoLimits(photo: { fileSize?: number; width: number; height: number }) {
  return (photo.fileSize ?? 0) > MAX_FILE_BYTES || photo.width * photo.height > MAX_PIXELS;
}

// Reject unrelated formats before invoking a decoder. The signature alone is not validation.
export function imageMime(bytes: Uint8Array): string | undefined {
  const starts = (...prefix: number[]) => prefix.every((byte, i) => bytes[i] === byte);
  if (starts(0xff, 0xd8, 0xff)) return 'image/jpeg';
  if (starts(137, 80, 78, 71, 13, 10, 26, 10)) return 'image/png';
  if (
    starts(82, 73, 70, 70) &&
    bytes[8] === 87 &&
    bytes[9] === 69 &&
    bytes[10] === 66 &&
    bytes[11] === 80
  )
    return 'image/webp';
  return undefined;
}
