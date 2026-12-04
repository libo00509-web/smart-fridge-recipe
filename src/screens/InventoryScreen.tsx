import { Text, View } from 'react-native';
import { dateLabel, dateStatus } from '../domain/inventory';
import { Button, IconButton, Screen } from '../ui/components';
import { styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function InventoryScreen({ app }: { app: FridgeController }) {
  const {
    inventory,
    error,
    setError,
    message,
    setEditing,
    setConsumption,
    setConsumptionMode,
    setResults,
    navigate,
  } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {error}
    </Text>
  ) : null;

  const noticeNode = message ? (
    <Text accessibilityLiveRegion="polite" style={s.success}>
      {message}
    </Text>
  ) : null;
  const soon = inventory.filter((i) => dateStatus(i.expiresOn) === 'soon');
  const sorted = [...inventory].sort((a, b) =>
    (a.expiresOn ?? '9999').localeCompare(b.expiresOn ?? '9999'),
  );
  return (
    <Screen
      title="냉장고 식재료"
      subtitle="보유 중인 식재료와 유통기한을 확인해 보세요."
      footer={
        <>
          <Button outline onPress={() => navigate('upload')}>
            식재료 추가
          </Button>
          <Button
            onPress={() => {
              setResults(null);
              navigate('recommend');
            }}
          >
            레시피 추천받기
          </Button>
        </>
      }
    >
      {noticeNode}
      {errorNode}
      <View style={[s.mintPanel, s.row]}>
        <View style={s.flex}>
          <Text style={s.muted}>보유 식재료</Text>
          <Text style={s.large}>{new Set(inventory.map((i) => i.name)).size}종</Text>
        </View>
        <View style={s.flex}>
          <Text style={s.muted}>유통기한 임박</Text>
          <Text style={[s.large, { color: '#b45309' }]}>
            {new Set(soon.map((i) => i.name)).size}종
          </Text>
        </View>
      </View>
      {!inventory.length && (
        <View style={s.notice}>
          <Text style={s.section}>냉장고가 비어 있어요.</Text>
          <Text style={s.text}>식재료를 등록하면 오늘 만들 수 있는 요리를 찾아드려요.</Text>
        </View>
      )}
      <View style={{ gap: 12 }}>
        {sorted.map((item) => (
          <View key={item.id} style={[s.card, dateStatus(item.expiresOn) === 'soon' && s.warning]}>
            <View style={s.between}>
              <Text style={[s.section, s.flex]}>{item.name}</Text>
              <IconButton
                name="edit"
                label={`${item.name} 수정`}
                onPress={() => {
                  setEditing({
                    ...item,
                    quantity: String(item.quantity),
                    expiresOn: item.expiresOn ?? '',
                  });
                  setConsumption('');
                  setConsumptionMode(null);
                  setError('');
                }}
              />
            </View>
            <View style={s.row}>
              <Text style={s.text}>
                {item.quantity} {item.unit}
              </Text>
              <Text
                style={[
                  s.muted,
                  { flexShrink: 1 },
                  dateStatus(item.expiresOn) === 'soon' && {
                    color: '#b45309',
                    fontWeight: '700',
                  },
                ]}
              >
                {dateLabel(item.expiresOn)}
              </Text>
            </View>
            {dateStatus(item.expiresOn) === 'past' && (
              <Text style={s.muted}>추천 재고에서 제외돼요.</Text>
            )}
          </View>
        ))}
      </View>
      <Text style={[s.muted, { marginTop: 'auto' }]}>
        날짜 표시는 식품의 안전성을 판단하지 않아요. 같은 식재료도 날짜별로 따로 보관돼요.
      </Text>
    </Screen>
  );
}
