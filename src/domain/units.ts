/** Stable IDs, never translated strings, are stored in v2. No implicit conversions. */
export const unitDefinitions = {
  count: { labelKo: '개', requiresBasis: false },
  block: { labelKo: '모', requiresBasis: true },
  stalk: { labelKo: '대', requiresBasis: true },
  bag: { labelKo: '봉', requiresBasis: true },
  pack: { labelKo: '팩', requiresBasis: true },
  handful: { labelKo: '줌', requiresBasis: true },
  piece: { labelKo: '조각', requiresBasis: true },
  cup: { labelKo: '컵', requiresBasis: true },
  tablespoon: { labelKo: '큰술', requiresBasis: true },
  teaspoon: { labelKo: '작은술', requiresBasis: true },
  gram: { labelKo: 'g', requiresBasis: false },
  milliliter: { labelKo: 'ml', requiresBasis: false },
} as const;
export type UnitId = keyof typeof unitDefinitions;
export const unitIds = Object.keys(unitDefinitions) as UnitId[];
export function isUnitId(value: unknown): value is UnitId {
  return typeof value === 'string' && Object.hasOwn(unitDefinitions, value);
}
export type UnitReference = { unitId: UnitId; basisId: string | null };
/** A basis identifies an agreed size/definition, not a guessed gram conversion. */
export function unitsCompatible(left: UnitReference, right: UnitReference): boolean {
  if (!isUnitId(left.unitId) || !isUnitId(right.unitId) || left.unitId !== right.unitId)
    return false;
  if (left.basisId !== right.basisId) return false;
  return (
    !unitDefinitions[left.unitId].requiresBasis ||
    (typeof left.basisId === 'string' && !!left.basisId.trim())
  );
}
export const legacyUnitIds = { 개: 'count', g: 'gram', ml: 'milliliter' } as const;
