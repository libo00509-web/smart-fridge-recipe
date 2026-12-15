import { beforeEach, describe, expect, it, vi } from 'vitest';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { messages } from '../src/i18n/messages';
import {
  translator,
  itemName,
  ingredientName,
  quantityText,
  unitName,
  dateText,
} from '../src/i18n/format';
import {
  canonicalInputName,
  canonicalDraft,
  canonicalRestriction,
  confirmDrafts,
  entryName,
  fromDraft,
  reviewRisk,
} from '../src/i18n/input';
import { blankDraft, applyUsage, itemDraft, usageDraft } from '../src/domain/inventoryWorkflow';
import {
  ingredientDefinitions,
  ingredientIdForName,
  customIngredientIdForName,
} from '../src/domain/ingredients';
import { unitIds } from '../src/domain/units';
import { recipes, defaultPreferences } from '../src/domain/recipes';
import {
  householdPortions,
  matchRecipeV2,
  recommendV2,
  requirementsFor,
} from '../src/domain/recipesV2';
import {
  parseInventoryV2,
  serializeInventoryV2,
  type InventoryItemV2,
} from '../src/domain/inventoryV2';
import { proposalDrafts, recognitionMessages } from '../src/recognition/client';
import { loadLanguage, saveLanguage, languageKey } from '../src/storage/languageStorage';
import fs from 'node:fs';
import ts from 'typescript';
vi.mock('@react-native-async-storage/async-storage', () => ({
  default: { getItem: vi.fn(), setItem: vi.fn() },
}));
beforeEach(() => {
  vi.resetAllMocks();
});
const ko = translator('ko'),
  zh = translator('zh-CN');

describe('complete centralized display resources', () => {
  it('translates static UI copy and retains interpolation placeholders', () => {
    for (const [key, value] of Object.entries(messages)) {
      expect(value.trim()).not.toBe('');
      expect(value).not.toMatch(/[가-힣]/);
      expect([...key.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort()).toEqual(
        [...value.matchAll(/\{\d+\}/g)].map((m) => m[0]).sort(),
      );
    }
    expect(zh('수량은 0보다 큰 숫자로 입력해 주세요.')).toBe('数量请输入大于0的数字。');
    expect(ko('  냉장고 레시피\n')).toBe('  냉장고 레시피\n');
    expect(zh('유통기한이 얼마 남지 않은 {0}를 우선 사용할 수 있어요.', ['鸡蛋'])).toContain(
      '鸡蛋',
    );
    expect(zh('사용한 수량을 재고에 반영했어요.')).toBe('已将使用数量反映到库存。');
    expect(zh('未收录 소스')).toBe('未收录 소스');
    expect(zh('실제 사용량 (개)')).toBe('实际使用量（个）');
  });
  it('has resources for every localized static callsite, recipe and household note', () => {
    const folders = ['src/screens', 'src/ui', 'src/recognition'];
    for (const folder of folders)
      for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.tsx'))) {
        const ast = ts.createSourceFile(
          file,
          fs.readFileSync(folder + '/' + file, 'utf8'),
          ts.ScriptTarget.Latest,
          true,
          ts.ScriptKind.TSX,
        );
        const visit = (n: ts.Node) => {
          if (
            ts.isCallExpression(n) &&
            n.expression.getText(ast) === 't' &&
            n.arguments[0] &&
            ts.isStringLiteral(n.arguments[0])
          ) {
            const source = n.arguments[0].text.replace(/\s+/g, ' ').trim();
            if (/[가-힣]/.test(source)) expect(messages[source], source).toBeDefined();
          }
          if (ts.isJsxText(n)) expect(n.text).not.toMatch(/[가-힣]/);
          ts.forEachChild(n, visit);
        };
        visit(ast);
      }
    for (const recipe of recipes) {
      expect(messages[recipe.name]).toBeDefined();
      for (const step of recipe.steps) expect(messages[step]).toBeDefined();
    }
    expect(recipes).toHaveLength(17);
    for (const portions of Object.values(householdPortions))
      for (const [, , note] of portions) if (note) expect(messages[note]).toBeDefined();
  });
  it('covers all existing ingredient IDs, twelve units and backend/client error messages', () => {
    for (const [id, definition] of Object.entries(ingredientDefinitions)) {
      expect(ingredientName(definition.nameKo, 'zh-CN')).toBe(messages[definition.nameKo]);
      expect(ingredientIdForName(definition.nameKo)).toBe('catalog:' + id);
    }
    const expected = ['个', '块', '根', '袋', '包', '把', '片', '杯', '大勺', '小勺', 'g', 'ml'];
    expect(unitIds.map((id) => unitName(id, 'zh-CN'))).toEqual(expected);
    for (const message of Object.values(recognitionMessages))
      expect(zh(message)).not.toMatch(/[가-힣]/);
  });
});

