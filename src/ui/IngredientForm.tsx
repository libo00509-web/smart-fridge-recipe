import { ingredientIdForName } from '../domain/ingredients';
import { canonicalInputName, preferredUnits, entryName } from '../i18n/input';
import { useI18n } from '../i18n/context';
import { View } from 'react-native';
import { Text, TextInput } from './Typography';
import {
  draftError,
  statusLabels,
  unitLabel,
  unitLabels as units,
  type InventoryDraft as Draft,
  type QuantityStatus,
} from '../domain/inventoryWorkflow';
import { Button, Select, Field, Icon, IconButton, Link } from './components';
import { colors, styles as s } from './theme';
export function IngredientForm({
  draft,
  onChange,
  onRemove,
  risk = false,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onRemove?: () => void;
  risk?: boolean;
}) {
  const { t, locale, ingredientName } = useI18n();

  const error = draftError(draft);
  const renamed =
    draft.origin === 'ai' &&
    draft.aiInitial &&
    draft.name.trim() &&
    ingredientIdForName(canonicalInputName(draft.name)) !==
      ingredientIdForName(draft.aiInitial.name);
  return (
    <View style={s.card}>
      {draft.origin === 'ai' && (
        <Text style={draft.uncertain ? s.error : s.muted}>
          {draft.uncertain
            ? t('인식 불확실 · 식재료 이름을 꼭 확인해 주세요.')
            : t('AI 인식 · 직접 확인 필요')}
        </Text>
      )}
      {!!renamed && draft.needsReview && (
        <Text accessibilityRole="alert" style={s.error}>
          {t(
            '식재료 이름이 바뀌었어요. 이전 제안의 수량과 단위를 다시 확인한 뒤 확인 완료를 눌러 주세요.',
          )}
        </Text>
      )}
      {risk && (
        <Text style={s.error}>
          {t(
            '이름·겹침·중복 가능성을 확인해 주세요. 같은 물건이면 삭제하고, 확인 완료는 별도 재고임을 확인하는 뜻이에요.',
          )}
        </Text>
      )}
      {draft.ai && (
        <Text style={s.muted}>
          {t('AI 원래 제안: ')}
          {ingredientName(draft.ai.recognizedName ?? draft.name)}{' '}
          {draft.ai.kind === 'unknown'
            ? t('수량 모름')
            : `${t(draft.ai.kind === 'visible_count' ? '보이는 개수' : '대략적인 개수')} ${draft.ai.value} ${t(unitLabel(draft.ai.unitId))}`}{' '}
          {t('· 사진 ')}
          {draft.ai.photoIndices.map((i) => i + 1).join(', ')}
          {draft.ai.overlapping ? t(' · 겹침') : ''}
          {draft.ai.possibleDuplicate ? t(' · 중복 가능') : ''}
        </Text>
      )}
      <View style={s.stack}>
        <View style={s.between}>
          <Text style={[s.label, s.flex]}>{t('식재료 이름')}</Text>
          {draft.needsReview && <Text style={s.badge}>{t('확인 필요')}</Text>}
          {onRemove && (
            <IconButton
              name="trash"
              label={t('{0} 삭제', [entryName(draft, locale) || '빈 식재료'])}
              onPress={onRemove}
            />
          )}
        </View>
        <TextInput
          accessibilityLabel={t('식재료 이름')}
          style={s.input}
          value={entryName(draft, locale)}
          onChangeText={(name) =>
            onChange({
              ...draft,
              name,
              unit:
                !draft.quantity && !draft.unitTouched
                  ? unitLabel(preferredUnits(name)[0] ?? 'count')
                  : draft.unit,
              ...(draft.origin === 'ai' ? { needsReview: true } : {}),
            })
          }
          placeholder={t('식재료 이름 입력')}
          placeholderTextColor={colors.muted}
          maxLength={60}
        />
      </View>
      <Select
        label={t('수량 정보')}
        values={['confirmed', 'estimated', 'unknown'] as QuantityStatus[]}
        value={draft.quantityStatus}
        format={(status) => t(statusLabels[status])}
        onChange={(quantityStatus) =>
          onChange({
            ...draft,
            quantityStatus,
            ...(draft.origin === 'ai' ? { needsReview: true } : {}),
          })
        }
      />
      <View style={s.row}>
        <View style={s.flex}>
          {draft.quantityStatus === 'unknown' ? (
            <Text style={s.muted}>{t('양을 몰라도 등록할 수 있어요.')}</Text>
          ) : (
            <Field
              label={t('수량')}
              value={draft.quantity}
              onChangeText={(quantity) =>
                onChange({
                  ...draft,
                  quantity,
                  ...(draft.origin === 'ai' ? { needsReview: true } : {}),
                })
              }
              keyboardType="decimal-pad"
              placeholder={t('수량 입력')}
            />
          )}
        </View>
        <View style={s.flex}>
          <Select
            label={t('단위')}
            values={draft.quantityStatus === 'unknown' ? ['미선택', ...units] : units}
            value={draft.unit}
            onChange={(unit) =>
              onChange({
                ...draft,
                unit,
                unitTouched: true,
                ...(draft.origin === 'ai' ? { needsReview: true } : {}),
              })
            }
          />
        </View>
      </View>
      <Text style={s.muted}>
        {t('추천 단위: ')}
        {preferredUnits(draft.name)
          .map((id) => t(unitLabel(id)))
          .join(' · ') || '직접 선택'}
        {t(' · g/ml도 사용할 수 있어요.')}
      </Text>
      {draft.quantityStatus === 'estimated' && (
        <Text style={s.muted}>{t('대략적인 양은 저장 후에도 약으로 표시돼요.')}</Text>
      )}
      <View style={s.stack}>
        <View style={[s.between, { flexWrap: 'wrap', gap: 4 }]}>
          <Text style={s.label}>{t('유통기한 (선택 사항)')}</Text>
          {!!draft.expiresOn && (
            <Link onPress={() => onChange({ ...draft, expiresOn: '' })}>{t('날짜 지우기')}</Link>
          )}
        </View>
        <View style={[s.row, s.input]}>
          <TextInput
            accessibilityLabel={t('유통기한')}
            value={draft.expiresOn}
            onChangeText={(expiresOn) => onChange({ ...draft, expiresOn })}
            placeholder="YYYY-MM-DD"
            placeholderTextColor={colors.muted}
            style={[s.flex, { color: colors.ink, fontSize: 16, minHeight: 26 }]}
            maxLength={10}
          />
          <Icon name="calendar" />
        </View>
        <Text style={s.muted}>{t('포장에 적힌 날짜를 직접 확인해 입력해 주세요.')}</Text>
      </View>
      {error && <Text style={s.error}>{t(error)}</Text>}
      {(draft.needsReview || (risk && !draft.riskReviewed)) && (
        <Button
          outline
          onPress={() => onChange({ ...draft, needsReview: false, riskReviewed: true })}
        >
          {t('확인 완료')}
        </Button>
      )}
    </View>
  );
}
