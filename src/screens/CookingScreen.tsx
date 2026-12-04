import { Text, View } from 'react-native';
import { applyDeductions, dateLabel, roundQuantity } from '../domain/inventory';
import { matchRecipe } from '../domain/recipes';
import { Button, Field, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function CookingScreen({ app }: { app: FridgeController }) {
  const {
    inventory,
    busy,
    error,
    setError,
    setMessage,
    preferences,
    setResults,
    selected,
    setSelected,
    deductions,
    setDeductions,
    navigate,
    back,
    persist,
  } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {error}
    </Text>
  ) : null;

  if (!selected) return null;
  const match = matchRecipe(selected.recipe, inventory, preferences.servings);
  const valid = deductions.every((d) => {
    const item = inventory.find((i) => i.id === d.id);
    return (
      item &&
      d.quantity.trim() &&
      Number.isFinite(Number(d.quantity)) &&
      Number(d.quantity) >= 0 &&
      Number(d.quantity) <= item.quantity
    );
  });
  return (
    <Screen
      title="사용한 식재료 확인"
      subtitle={'실제로 사용한 식재료의 양을\n확인하고 수정해 주세요.'}
      onBack={back}
      footer={
        <>
          {errorNode}
          <Button
            busy={busy}
            disabled={!valid}
            onPress={() => {
              try {
                const next = applyDeductions(
                  inventory,
                  deductions.map((d) => ({ ...d, quantity: Number(d.quantity) })),
                );
                void persist(next, () => {
                  setDeductions([]);
                  setSelected(null);
                  setResults(null);
                  navigate('inventory');
                  setMessage('재고가 업데이트되었어요.');
                });
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            재고 업데이트
          </Button>
        </>
      }
    >
      <View style={s.mintPanel}>
        <Text style={[s.label, { color: colors.green }]}>조리한 메뉴</Text>
        <Text style={s.large}>{match.recipe.name}</Text>
        <Text style={s.muted}>
          {match.recipe.minutes}분 · {preferences.servings}인분
        </Text>
      </View>
      {!deductions.length && (
        <Text style={s.muted}>
          차감할 보유 재고가 없어요. 새로 구매한 재료는 별도로 등록해 주세요.
        </Text>
      )}
      {deductions.map((deduction) => {
        const item = inventory.find((i) => i.id === deduction.id)!;
        const amount = Number(deduction.quantity);
        const invalid =
          !deduction.quantity.trim() ||
          !Number.isFinite(amount) ||
          amount < 0 ||
          amount > item.quantity;
        return (
          <View key={deduction.id} style={s.card}>
            <View style={s.between}>
              <Text style={s.section}>{item.name}</Text>
              <Text style={[s.muted, { flexShrink: 1 }]}>{dateLabel(item.expiresOn)}</Text>
            </View>
            <View style={s.between}>
              <Text style={s.muted}>현재 재고</Text>
              <Text style={s.label}>
                {item.quantity} {item.unit}
              </Text>
            </View>
            <Field
              label={`${item.name} 실제 사용량 (${item.unit})`}
              keyboardType="decimal-pad"
              value={deduction.quantity}
              onChangeText={(quantity) =>
                setDeductions(
                  deductions.map((d) => (d.id === deduction.id ? { ...d, quantity } : d)),
                )
              }
            />
            {invalid ? (
              <Text style={s.error}>사용량은 0 이상, 현재 재고 이하로 입력해 주세요.</Text>
            ) : (
              <View style={s.between}>
                <Text style={s.success}>예상 남은 재고</Text>
                <Text style={s.success}>
                  {roundQuantity(item.quantity - amount)} {item.unit}
                </Text>
              </View>
            )}
          </View>
        );
      })}
      <View style={s.notice}>
        <Text style={s.muted}>
          실제 사용량을 확인한 후 재고를 업데이트해 주세요. 부족한 식재료와 기본 재료는 차감하지
          않아요.
        </Text>
      </View>
    </Screen>
  );
}
