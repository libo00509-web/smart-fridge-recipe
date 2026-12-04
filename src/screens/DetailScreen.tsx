import { Text, View } from 'react-native';
import { matchRecipe, planDeductions } from '../domain/recipes';
import { Button, Icon, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function DetailScreen({ app }: { app: FridgeController }) {
  const { inventory, preferences, selected, setDeductions, navigate, back } = app;

  if (!selected) return null;
  const match = matchRecipe(selected.recipe, inventory, preferences.servings);
  return (
    <Screen
      title="레시피 상세"
      onBack={back}
      footer={
        <Button
          onPress={() => {
            setDeductions(
              planDeductions(match, inventory).map((d) => ({
                ...d,
                quantity: String(d.quantity),
              })),
            );
            navigate('cook');
          }}
        >
          조리 완료
        </Button>
      }
    >
      <View
        style={{
          height: 160,
          backgroundColor: colors.gray,
          borderRadius: 16,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Icon name="heroPlaceholder" />
      </View>
      <View style={s.stack}>
        <Text style={s.large}>{match.recipe.name}</Text>
        <Text style={s.muted}>
          {match.recipe.minutes}분 · {preferences.servings}인분
        </Text>
      </View>
      <View style={[s.notice, match.soonNames.length ? s.warning : {}]}>
        <Text style={s.label}>추천 이유</Text>
        <Text style={s.text}>
          {match.soonNames.length
            ? `유통기한이 얼마 남지 않은 ${match.soonNames.join(', ')}를 우선 사용할 수 있어요.`
            : '보유 식재료와 선택한 조건에 맞는 요리예요.'}
        </Text>
      </View>
      <Text style={s.section}>필요한 식재료</Text>
      <View style={s.mintPanel}>
        <Text style={[s.label, { color: colors.green }]}>보유 식재료</Text>
        {match.requirements
          .filter((i) => i.available > 0)
          .map((i) => (
            <View key={i.name} style={s.between}>
              <Text style={s.label}>{i.name}</Text>
              <Text style={s.text}>
                {Math.min(i.available, i.quantity)} {i.unit}
              </Text>
            </View>
          ))}
        {match.requirements.every((i) => i.available === 0) && (
          <Text style={s.muted}>일치하는 재고가 없어요.</Text>
        )}
      </View>
      {match.missingCount > 0 && (
        <View style={[s.notice, s.warning]}>
          <Text style={s.label}>부족한 식재료 · 추가 구매 필요</Text>
          {match.requirements
            .filter((i) => i.missing > 0)
            .map((i) => (
              <View key={i.name} style={s.stack}>
                <Text style={s.text}>
                  {i.name} {i.missing} {i.unit}
                </Text>
                {i.incompatible && (
                  <Text style={s.muted}>
                    다른 단위의 재고는 직접 확인해 주세요. 자동 환산하지 않아요.
                  </Text>
                )}
              </View>
            ))}
        </View>
      )}
      <View style={s.notice}>
        <Text style={s.label}>기본 재료 (보유 가정)</Text>
        <Text style={s.text}>{match.recipe.staples.join(', ')}</Text>
      </View>
      <Text style={s.section}>조리 방법</Text>
      {match.recipe.steps.map((step, index) => (
        <View key={step} style={[s.row, { alignItems: 'flex-start' }]}>
          <View
            style={{
              backgroundColor: '#e2f8ed',
              borderRadius: 14,
              width: 28,
              height: 28,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={[s.label, { color: colors.green }]}>{index + 1}</Text>
          </View>
          <Text style={[s.text, s.flex, { fontSize: 16, lineHeight: 24 }]}>{step}</Text>
        </View>
      ))}
    </Screen>
  );
}
