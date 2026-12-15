import { normalizeName } from '../domain/inventory';
import {
  blankDraft,
  preferredUnits,
  unitLabel,
  type InventoryDraft,
} from '../domain/inventoryWorkflow';
import { safeProposals, type Proposal } from '../domain/aiSuggestions';
export type { Proposal };
export const recognitionMessages: Record<string, string> = {
  DENIED: '수업 시연 권한과 익명 세션을 확인해 주세요. 직접 입력과 샘플은 계속 사용할 수 있어요.',
  CLOUD_LIMIT: '시연 요청이 많거나 한도에 도달했어요. 나중에 다시 시도해 주세요.',
  CLOUD_ERROR: '클라우드 인식을 사용할 수 없어요. 직접 입력하거나 샘플을 사용해 주세요.',
  QUOTA: 'Google 무료 사용 한도에 도달했어요. 나중에 다시 시도하거나 직접 입력해 주세요.',
  LOCAL_LIMIT: '요청이 많아요. 잠시 후 다시 시도해 주세요. 하루 제한이면 다음 날 이용해 주세요.',
  CONFIGURATION: 'AI 서비스 설정을 확인해 주세요. 직접 입력은 계속 사용할 수 있어요.',
  INVALID_IMAGE: '사진을 읽지 못했어요. JPG, PNG 또는 WebP 사진을 다시 선택해 주세요.',
  IMAGE_TOO_LARGE: '사진 용량이 너무 커요. 더 작은 사진을 선택해 주세요.',
  TIMEOUT: '인식 시간이 초과됐어요. 다시 시도하거나 직접 입력해 주세요.',
  INVALID_RESULT: '인식 결과를 확인하지 못했어요. 다시 시도하거나 직접 입력해 주세요.',
  UNAVAILABLE:
    'AI 서비스에 연결하지 못했어요. 로컬 서버와 인터넷 연결을 확인하거나 직접 입력해 주세요.',
};
export function validateProposals(value: unknown, imageCount?: number): Proposal[] {
  try {
    return safeProposals(value, imageCount);
  } catch {
    throw new Error(recognitionMessages.INVALID_RESULT);
  }
}
export function proposalDrafts(proposals: Proposal[]): InventoryDraft[] {
  return validateProposals(proposals).map((p) => {
    const evidence = p.evidence ?? {
      kind: 'unknown' as const,
      value: null,
      unitId: null,
      uncertain: p.uncertain,
      overlapping: false,
      possibleDuplicate: false,
      photoIndices: [0],
    };
    const quantityStatus = p.evidence
      ? evidence.kind === 'unknown'
        ? 'unknown'
        : 'estimated'
      : 'confirmed';
    const quantity = evidence.value === null ? '' : String(evidence.value);
    const unit = unitLabel(evidence.unitId ?? preferredUnits(p.name)[0] ?? 'count');
    return {
      ...blankDraft(),
      name: normalizeName(p.name),
      origin: 'ai',
      uncertain: p.uncertain,
      needsReview: true,
      quantityStatus,
      quantity,
      unit,
      unitTouched: true,
      ai: { ...evidence, recognizedName: p.name },
      aiInitial: { name: normalizeName(p.name), quantityStatus, quantity, unit },
    };
  });
}
// Keep in sync with the loopback allowlist in server/app.ts. Never send hosted photos to a device listener.
export function localRecognitionAvailable() {
  return (
    typeof location !== 'undefined' &&
    (location.origin === 'http://localhost:8081' || location.origin === 'http://127.0.0.1:8081')
  );
}
export async function requestRecognition(
  images: { data: string; mimeType: string }[],
  signal: AbortSignal,
  token?: () => Promise<string>,
): Promise<Proposal[]> {
  const cloud = !!token && typeof location !== 'undefined' && location.protocol === 'https:';
  if (!cloud && !localRecognitionAvailable()) throw new Error(recognitionMessages.UNAVAILABLE);
  let response: Response;
  try {
    const body = JSON.stringify({ consent: true, images });
    if (cloud && body.length > 4_000_000) throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Fridge-Consent': cloud ? 'google-cloud-v1' : 'google-v1',
    };
    if (cloud) headers.Authorization = 'Bearer ' + (await token());
    response = await fetch(cloud ? '/api/recognize' : 'http://127.0.0.1:8787/api/recognize', {
      method: 'POST',
      headers,
      body,
      redirect: 'error',
      credentials: 'omit',
      signal,
    });
  } catch (e) {
    if (e instanceof Error && e.message === recognitionMessages.IMAGE_TOO_LARGE) throw e;
    throw new Error(
      recognitionMessages[signal.aborted ? 'TIMEOUT' : cloud ? 'CLOUD_ERROR' : 'UNAVAILABLE'],
    );
  }
  try {
    if (cloud && response.status === 413) throw new Error(recognitionMessages.IMAGE_TOO_LARGE);
    if (cloud && response.status === 504) throw new Error(recognitionMessages.TIMEOUT);
    const data = await response.json();
    if (
      cloud &&
      !response.ok &&
      ![
        'QUOTA',
        'TIMEOUT',
        'INVALID_IMAGE',
        'IMAGE_TOO_LARGE',
        'INVALID_RESULT',
        'CLOUD_LIMIT',
        'DENIED',
      ].includes(data.code)
    )
      throw new Error(recognitionMessages.CLOUD_ERROR);
    if (!response.ok)
      throw new Error(recognitionMessages[data.code] ?? recognitionMessages.UNAVAILABLE);
    return validateProposals(data.proposals, images.length || 1);
  } catch (error) {
    if (error instanceof Error && Object.values(recognitionMessages).includes(error.message))
      throw error;
    throw new Error(recognitionMessages.INVALID_RESULT);
  }
}
