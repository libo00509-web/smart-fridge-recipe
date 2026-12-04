import { describe, expect, it } from 'vitest';
import {
  applyDeductions,
  dateStatus,
  daysUntil,
  draftError,
  fromDraft,
  localDate,
  normalizeName,
  validDate,
  type Draft,
  type Ingredient,
} from '../src/domain/inventory';

const draft: Draft = { id: 'a', name: '계란', quantity: '4', unit: '개', expiresOn: '' };
const stock: Ingredient[] = [
  { id: 'a', name: '두부', quantity: 300, unit: 'g', expiresOn: '2026-11-26' },
  { id: 'b', name: '두부', quantity: 100, unit: 'g', expiresOn: null },
];

describe('ingredient validation', () => {
  it('standardizes aliases and keeps unknown names usable', () => {
    expect(normalizeName(' 계란 ')).toBe('달걀');
    expect(normalizeName('새송이버섯')).toBe('새송이버섯');
    expect(fromDraft(draft)).toEqual({
      id: 'a',
      name: '달걀',
      quantity: 4,
      unit: '개',
      expiresOn: null,
    });
  });
  it.each(['', ' ', '0', '-1', 'Infinity', 'NaN', '1abc'])(
    'rejects invalid quantities: %s',
    (quantity) => {
      expect(draftError({ ...draft, quantity })).not.toBeNull();
    },
  );
  it('requires uncertain proposals to be explicitly reviewed', () => {
    expect(draftError({ ...draft, needsReview: true })).not.toBeNull();
    expect(draftError({ ...draft, needsReview: false })).toBeNull();
  });
  it('rejects empty names, invalid units and invented calendar dates', () => {
    expect(draftError({ ...draft, name: ' ' })).not.toBeNull();
    expect(draftError({ ...draft, unit: 'kg' as Draft['unit'] })).not.toBeNull();
    expect(draftError({ ...draft, expiresOn: '2026-02-30' })).not.toBeNull();
    expect(validDate('2028-02-29')).toBe(true);
    expect(validDate('2026-02-29')).toBe(false);
  });
});

describe('calendar dates', () => {
  it('formats the user local calendar day rather than UTC', () => {
    const local = new Date(2026, 10, 25, 0, 1);
    expect(localDate(local)).toBe('2026-11-25');
  });
  it.each([
    ['2026-11-24', 'past'],
    ['2026-11-25', 'soon'],
    ['2026-11-28', 'soon'],
    ['2026-11-29', 'later'],
    [null, 'unknown'],
  ] as const)('classifies %s as %s', (date, expected) => {
    expect(dateStatus(date, '2026-11-25')).toBe(expected);
  });
  it('uses calendar days across year and daylight-saving boundaries', () => {
    expect(daysUntil('2027-01-01', '2026-12-31')).toBe(1);
    expect(daysUntil('2026-03-09', '2026-03-08')).toBe(1);
  });
});

describe('confirmed deductions', () => {
  it('supports partial use while preserving separate dated batches and original data', () => {
    const result = applyDeductions(stock, [{ id: 'a', quantity: 150 }]);
    expect(result.map((i) => i.quantity)).toEqual([150, 100]);
    expect(result[0]?.expiresOn).toBe('2026-11-26');
    expect(stock[0]?.quantity).toBe(300);
  });
  it('removes depleted batches and permits zero use', () => {
    expect(applyDeductions(stock, [{ id: 'a', quantity: 300 }]).map((i) => i.id)).toEqual(['b']);
    expect(applyDeductions(stock, [{ id: 'a', quantity: 0 }])).toEqual(stock);
  });
  it.each([-1, 301, NaN, Infinity])(
    'rejects invalid use without changing stock: %s',
    (quantity) => {
      expect(() => applyDeductions(stock, [{ id: 'a', quantity }])).toThrow();
      expect(stock[0]?.quantity).toBe(300);
    },
  );
  it('rejects duplicate deductions and missing batches atomically', () => {
    expect(() =>
      applyDeductions(stock, [
        { id: 'a', quantity: 100 },
        { id: 'a', quantity: 100 },
      ]),
    ).toThrow();
    expect(() => applyDeductions(stock, [{ id: 'deleted', quantity: 1 }])).toThrow();
    expect(stock[0]?.quantity).toBe(300);
  });
});
