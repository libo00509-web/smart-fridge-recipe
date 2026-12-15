import type { ImagePickerAsset } from 'expo-image-picker';
// Native transport is not enabled: the server is intentionally Mac loopback-only.
// Keep camera/gallery/manual/sample flows available without exposing a LAN service.
export async function preparePhoto(
  photo: ImagePickerAsset,
  signal?: AbortSignal,
  budget?: number,
): Promise<{ data: string; mimeType: string }> {
  void photo;
  void budget;
  void signal;
  throw new Error(
    '현재 AI 인식은 Mac의 웹 브라우저에서만 사용할 수 있어요. 직접 입력을 이용해 주세요.',
  );
}
