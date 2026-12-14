import { describe, expect, it, vi } from 'vitest';
import { safeProposals, validateEvidence, type AiEvidence } from '../src/domain/aiSuggestions';
import { parseProposals, recognize } from '../server/recognition';
import { proposalDrafts } from '../src/recognition/client';
import {
  applyUsage,
  blankDraft,
  confirmDrafts,
  fromDraft,
  itemDraft,
  reviewRisk,
  usageDraft,
} from '../src/domain/inventoryWorkflow';
import {
  parseInventoryV2,
  serializeInventoryV2,
  toLegacyInventory,
} from '../src/domain/inventoryV2';
import { validateQuantity } from '../src/domain/quantities';
import { matchRecipeV2, recommendV2 } from '../src/domain/recipesV2';
import { defaultPreferences, recipes } from '../src/domain/recipes';
const evidence: AiEvidence = {
  kind: 'visible_count',
  value: 4,
  unitId: 'count',
  uncertain: false,
  overlapping: false,
  possibleDuplicate: false,
  photoIndices: [0],
};
const proposal = (name = '달걀', changes: Partial<AiEvidence> = {}) => ({
  name,
  uncertain: false,
  evidence: { ...evidence, ...changes },
});

describe('Stage 3 count boundary', () => {
  it.each(['달걀', '계란', '감자', '토마토', '양파'])(
    'prefills editable conservative counts for %s',
    (name) => {
      const [draft] = proposalDrafts([proposal(name)]);
      expect(draft).toMatchObject({
        quantity: '4',
        quantityStatus: 'estimated',
        unit: '개',
        needsReview: true,
        expiresOn: '',
      });
      expect(() => fromDraft(draft!)).toThrow();
      const [reviewed] = confirmDrafts([draft!], [], false);
      const saved = fromDraft(reviewed!);
      expect(saved.quantity).toMatchObject({
        status: 'estimated',
        value: 4,
        source: 'ai',
        ai: evidence,
      });
      expect(saved.expiresOn).toBeNull();
    },
  );
  it('suggests registry units without fabricating quantities for tofu/milk/custom foods', () => {
    const drafts = proposalDrafts(
      ['두부', '우유', '고구마'].map((name) =>
        proposal(name, { kind: 'unknown', value: null, unitId: null }),
      ),
    );
    expect(drafts.map((d) => d.unit)).toEqual(['모', '컵', '개']);
    expect(drafts.every((d) => d.quantityStatus === 'unknown' && d.quantity === '')).toBe(true);
    expect(safeProposals([proposal('두부')])[0]?.evidence?.value).toBeNull();
    expect(proposalDrafts([proposal('대파', { unitId: 'stalk' })])[0]?.unit).toBe('대');
  });
  it('supports approximate separated counts but never occluded, uncertain or repeated totals', () => {
    expect(
      proposalDrafts([proposal('토마토', { kind: 'estimated_count' })])[0]?.quantityStatus,
    ).toBe('estimated');
    for (const flags of [
      { overlapping: true },
      { uncertain: true },
      { possibleDuplicate: true },
      { photoIndices: [0, 1] },
    ])
      expect(safeProposals([proposal('달걀', flags)])[0]?.evidence).toMatchObject({
        kind: 'unknown',
        value: null,
        unitId: null,
      });
    expect(safeProposals([{ ...proposal(), uncertain: true }])[0]?.evidence?.value).toBeNull();
    expect(safeProposals([proposal()], 2)[0]?.evidence).toMatchObject({
      kind: 'unknown',
      possibleDuplicate: true,
    });
  });
  it('deduplicates normalized aliases without adding counts and preserves all risks', () => {
    const result = safeProposals(
      [proposal('계란'), proposal('달걀', { overlapping: true, photoIndices: [1] })],
      2,
    );
    expect(result).toHaveLength(1);
    expect(result[0]?.evidence).toMatchObject({
      kind: 'unknown',
      value: null,
      possibleDuplicate: true,
      overlapping: true,
      photoIndices: [0, 1],
    });
  });
  it.each([0, -1, 1.5, 101, Infinity, NaN, '4'])('rejects invalid model count %s', (value) => {
    expect(() => safeProposals([proposal('달걀', { value: value as number })])).toThrow();
  });
  it('rejects arbitrary fields, units, dates and invalid photo references at both boundaries', () => {
    for (const raw of [
      { ...proposal(), expiresOn: '2027-01-01' },
      proposal('달걀', { unitId: 'gram' as 'count' }),
      proposal('달걀', { photoIndices: [4] }),
      proposal('달걀', { kind: 'unknown' }),
      proposal('달걀', { photoIndices: [0, 0] }),
    ]) {
      expect(() => safeProposals([raw], 1)).toThrow();
      expect(() => parseProposals({ proposals: [raw] }, 1)).toThrow('INVALID_RESULT');
    }
    expect(() =>
      parseProposals({ proposals: [proposal('달걀', { photoIndices: [1] })] }, 1),
    ).toThrow();
    expect(() => validateEvidence({ ...evidence, freshness: 'fresh' })).toThrow();
  });
  it('new mocked provider protocol passes counts and uncertainty through the backend', async () => {
    const request = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            {
              finishReason: 'STOP',
              content: { parts: [{ text: JSON.stringify({ proposals: [proposal()] }) }] },
            },
          ],
        }),
      ),
    );
    expect(
      await recognize(
        [Buffer.from('synthetic')],
        'fake-test',
        new AbortController().signal,
        request,
      ),
    ).toEqual([proposal()]);
    const body = JSON.parse(String(request.mock.calls[0]?.[1]?.body));
    expect(body.systemInstruction.parts[0].text).toContain('Never sum across photos');
    expect(body.generationConfig.responseSchema.required).toEqual(['proposals']);
    expect(String(request.mock.calls[0]?.[1]?.body)).not.toContain('fake-test');
  });
});

