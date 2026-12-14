import type { AiEvidence } from './aiSuggestions';
import { blankDraft as legacyBlank, normalizeName, validDate, type Draft } from './inventory';
import { ingredientIdForName, recommendedUnitIds } from './ingredients';
import { validateInventoryV2, type InventoryItemV2 } from './inventoryV2';
import { unitDefinitions, unitIds, type UnitId } from './units';
import type { Quantity } from './quantities';
export type QuantityStatus = Quantity['status'];
export type InventoryDraft = Omit<Draft, 'unit'> & {
  unit: string;
  quantityStatus: QuantityStatus;
  unitTouched?: boolean;
  original?: InventoryItemV2;
  ai?: AiEvidence;
  aiInitial?: { name: string; quantityStatus: QuantityStatus; quantity: string; unit: string };
  riskReviewed?: boolean;
};
export const statusLabels = {
  confirmed: '직접 입력',
  estimated: '대략적인 양',
  unknown: '수량 모름',
} as const;
export function unitLabel(id: UnitId | null) {
  return id ? unitDefinitions[id].labelKo : '';
}
export const unitLabels: string[] = unitIds.map(unitLabel);
export function unitIdForLabel(label: string): UnitId {
  const id = unitIds.find((id) => unitLabel(id) === label);
  if (!id) throw new Error('단위를 선택해 주세요.');
  return id;
}
export function preferredUnits(name: string): UnitId[] {
  if (!name.trim()) return [];
  return [...recommendedUnitIds(ingredientIdForName(name))];
}
export function blankDraft(): InventoryDraft {
  return { ...legacyBlank(), quantityStatus: 'confirmed' };
}
export function upgradeDraft(d: Draft): InventoryDraft {
  return { ...d, quantityStatus: 'confirmed' };
}
export function itemDraft(item: InventoryItemV2): InventoryDraft {
  return {
    id: item.id,
    name: item.name,
    quantity: item.quantity.value === null ? '' : String(item.quantity.value),
    unit: unitLabel(item.quantity.unitId) || '미선택',
    quantityStatus: item.quantity.status,
    expiresOn: item.expiresOn ?? '',
    original: item,
    ai: item.quantity.ai,
    unitTouched: item.quantity.unitId !== null,
  };
}
export function draftError(d: InventoryDraft): string | null {
  if (!d.name.trim()) return '식재료 이름을 입력해 주세요.';
  if (
    d.quantityStatus !== 'unknown' &&
    (!d.quantity.trim() || !Number.isFinite(Number(d.quantity)) || Number(d.quantity) <= 0)
  )
    return '수량은 0보다 큰 숫자로 입력해 주세요.';
  if (!Object.hasOwn(statusLabels, d.quantityStatus)) return '수량 정보를 확인해 주세요.';
  if (!unitLabels.includes(d.unit) && !(d.quantityStatus === 'unknown' && d.unit === '미선택'))
    return '단위를 선택해 주세요.';
  if (d.expiresOn && !validDate(d.expiresOn)) return '날짜를 YYYY-MM-DD 형식으로 확인해 주세요.';
  if (d.needsReview) return '이름, 수량, 단위를 확인한 뒤 확인 완료를 눌러 주세요.';
  return null;
}
export function fromDraft(d: InventoryDraft): InventoryItemV2 {
  const error = draftError(d);
  if (error) throw new Error(error);
  const old = d.original;
  const unitId =
    d.quantityStatus === 'unknown' && d.unit === '미선택' ? null : unitIdForLabel(d.unit);
  const value = d.quantityStatus === 'unknown' ? null : Number(d.quantity);
  const sameName = old && old.name === d.name;
  const sameQuantity =
    sameName &&
    old &&
    old.quantity.status === d.quantityStatus &&
    old.quantity.value === value &&
    old.quantity.unitId === unitId;
  const ai = d.ai ?? old?.quantity.ai;
  const unchangedAi =
    d.aiInitial &&
    d.aiInitial.name === d.name &&
    d.aiInitial.quantity === d.quantity &&
    d.aiInitial.unit === d.unit &&
    d.aiInitial.quantityStatus === d.quantityStatus;
  const quantity = sameQuantity
    ? old.quantity
    : ({
        status: d.quantityStatus,
        value,
        unitId,
        basisId: sameName && old.quantity.unitId === unitId ? old.quantity.basisId : null,
        source: unchangedAi ? 'ai' : 'manual',
        ...(ai ? { ai } : {}),
      } as Quantity);
  return validateInventoryV2([
    {
      id: d.id,
      name: sameName
        ? old.name
        : ingredientIdForName(d.name).startsWith('catalog:')
          ? normalizeName(d.name)
          : d.name,
      ingredientId: sameName ? old.ingredientId : ingredientIdForName(d.name),
      quantity,
      expiresOn: d.expiresOn || null,
    },
  ])[0]!;
}
export function displayName(item: InventoryItemV2) {
  return item.ingredientId.startsWith('catalog:') ? normalizeName(item.name) : item.name.trim();
}
export function quantityLabel(q: Quantity): string {
  return q.status === 'unknown'
    ? `수량 모름${q.unitId ? ` (${unitLabel(q.unitId)})` : ''}`
    : `${q.status === 'estimated' ? '약 ' : ''}${q.value} ${unitLabel(q.unitId)}`;
}
export function itemSignature(item: InventoryItemV2): string {
  return JSON.stringify(validateInventoryV2([item])[0]);
}
export type UsageDraft = {
  id: string;
  quantity: string;
  action: 'subtract' | 'keep' | 'unknown' | 'all';
  expected: string;
};
export function usageDraft(item: InventoryItemV2, quantity = '0'): UsageDraft {
  return {
    id: item.id,
    quantity: item.quantity.status === 'unknown' ? '' : quantity,
    action: item.quantity.status === 'unknown' ? 'keep' : 'subtract',
    expected: itemSignature(item),
  };
}
export function applyUsage(inventory: InventoryItemV2[], usage: UsageDraft[]): InventoryItemV2[] {
  const current = validateInventoryV2(inventory);
  const seen = new Set<string>();
  for (const edit of usage) {
    const item = current.find((i) => i.id === edit.id);
    if (!item || seen.has(edit.id) || edit.expected !== itemSignature(item))
      throw new Error('재고가 변경됐어요. 사용량을 다시 확인해 주세요.');
    seen.add(edit.id);
    if (!['subtract', 'keep', 'unknown', 'all'].includes(edit.action))
      throw new Error('사용 방법을 확인해 주세요.');
    if (
      edit.action === 'subtract' &&
      (item.quantity.status === 'unknown' ||
        !edit.quantity.trim() ||
        !Number.isFinite(Number(edit.quantity)) ||
        Number(edit.quantity) < 0 ||
        Number(edit.quantity) > item.quantity.value!)
    )
      throw new Error(
        '사용량은 0 이상, 현재 재고 이하로 입력해 주세요. 모르는 양은 자동 차감하지 않아요.',
      );
  }
  const next = current.flatMap((item) => {
    const edit = usage.find((d) => d.id === item.id);
    if (!edit || edit.action === 'keep') return [item];
    if (edit.action === 'all') return [];
    if (edit.action === 'unknown')
      return [
        {
          ...item,
          quantity: {
            status: 'unknown',
            value: null,
            unitId: item.quantity.unitId,
            basisId: item.quantity.basisId,
            source: 'manual',
            ...(item.quantity.ai ? { ai: item.quantity.ai } : {}),
          } as Quantity,
        },
      ];
    const used = Number(edit.quantity);
    if (used === 0) return [item];
    const raw = item.quantity.value! - used;
    if (Math.abs(item.quantity.value! - raw - used) > Math.abs(used) * 1e-7)
      throw new Error('수량 차이를 안전하게 계산할 수 없어요. 남은 양을 직접 확인해 주세요.');
    const rounded = Number(raw.toPrecision(12));
    const value =
      Number.isFinite(rounded) && Math.abs(rounded - raw) <= Math.abs(used) * 1e-9 ? rounded : raw;
    if (value === 0) return [];
    return [{ ...item, quantity: { ...item.quantity, value, source: 'manual' } as Quantity }];
  });
  return validateInventoryV2(next);
}
export function usageError(inventory: InventoryItemV2[], usage: UsageDraft[]): string | null {
  try {
    applyUsage(inventory, usage);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}

export function reviewRisk(
  d: InventoryDraft,
  all: InventoryDraft[],
  inventory: InventoryItemV2[],
): boolean {
  if (!d.name.trim()) return false;
  const id = ingredientIdForName(d.name);
  return !!(
    d.uncertain ||
    d.ai?.uncertain ||
    d.ai?.overlapping ||
    d.ai?.possibleDuplicate ||
    all.some(
      (other) => other.id !== d.id && other.name.trim() && ingredientIdForName(other.name) === id,
    ) ||
    (d.origin === 'ai' && inventory.some((item) => item.ingredientId === id))
  );
}
export function confirmDrafts(
  drafts: InventoryDraft[],
  inventory: InventoryItemV2[],
  acknowledgeRisks: boolean,
): InventoryDraft[] {
  if (!drafts.length) throw new Error('확인할 식재료가 없어요.');
  for (const d of drafts) {
    const error = draftError({ ...d, needsReview: false });
    if (error) throw new Error(error);
    if (reviewRisk(d, drafts, inventory) && !acknowledgeRisks)
      throw new Error('불확실·겹침·중복 가능 항목을 직접 확인해 주세요.');
  }
  const reviewed = drafts.map((d) => ({ ...d, needsReview: false, riskReviewed: true }));
  validateInventoryV2(reviewed.map(fromDraft)); // Validate the full batch without writing it.
  return reviewed;
}
