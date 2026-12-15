import { RecipeImage } from '../ui/RecipeImage';
import { useI18n } from '../i18n/context';
import { Switch, View, useWindowDimensions } from 'react-native';
import { Text } from '../ui/Typography';
import { availabilityLabels, planUsage } from '../domain/recipesV2';
import { Button, Screen } from '../ui/components';
import { colors, switchTrack, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function DetailScreen({ app }: { app: FridgeController }) {
  const {
    t,
    itemName: displayName,
    quantityText: quantityLabel,
    dateText: dateLabel,
    unitName: unitLabel,
    ingredientName,
  } = useI18n();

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
  const { width } = useWindowDimensions();
  if (!selected) return null;
  const match = currentMatch(selected.recipe);
  return (
    <Screen
      edge
      title={t('레시피 상세')}
      onBack={back}
      footer={
        <Button
          disabled={
            match.verificationCount > 0 ||
            (app.detailOrigin === 'library' && match.missingCount > 0)
          }
          onPress={() => {
            setDeductions(planUsage(match, inventory));
            navigate('cook');
          }}
        >
          {t('조리 완료')}
        </Button>
      }
    >
      <RecipeImage recipe={match.recipe} variant="hero" />
      <View
        style={{
          marginTop: -28,
          backgroundColor: colors.page,
          borderTopLeftRadius: 30,
          borderTopRightRadius: 30,
          padding: width < 365 ? 16 : 22,
          gap: 14,
        }}
      >
        <View style={s.stack}>
          <Text style={[s.large, { color: colors.title, fontSize: 24 }]}>
            {t(match.recipe.name)}
          </Text>
          <Text style={s.muted}>
            {match.recipe.minutes}
            {t('분 · ')}
            {preferences.servings}
            {t('인분')}
          </Text>
        </View>
        {app.detailOrigin === 'library' && match.missingCount > 0 && (
          <Text style={s.muted}>
            {t('재료가 부족해요. 레시피를 보고 필요한 재료를 먼저 등록해 주세요.')}
          </Text>
        )}
        {app.detailOrigin === 'recommend' && (
          <View style={[s.notice, match.soonNames.length ? s.warning : {}]}>
            <Text style={s.label}>{t('추천 이유')}</Text>
            <Text style={s.text}>
              {match.soonNames.length
                ? t('유통기한이 얼마 남지 않은 {0}를 우선 사용할 수 있어요.', [
                    match.soonNames.map(ingredientName).join(', '),
                  ])
                : match.verificationCount
                  ? t('보유 재료의 양과 단위를 직접 확인해 주세요.')
                  : match.missingCount
                    ? t('보유한 식재료를 활용할 수 있어요.')
                    : t('선택한 조건과 확인된 재고에 맞는 요리예요.')}
            </Text>
          </View>
        )}
        {match.missingCount > 0 && match.verificationCount > 0 && (
          <View style={s.stack}>
            <Text style={s.error}>{t('부족한 식재료 {0}종', [match.missingCount])}</Text>
            <Text style={s.label}>{t('분량 확인 필요 {0}종', [match.verificationCount])}</Text>
          </View>
        )}
        <Text style={s.muted}>{t('AI로 만든 요리 예시 이미지예요.')}</Text>
        {preferences.quantityMode === 'household' && (
          <Text style={s.muted}>
            {t(
              '가정용 분량은 별도로 구성한 조리 기준이에요. g/ml의 환산값이 아니며 재료 크기·용기에 따라 달라요. 필요한 양이 충분한지 확인해 주세요.',
            )}
          </Text>
        )}
        <Text style={s.section}>{t('필요한 식재료')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {match.requirements.map((r) => (
            <View
              key={r.ingredientId}
              style={{
                width:
                  width >= 375 &&
                  r.state === 'sufficient' &&
                  !r.verified &&
                  !r.note &&
                  inventory.filter((i) => i.ingredientId === r.ingredientId).length === 1
                    ? '48.5%'
                    : '100%',
                backgroundColor: r.state === 'sufficient' ? colors.card : colors.orangeBg,
                borderRadius: 10,
                padding: 12,
                gap: 6,
              }}
            >
              <View style={[s.between, { flexWrap: 'wrap', gap: 4 }]}>
                <Text style={[s.label, { flexShrink: 1 }]}>
                  {ingredientName(r.name)} {`${r.quantity} ${unitLabel(r.unitId)}`}
                </Text>
                <Text style={r.state === 'sufficient' ? s.success : s.error}>
                  {t(availabilityLabels[r.state])}
                </Text>
              </View>
              {r.note && <Text style={s.muted}>{t(r.note)}</Text>}
              {r.missing !== null && r.missing > 0 && (
                <Text style={s.text}>
                  {t('부족한 양: ')}
                  {r.missing} {unitLabel(r.unitId)}
                </Text>
              )}
              {r.available === null && (
                <Text style={s.muted}>
                  {t(
                    '정확한 부족량을 계산할 수 없어요. 모르는 양과 다른 단위는 자동 환산하지 않아요.',
                  )}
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
                  <Text style={[s.label, s.flex]}>
                    {t('이 요리에 필요한 양이 충분함을 직접 확인')}
                  </Text>
                  <Switch
                    trackColor={switchTrack}
                    thumbColor={colors.page}
                    accessibilityLabel={t('{0} 분량 충분 확인', [ingredientName(r.name)])}
                    value={getVerified(match.recipe.id).has(r.ingredientId)}
                    onValueChange={(checked) =>
                      verifyIngredient(match.recipe.id, r.ingredientId, checked)
                    }
                  />
                </View>
              )}
              {r.verified && (
                <Text style={s.muted}>
                  {t(
                    '이 요리·인원수에만 적용돼요. 재고의 추정/모름 상태는 바뀌지 않으며 사용량은 직접 확인해요.',
                  )}
                </Text>
              )}
            </View>
          ))}
        </View>
        <View style={s.notice}>
          <Text style={s.label}>{t('기본 재료 (보유 가정)')}</Text>
          <Text style={s.text}>{match.recipe.staples.map(ingredientName).join(', ')}</Text>
        </View>
        <Text style={s.section}>{t('조리 방법')}</Text>
        {match.recipe.steps.map((step, index) => (
          <View key={t(step)} style={[s.row, { alignItems: 'flex-start' }]}>
            <View
              style={{
                backgroundColor: colors.primary,
                borderRadius: 14,
                width: 28,
                height: 28,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={[s.label, { color: colors.ink }]}>{index + 1}</Text>
            </View>
            <Text style={[s.text, s.flex, { fontSize: 16, lineHeight: 24 }]}>{t(step)}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
