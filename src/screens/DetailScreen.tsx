import { dateLabel } from '../domain/inventory';
import { Switch, Text, View } from 'react-native';
import { availabilityLabels, planUsage, requiredLabel } from '../domain/recipesV2';
import { quantityLabel, displayName, unitLabel } from '../domain/inventoryWorkflow';
import { Button, Icon, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function DetailScreen({ app }: { app: FridgeController }) {
  const {
    inventory,
    preferences,
    selected,
    setDeductions,
    navigate,
    back,
    currentMatch,
    verifyIngredient,
    getVerified,
  } = app;
  if (!selected) return null;
  const match = currentMatch(selected.recipe);
  return (
    <Screen
      title="레시피 상세"
      onBack={back}
      footer={
        <Button
          disabled={match.verificationCount > 0}
          onPress={() => {
            setDeductions(planUsage(match, inventory));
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
            : match.verificationCount
              ? '보유 재료의 양과 단위를 직접 확인해 주세요.'
              : '선택한 조건과 확인된 재고에 맞는 요리예요.'}
        </Text>
      </View>
      {preferences.quantityMode === 'household' && (
        <Text style={s.muted}>
          가정용 분량은 별도로 구성한 조리 기준이에요. g/ml의 환산값이 아니며 재료 크기·용기에 따라
          달라요. 필요한 양이 충분한지 확인해 주세요.
        </Text>
      )}
      <Text style={s.section}>필요한 식재료</Text>
      {match.requirements.map((r) => (
        <View key={r.ingredientId} style={s.card}>
          <View style={s.between}>
            <Text style={s.label}>
              {r.name} {requiredLabel(r)}
            </Text>
            <Text style={r.state === 'sufficient' ? s.success : s.error}>
              {availabilityLabels[r.state]}
            </Text>
          </View>
          {r.note && <Text style={s.muted}>{r.note}</Text>}
          {r.missing !== null && r.missing > 0 && (
            <Text style={s.text}>
              부족한 양: {r.missing} {unitLabel(r.unitId)}
            </Text>
          )}
          {r.available === null && (
            <Text style={s.muted}>
              정확한 부족량을 계산할 수 없어요. 모르는 양과 다른 단위는 자동 환산하지 않아요.
            </Text>
          )}
          {inventory
            .filter((i) => i.ingredientId === r.ingredientId)
            .map((i) => (
              <Text key={i.id} style={s.muted}>
                {displayName(i)}: {quantityLabel(i.quantity)} · {dateLabel(i.expiresOn)}
              </Text>
            ))}
          {(r.state === 'verify' || r.verified) && (
            <View style={s.between}>
              <Text style={[s.label, s.flex]}>이 요리에 필요한 양이 충분함을 직접 확인</Text>
              <Switch
                accessibilityLabel={`${r.name} 분량 충분 확인`}
                value={getVerified(match.recipe.id).has(r.ingredientId)}
                onValueChange={(checked) =>
                  verifyIngredient(match.recipe.id, r.ingredientId, checked)
                }
                trackColor={{ true: colors.mint, false: '#d1d5db' }}
              />
            </View>
          )}
          {r.verified && (
            <Text style={s.muted}>
              이 요리·인원수에만 적용돼요. 재고의 추정/모름 상태는 바뀌지 않으며 사용량은 직접
              확인해요.
            </Text>
          )}
        </View>
      ))}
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
