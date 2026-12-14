import { validateEvidence, type AiEvidence } from './aiSuggestions';
import { isUnitId, unitsCompatible, type UnitId, type UnitReference } from './units';
export type QuantitySource = 'manual' | 'legacy' | 'ai';
export type Quantity =
  | {
      status: 'confirmed' | 'estimated';
      value: number;
      unitId: UnitId;
      basisId: string | null;
      source: QuantitySource;
      ai?: AiEvidence;
    }
  | {
      status: 'unknown';
      value: null;
      unitId: UnitId | null;
      basisId: string | null;
      source: QuantitySource;
      ai?: AiEvidence;
    };
/** Review/consent is separate: accepting an estimate never changes its precision. */
export function validateQuantity(value: unknown): Quantity {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('수량 정보를 확인해 주세요.');
  const q = value as Record<string, unknown>;
  if (
    Object.keys(q).some(
      (k) => !['status', 'value', 'unitId', 'basisId', 'source', 'ai'].includes(k),
    ) ||
    !['manual', 'legacy', 'ai'].includes(q.source as string) ||
    !(q.basisId === null || (typeof q.basisId === 'string' && !!q.basisId.trim()))
  )
    throw new Error('수량 정보를 확인해 주세요.');
  if (q.status === 'unknown') {
    if (
      q.value !== null ||
      !(q.unitId === null || isUnitId(q.unitId)) ||
      (q.unitId === null && q.basisId !== null)
    )
      throw new Error('알 수 없는 수량은 숫자로 저장할 수 없어요.');
  } else if (
    !['confirmed', 'estimated'].includes(q.status as string) ||
    !isUnitId(q.unitId) ||
    typeof q.value !== 'number' ||
    !Number.isFinite(q.value) ||
    q.value <= 0
  )
    throw new Error('수량은 0보다 큰 유한한 숫자여야 해요.');
  const ai = q.ai === undefined ? undefined : validateEvidence(q.ai);
  if (q.source === 'ai' && !ai) throw new Error('AI 수량 출처를 확인해 주세요.');
  return {
    ...(ai ? { ai } : {}),
    status: q.status,
    value: q.value,
    unitId: q.unitId,
    basisId: q.basisId,
    source: q.source,
  } as Quantity;
}
export type QuantityComparison =
  | { status: 'comparable'; difference: number }
  | { status: 'unresolved'; reason: 'unknown' | 'estimated' | 'unit' };
export function compareConfirmedQuantities(left: Quantity, right: Quantity): QuantityComparison {
  const a = validateQuantity(left),
    b = validateQuantity(right);
  if (a.status === 'unknown' || b.status === 'unknown')
    return { status: 'unresolved', reason: 'unknown' };
  if (a.status === 'estimated' || b.status === 'estimated')
    return { status: 'unresolved', reason: 'estimated' };
  if (!unitsCompatible(a as UnitReference, b as UnitReference))
    return { status: 'unresolved', reason: 'unit' };
  return { status: 'comparable', difference: a.value - b.value };
}
