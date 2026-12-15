import { useI18n } from '../i18n/context';
import { View } from 'react-native';
import { Text } from './Typography';
import type { InventoryItemV2 } from '../domain/inventoryV2';
import { applyUsage, usageError, type UsageDraft } from '../domain/inventoryWorkflow';
import { Field, Select } from './components';
import { styles as s } from './theme';
const actionLabels = {
  subtract: '사용한 양 입력',
  keep: '변경하지 않음',
  unknown: '남은 양 모름으로 기록',
  all: '모두 사용',
} as const;
export function UsageForm({
  item,
  edit,
  onChange,
  label,
  mode = '사용',
}: {
  item: InventoryItemV2;
  edit: UsageDraft;
  onChange: (edit: UsageDraft) => void;
  label?: string;
  mode?: '사용' | '폐기';
}) {
  const { t, quantityText: quantityLabel, unitName: unitLabel } = useI18n();

  const error = usageError([item], [edit]);
  const remaining = !error && edit.action === 'subtract' ? applyUsage([item], [edit])[0] : null;
  return (
    <View style={s.stack}>
      <Text style={s.muted}>
        {t('현재 재고: ')}
        {quantityLabel(item.quantity)}
      </Text>
      <Select
        label={t('사용 처리 방법')}
        values={
          item.quantity.status === 'unknown'
            ? ['keep', 'all']
            : ['subtract', 'unknown', 'keep', 'all']
        }
        value={edit.action}
        format={(a) => (a === 'all' ? `모두 ${t(mode)}` : t(actionLabels[a]))}
        onChange={(action) => onChange({ ...edit, action })}
      />
      {edit.action === 'subtract' && (
        <Field
          label={label ?? `실제 사용량 (${unitLabel(item.quantity.unitId)})`}
          value={edit.quantity}
          keyboardType="decimal-pad"
          onChangeText={(quantity) => onChange({ ...edit, quantity })}
        />
      )}
      {edit.action === 'subtract' && !error && (
        <Text style={[s.success, s.balancePanel, { fontWeight: '500', padding: 10 }]}>
          {t('예상 남은 재고: ')}
          {remaining ? quantityLabel(remaining.quantity) : t('모두 사용')}
        </Text>
      )}
      {edit.action === 'keep' && (
        <Text style={s.muted}>
          {t(
            '수량을 변경하지 않아요. 일부 사용했지만 남은 양을 모르면 모름으로 기록하거나 식재료 수정에서 확인해 주세요.',
          )}
        </Text>
      )}
      {edit.action === 'unknown' && (
        <Text style={s.muted}>
          {t('기존 숫자 대신 남은 양을 모름으로 기록해요. 날짜와 식재료는 유지돼요.')}
        </Text>
      )}
      {edit.action === 'all' && (
        <Text style={s.error}>
          {t('확인하면 이 재고를 모두 ')}
          {t(mode)}
          {t('한 것으로 처리해요.')}
        </Text>
      )}
      {item.quantity.status === 'estimated' && edit.action === 'subtract' && (
        <Text style={s.muted}>{t('차감 후에도 남은 양은 약으로 표시돼요.')}</Text>
      )}
      {error && <Text style={s.error}>{t(error)}</Text>}
    </View>
  );
}