describe('explicit batch review and persistent provenance', () => {
  it('batch confirms only valid reviewed fields; estimates remain estimates and unknown remains null', () => {
    const drafts = proposalDrafts([
      proposal(),
      proposal('두부', { kind: 'unknown', value: null, unitId: null }),
    ]);
    const saved = confirmDrafts(drafts, [], false).map(fromDraft);
    expect(saved.map((d) => d.quantity.status)).toEqual(['estimated', 'unknown']);
    expect(saved[1]?.quantity.value).toBeNull();
    expect(() => confirmDrafts([{ ...drafts[0]!, quantity: '0' }], [], true)).toThrow();
    expect(() => confirmDrafts([], [], true)).toThrow();
  });
  it('requires risk acknowledgment for uncertain names, overlap, duplicates and existing stock', () => {
    const drafts = proposalDrafts([proposal('토마토', { overlapping: true })]);
    expect(() => confirmDrafts(drafts, [], false)).toThrow('중복');
    expect(confirmDrafts(drafts, [], true)[0]?.riskReviewed).toBe(true);
    const one = proposalDrafts([proposal()]);
    const old = fromDraft(confirmDrafts(one, [], false)[0]!);
    expect(reviewRisk(one[0]!, one, [old])).toBe(true);
    expect(() => confirmDrafts(one, [old], false)).toThrow();
    expect(() => confirmDrafts([one[0]!, { ...one[0]!, id: 'another' }], [], false)).toThrow();
  });
  it('preserves evidence on edits, persistence and deductions without promoting an estimate', () => {
    const d = confirmDrafts(proposalDrafts([proposal()]), [], false)[0]!;
    const saved = fromDraft({ ...d, quantity: '3' });
    expect(saved.quantity).toMatchObject({
      source: 'manual',
      status: 'estimated',
      value: 3,
      ai: evidence,
    });
    expect(fromDraft(itemDraft(saved))).toEqual(saved);
    const after = applyUsage([saved], [{ ...usageDraft(saved), quantity: '1' }]);
    expect(after[0]?.quantity).toMatchObject({ value: 2, status: 'estimated', ai: evidence });
    expect(parseInventoryV2(serializeInventoryV2(after))).toEqual(after);
    expect(
      applyUsage(after, [{ ...usageDraft(after[0]!), action: 'unknown' }])[0]?.quantity,
    ).toMatchObject({ value: null, ai: evidence });
  });
  it('never upgrades quantity precision just because a batch was accepted; Stage 2 matching still verifies', () => {
    const saved = confirmDrafts(
      proposalDrafts([proposal('토마토'), proposal('달걀')]),
      [],
      false,
    ).map(fromDraft);
    const recipe = recipes.find((r) => r.id === 'tomato-egg')!;
    expect(matchRecipeV2(recipe, saved, 2, 'household').verificationCount).toBe(2);
    expect(
      recommendV2(
        saved,
        { ...defaultPreferences, quantityMode: 'household', availableOnly: true },
        () => new Set(),
        [recipe],
      ),
    ).toEqual([]);
    expect(validateQuantity(saved[0]!.quantity)).toEqual(saved[0]!.quantity);
    expect(() => validateQuantity({ ...saved[0]!.quantity, ai: undefined })).toThrow();
    const manual = fromDraft({ ...blankDraft(), name: '달걀', quantity: '2' });
    expect(manual.quantity.ai).toBeUndefined();
  });
});

it('validates batch identities without saving and refuses lossy legacy projections of AI history', () => {
  const drafts = proposalDrafts([proposal()]);
  expect(() => confirmDrafts([drafts[0]!, { ...drafts[0]!, name: '감자' }], [], true)).toThrow();
  const confirmed = fromDraft({
    ...confirmDrafts(drafts, [], false)[0]!,
    quantityStatus: 'confirmed',
  });
  expect(confirmed.quantity.ai?.recognizedName).toBe('달걀');
  expect(() => toLegacyInventory([confirmed])).toThrow();
});

it('preserves uncertainty from a later duplicate evidence record, not only its name flag', () => {
  const result = safeProposals([proposal('계란'), proposal('달걀', { uncertain: true })]);
  expect(result[0]?.uncertain).toBe(true);
  expect(result[0]?.evidence?.uncertain).toBe(true);
});
