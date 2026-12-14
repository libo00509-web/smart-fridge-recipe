import { Text, TextInput, View } from 'react-native';
import {
  draftError,
  preferredUnits,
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
  const error = draftError(draft);
  return (
    <View style={s.card}>
      {draft.origin === 'ai' && (
        <Text style={draft.uncertain ? s.error : s.muted}>
          {draft.uncertain
            ? '인식 불확실 · 식재료 이름을 꼭 확인해 주세요.'
            : 'AI 인식 · 직접 확인 필요'}
        </Text>
      )}
      {risk && (
        <Text style={s.error}>
          이름·겹침·중복 가능성을 확인해 주세요. 같은 물건이면 삭제하고, 확인 완료는 별도 재고임을
          확인하는 뜻이에요.
        </Text>
      )}
      {draft.ai && (
        <Text style={s.muted}>
          AI 원래 제안: {draft.ai.recognizedName ?? draft.name}{' '}
          {draft.ai.kind === 'unknown'
            ? '수량 모름'
            : `${draft.ai.kind === 'visible_count' ? '보이는 개수' : '대략적인 개수'} ${draft.ai.value} ${unitLabel(draft.ai.unitId)}`}{' '}
          · 사진 {draft.ai.photoIndices.map((i) => i + 1).join(', ')}
          {draft.ai.overlapping ? ' · 겹침' : ''}
          {draft.ai.possibleDuplicate ? ' · 중복 가능' : ''}
        </Text>
      )}
      {draft.needsReview && (
        <View style={[s.notice, s.warning]}>
          <Text style={[s.label, { color: colors.orange }]}>확인 필요</Text>
          <Text style={s.text}>식재료 이름, 수량 및 단위를 직접 확인해 주세요.</Text>
        </View>
      )}
      <View style={s.stack}>
        <View style={s.between}>
          <Text style={s.label}>식재료 이름</Text>
          {onRemove && (
            <IconButton
              name="trash"
              label={`${draft.name || '빈 식재료'} 삭제`}
              onPress={onRemove}
            />
          )}
        </View>
        <TextInput
          accessibilityLabel="식재료 이름"
          style={[s.input, { borderColor: colors.mint }]}
          value={draft.name}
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
          placeholder="식재료 이름 입력"
          placeholderTextColor="#9ca3af"
          maxLength={60}
        />
      </View>
      <Select
        label="수량 정보"
        values={['confirmed', 'estimated', 'unknown'] as QuantityStatus[]}
        value={draft.quantityStatus}
        format={(status) => statusLabels[status]}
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
            <Text style={s.muted}>양을 몰라도 등록할 수 있어요.</Text>
          ) : (
            <Field
              label="수량"
              value={draft.quantity}
              onChangeText={(quantity) =>
                onChange({
                  ...draft,
                  quantity,
                  ...(draft.origin === 'ai' ? { needsReview: true } : {}),
                })
              }
              keyboardType="decimal-pad"
              placeholder="수량 입력"
            />
          )}
        </View>
        <View style={s.flex}>
          <Select
            label="단위"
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
        추천 단위: {preferredUnits(draft.name).map(unitLabel).join(' · ') || '직접 선택'} · g/ml도
        사용할 수 있어요.
      </Text>
      {draft.quantityStatus === 'estimated' && (
        <Text style={s.muted}>대략적인 양은 저장 후에도 약으로 표시돼요.</Text>
      )}
      <View style={s.stack}>
        <View style={s.between}>
          <Text style={s.label}>유통기한 (선택 사항)</Text>
          {!!draft.expiresOn && (
            <Link onPress={() => onChange({ ...draft, expiresOn: '' })}>날짜 지우기</Link>
          )}
        </View>
        <View style={[s.row, s.input]}>
          <TextInput
            accessibilityLabel="유통기한"
            value={draft.expiresOn}
            onChangeText={(expiresOn) => onChange({ ...draft, expiresOn })}
            placeholder="YYYY-MM-DD"
            placeholderTextColor="#9ca3af"
            style={[s.flex, { color: colors.ink, fontSize: 16, minHeight: 26 }]}
            maxLength={10}
          />
          <Icon name="calendar" />
        </View>
        <Text style={s.muted}>포장에 적힌 날짜를 직접 확인해 입력해 주세요.</Text>
      </View>
      {error && <Text style={s.error}>{error}</Text>}
      {(draft.needsReview || (risk && !draft.riskReviewed)) && (
        <Button
          outline
          onPress={() => onChange({ ...draft, needsReview: false, riskReviewed: true })}
        >
          확인 완료
        </Button>
      )}
    </View>
  );
}
