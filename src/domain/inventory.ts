export const units = ['개', 'g', 'ml'] as const;
export type Unit = (typeof units)[number];
export type Ingredient = {
  id: string;
  name: string;
  quantity: number;
  unit: Unit;
  expiresOn: string | null;
};
export type Draft = {
  id: string;
  name: string;
  quantity: string;
  unit: Unit;
  expiresOn: string;
  needsReview?: boolean;
  origin?: 'ai' | 'sample';
  uncertain?: boolean;
};
export type Deduction = { id: string; quantity: number };

const aliases: Record<string, string> = {
  계란: '달걀',
  egg: '달걀',
  eggs: '달걀',
  tofu: '두부',
  '흰 쌀밥': '밥',
  쌀밥: '밥',
  흰밥: '밥',
  파: '대파',
  감자들: '감자',
};
export function normalizeName(name: string): string {
  const clean = name.trim().replace(/\s+/g, ' ').toLowerCase();
  return aliases[clean] ?? clean;
}
export function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}
export function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00`);
  return Number.isFinite(parsed.getTime()) && localDate(parsed) === value;
}
export function daysUntil(expiresOn: string | null, today = localDate()): number | null {
  if (!expiresOn || !validDate(expiresOn) || !validDate(today)) return null;
  const dayNumber = (value: string) => {
    const [y, m, d] = value.split('-').map(Number) as [number, number, number];
    return Date.UTC(y, m - 1, d) / 86400000;
  };
  return dayNumber(expiresOn) - dayNumber(today);
}
export function dateStatus(expiresOn: string | null, today = localDate()) {
  const days = daysUntil(expiresOn, today);
  return days === null ? 'unknown' : days < 0 ? 'past' : days <= 3 ? 'soon' : 'later';
}
export function dateLabel(expiresOn: string | null): string {
  const days = daysUntil(expiresOn);
  if (days === null) return '유통기한 미입력';
  if (days < 0) return `기록된 날짜 지남 · ${expiresOn}`;
  return days === 0 ? 'D-day · 우선 사용' : `D-${days}${days <= 3 ? ' · 우선 사용' : ''}`;
}
export function blankDraft(): Draft {
  return { id: newId(), name: '', quantity: '', unit: '개', expiresOn: '' };
}
export function draftError(draft: Draft): string | null {
  if (!normalizeName(draft.name)) return '식재료 이름을 입력해 주세요.';
  if (
    !draft.quantity.trim() ||
    !Number.isFinite(Number(draft.quantity)) ||
    Number(draft.quantity) <= 0
  )
    return '수량은 0보다 큰 숫자로 입력해 주세요.';
  if (!units.includes(draft.unit)) return '단위를 선택해 주세요.';
  if (draft.expiresOn && !validDate(draft.expiresOn))
    return '날짜를 YYYY-MM-DD 형식으로 확인해 주세요.';
  if (draft.needsReview) return '이름, 수량, 단위를 확인한 뒤 확인 완료를 눌러 주세요.';
  return null;
}
export function fromDraft(draft: Draft): Ingredient {
  const error = draftError(draft);
  if (error) throw new Error(error);
  return {
    id: draft.id,
    name: normalizeName(draft.name),
    quantity: Number(draft.quantity),
    unit: draft.unit,
    expiresOn: draft.expiresOn || null,
  };
}
export function roundQuantity(quantity: number): number {
  return Math.round(quantity * 1000) / 1000;
}
export function applyDeductions(inventory: Ingredient[], deductions: Deduction[]): Ingredient[] {
  const seen = new Set<string>();
  for (const deduction of deductions) {
    const item = inventory.find((entry) => entry.id === deduction.id);
    if (
      seen.has(deduction.id) ||
      !item ||
      !Number.isFinite(deduction.quantity) ||
      deduction.quantity < 0 ||
      deduction.quantity > item.quantity
    )
      throw new Error('사용량은 0 이상, 현재 재고 이하로 입력해 주세요.');
    seen.add(deduction.id);
  }
  return inventory
    .map((item) => ({
      ...item,
      quantity: roundQuantity(
        item.quantity - (deductions.find((d) => d.id === item.id)?.quantity ?? 0),
      ),
    }))
    .filter((item) => item.quantity > 0);
}
export function demoInventory(today = new Date()): Ingredient[] {
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return [
    { id: newId(), name: '대파', quantity: 100, unit: 'g', expiresOn: localDate(tomorrow) },
    { id: newId(), name: '달걀', quantity: 4, unit: '개', expiresOn: null },
    { id: newId(), name: '두부', quantity: 300, unit: 'g', expiresOn: null },
  ];
}
