import { Text, TextInput, View } from 'react-native';
import { draftError, units, type Draft } from '../domain/inventory';
import { Button, Select, Field, Icon, IconButton, Link } from './components';
import { colors, styles as s } from './theme';

export function IngredientForm({
  draft,
  onChange,
  onRemove,
}: {
  draft: Draft;
  onChange: (draft: Draft) => void;
  onRemove?: () => void;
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
            onChange({ ...draft, name, ...(draft.origin === 'ai' ? { needsReview: true } : {}) })
          }
          placeholder="식재료 이름 입력"
          placeholderTextColor="#9ca3af"
          maxLength={60}
        />
      </View>
      <View style={s.row}>
        <View style={s.flex}>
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
        </View>
        <View style={s.flex}>
          <Select
            label="단위"
            values={units}
            value={draft.unit}
            onChange={(unit) =>
              onChange({ ...draft, unit, ...(draft.origin === 'ai' ? { needsReview: true } : {}) })
            }
          />
        </View>
      </View>
      <Text style={s.muted}>선택 가능 단위: 개 · g · ml</Text>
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
      {draft.needsReview && (
        <Button outline onPress={() => onChange({ ...draft, needsReview: false })}>
          확인 완료
        </Button>
      )}
    </View>
  );
}