describe('input normalization without provider/stock mutation', () => {
  it.each([
    ['鸡蛋', '달걀'],
    ['西红柿', '토마토'],
    ['土豆', '감자'],
    ['大葱', '대파'],
    ['豆腐', '두부'],
    ['卷心菜', '양배추'],
  ])('maps %s to the same ID as %s', (input, canonical) => {
    const chinese = fromDraft({ ...blankDraft(), id: 'fixed', name: input, quantity: '2' });
    const korean = fromDraft({ ...blankDraft(), id: 'fixed', name: canonical, quantity: '2' });
    expect(chinese).toEqual(korean);
    expect(canonicalInputName(input)).toBe(canonical);
  });
  it('keeps existing custom names and unknown AI names verbatim, even if an alias is now understood at input', () => {
    const row: InventoryItemV2 = {
      id: 'custom',
      name: '鸡蛋',
      ingredientId: customIngredientIdForName('鸡蛋'),
      expiresOn: null,
      quantity: { status: 'unknown', value: null, unitId: null, basisId: null, source: 'manual' },
    };
    expect(canonicalDraft(itemDraft(row)).name).toBe('鸡蛋');
    expect(fromDraft(itemDraft(row))).toEqual(row);
    expect(itemName(row, 'ko')).toBe('鸡蛋');
    expect(itemName(row, 'zh-CN')).toBe('鸡蛋');
    expect(ingredientName('방울양배추', 'zh-CN')).toBe('방울양배추');
    expect(fromDraft({ ...blankDraft(), name: '  自制 Sauce 소스  ', quantity: '1' }).name).toBe(
      '  自制 Sauce 소스  ',
    );
  });
  it('preserves reviewed AI provenance and unknown/estimated precision through display, edits and usage', () => {
    const drafts = proposalDrafts([
      {
        name: '달걀',
        uncertain: false,
        evidence: {
          kind: 'visible_count',
          value: 4,
          unitId: 'count',
          uncertain: false,
          overlapping: false,
          possibleDuplicate: false,
          photoIndices: [0],
        },
      },
    ]);
    expect(entryName(drafts[0]!, 'zh-CN')).toBe('鸡蛋');
    const saved = fromDraft(confirmDrafts(drafts, [], false)[0]!);
    const bytes = serializeInventoryV2([saved]);
    for (const locale of ['ko', 'zh-CN'] as const) {
      itemName(saved, locale);
      quantityText(saved.quantity, locale);
      dateText(saved.expiresOn, locale);
    }
    expect(serializeInventoryV2([saved])).toBe(bytes);
    expect(parseInventoryV2(bytes)[0]).toEqual(saved);
    expect(fromDraft(itemDraft(saved))).toEqual(saved);
    const after = applyUsage([saved], [{ ...usageDraft(saved), quantity: '1' }]);
    expect(after[0]?.quantity).toMatchObject({
      value: 3,
      status: 'estimated',
      ai: saved.quantity.ai,
    });
    expect(quantityText(after[0]!.quantity, 'zh-CN')).toBe('约 3 个');
    expect(quantityText({ ...saved.quantity, status: 'unknown', value: null }, 'zh-CN')).toBe(
      '数量未知（个）',
    );
  });
  it('checks duplicate risks using the same identities for Chinese and Korean input', () => {
    const first = { ...blankDraft(), name: '鸡蛋', quantity: '2' };
    const second = { ...blankDraft(), name: '달걀', quantity: '1' };
    expect(reviewRisk(first, [first, second], [])).toBe(true);
    expect(() => confirmDrafts([first, second], [], false)).toThrow();
  });
  it('uses canonical restrictions and identical matching/servings/deductions irrespective of display', () => {
    const stock = ['鸡蛋', '番茄'].map((name) =>
      fromDraft({ ...blankDraft(), name, quantity: '4' }),
    );
    const base = { ...defaultPreferences, quantityMode: 'household' as const, servings: 2 };
    const before = serializeInventoryV2(stock);
    const first = recommendV2(stock, base);
    for (const recipe of recipes) {
      zh(recipe.name);
      recipe.steps.forEach((s) => zh(s));
      requirementsFor(recipe, 2, 'household').forEach((r) => unitName(r.unitId, 'zh-CN'));
    }
    expect(recommendV2(stock, base)).toEqual(first);
    expect(serializeInventoryV2(stock)).toBe(before);
    const restriction = canonicalRestriction('鸡蛋');
    expect(restriction).toBe('달걀');
    expect(
      recommendV2(stock, { ...base, allergies: [restriction] }).map((m) => m.recipe.id),
    ).toEqual(recommendV2(stock, { ...base, allergies: ['달걀'] }).map((m) => m.recipe.id));
    expect(canonicalRestriction('花生')).toBe('땅콩');
    const recipe = recipes.find((r) => r.id === 'tomato-egg')!;
    const matched = matchRecipeV2(recipe, stock, 2, 'household');
    expect(matched.requirements.map((r) => [r.quantity, r.unitId, r.state])).toEqual([
      [2, 'count', 'sufficient'],
      [4, 'count', 'sufficient'],
    ]);
  });
});

describe('language preference has an independent key and safe defaults', () => {
  it.each([null, 'invalid', 'zh', 'en', 'ko'])(
    'defaults safely to Korean for %s',
    async (value) => {
      vi.mocked(AsyncStorage.getItem).mockResolvedValue(value);
      expect(await loadLanguage()).toBe('ko');
      expect(AsyncStorage.setItem).not.toHaveBeenCalled();
    },
  );
  it('loads and saves only language preference, never inventory', async () => {
    vi.mocked(AsyncStorage.getItem).mockResolvedValue('zh-CN');
    expect(await loadLanguage()).toBe('zh-CN');
    await saveLanguage('ko');
    expect(AsyncStorage.getItem).toHaveBeenCalledWith(languageKey);
    expect(AsyncStorage.setItem).toHaveBeenCalledExactlyOnceWith(languageKey, 'ko');
  });
  it('surfaces read/write failures without clearing storage', async () => {
    vi.mocked(AsyncStorage.getItem).mockRejectedValue(new Error('storage'));
    vi.mocked(AsyncStorage.setItem).mockRejectedValue(new Error('storage'));
    await expect(loadLanguage()).rejects.toThrow('storage');
    await expect(saveLanguage('zh-CN')).rejects.toThrow('storage');
  });
});
