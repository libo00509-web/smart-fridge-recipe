import { ingredientIdForName } from './ingredients.ts';

/** Photo indices refer only to this request, never to retained photo files. */
export type AiEvidence = {
  recognizedName?: string;
  kind: 'visible_count' | 'estimated_count' | 'unknown';
  value: number | null;
  unitId: 'count' | 'stalk' | null;
  uncertain: boolean;
  overlapping: boolean;
  possibleDuplicate: boolean;
  photoIndices: number[];
};
export type Proposal = { name: string; uncertain: boolean; evidence?: AiEvidence };
const countable = new Set([
  'catalog:egg',
  'catalog:potato',
  'catalog:tomato',
  'catalog:onion',
  'catalog:red_onion',
  'catalog:carrot',
  'catalog:cucumber',
  'catalog:zucchini',
]);
export function countUnit(name: string): 'count' | 'stalk' | null {
  const id = ingredientIdForName(name);
  return countable.has(id) ? 'count' : id === 'catalog:green_onion' ? 'stalk' : null;
}
export function validateEvidence(value: unknown): AiEvidence {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error('INVALID_RESULT');
  const q = value as AiEvidence;
  if (
    Object.keys(q).some(
      (k) =>
        ![
          'recognizedName',
          'kind',
          'value',
          'unitId',
          'uncertain',
          'overlapping',
          'possibleDuplicate',
          'photoIndices',
        ].includes(k),
    ) ||
    (q.recognizedName !== undefined &&
      (typeof q.recognizedName !== 'string' ||
        !/^[가-힣][가-힣\s·()-]{0,39}$/.test(q.recognizedName))) ||
    !['visible_count', 'estimated_count', 'unknown'].includes(q.kind) ||
    [q.uncertain, q.overlapping, q.possibleDuplicate].some((v) => typeof v !== 'boolean') ||
    !Array.isArray(q.photoIndices) ||
    q.photoIndices.length < 1 ||
    q.photoIndices.length > 4 ||
    new Set(q.photoIndices).size !== q.photoIndices.length ||
    q.photoIndices.some((i) => !Number.isInteger(i) || i < 0 || i > 3) ||
    (q.kind === 'unknown'
      ? q.value !== null || q.unitId !== null
      : !Number.isInteger(q.value) ||
        q.value! <= 0 ||
        q.value! > 100 ||
        !['count', 'stalk'].includes(q.unitId!))
  )
    throw Error('INVALID_RESULT');
  return {
    ...(q.recognizedName ? { recognizedName: q.recognizedName } : {}),
    kind: q.kind,
    value: q.value,
    unitId: q.unitId,
    uncertain: q.uncertain,
    overlapping: q.overlapping,
    possibleDuplicate: q.possibleDuplicate,
    photoIndices: [...q.photoIndices],
  };
}
/** Validate twice (backend and client); never combine counts or trust a model's unit choice. */
export function safeProposals(value: unknown, imageCount?: number): Proposal[] {
  if (!Array.isArray(value) || value.length > 30) throw Error('INVALID_RESULT');
  const found = new Map<string, Proposal>();
  for (const raw of value) {
    if (
      !raw ||
      typeof raw !== 'object' ||
      Array.isArray(raw) ||
      Object.keys(raw).some((k) => !['name', 'uncertain', 'evidence'].includes(k)) ||
      typeof raw.name !== 'string' ||
      !/^[가-힣][가-힣\s·()-]{0,39}$/.test(raw.name.trim()) ||
      typeof raw.uncertain !== 'boolean'
    )
      throw Error('INVALID_RESULT');
    const name = raw.name.trim().replace(/\s+/g, ' ');
    let evidence = raw.evidence === undefined ? undefined : validateEvidence(raw.evidence);
    if (!evidence && (imageCount ?? 1) > 1)
      evidence = {
        kind: 'unknown',
        value: null,
        unitId: null,
        uncertain: raw.uncertain,
        overlapping: false,
        possibleDuplicate: true,
        photoIndices: Array.from({ length: imageCount! }, (_, i) => i),
      };
    if (evidence) {
      if (imageCount !== undefined && evidence.photoIndices.some((i) => i >= imageCount))
        throw Error('INVALID_RESULT');
      const ambiguous =
        raw.uncertain ||
        evidence.uncertain ||
        evidence.overlapping ||
        evidence.possibleDuplicate ||
        evidence.photoIndices.length > 1 ||
        (imageCount ?? 1) > 1;
      if (evidence.unitId !== null && evidence.unitId !== countUnit(name))
        evidence = { ...evidence, kind: 'unknown', value: null, unitId: null };
      evidence = {
        ...evidence,
        uncertain: raw.uncertain || evidence.uncertain,
        possibleDuplicate: evidence.possibleDuplicate || (imageCount ?? 1) > 1,
      };
      if (ambiguous) evidence = { ...evidence, kind: 'unknown', value: null, unitId: null };
    }
    const id = ingredientIdForName(name);
    const previous = found.get(id);
    if (previous) {
      const photos = [
        ...new Set([
          ...(previous.evidence?.photoIndices ?? [0]),
          ...(evidence?.photoIndices ?? [0]),
        ]),
      ];
      found.set(id, {
        name: previous.name,
        uncertain: previous.uncertain || raw.uncertain || !!evidence?.uncertain,
        evidence: {
          kind: 'unknown',
          value: null,
          unitId: null,
          uncertain: previous.uncertain || raw.uncertain || !!evidence?.uncertain,
          overlapping: !!previous.evidence?.overlapping || !!evidence?.overlapping,
          possibleDuplicate: true,
          photoIndices: photos,
        },
      });
    } else
      found.set(id, {
        name,
        uncertain: raw.uncertain || !!evidence?.uncertain,
        ...(evidence ? { evidence } : {}),
      });
  }
  return [...found.values()];
}
