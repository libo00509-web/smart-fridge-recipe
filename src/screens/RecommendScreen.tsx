import { useRef } from 'react';
import { RecipeImage } from '../ui/RecipeImage';
import { useI18n } from '../i18n/context';
import { Pressable, Switch, View, type ScrollView } from 'react-native';
import { Text } from '../ui/Typography';
import { recommendV2 } from '../domain/recipesV2';
import { Button, Select, Icon, Screen } from '../ui/components';
import { colors, switchTrack, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function RecommendScreen({ app }: { app: FridgeController }) {
  const { t, ingredientName } = useI18n();

  const {
    getVerified,
    inventory,
    setShowDiet,
    preferences,
    setPreferences,
    results,
    setResults,
    setSelected,
    navigate,
    back,
  } = app;
  const list = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const resultY = useRef(0);
  const revealResults = () =>
    list.current?.scrollTo({ y: Math.max(0, resultY.current - 12), animated: false });
  return (
    <Screen
      scrollRef={list}
      title={t('맞춤 레시피 추천')}
      subtitle={t('보유 식재료와 이용 조건에 맞는\n레시피를 추천해 드려요.')}
      onBack={back}
    >
      <View style={s.card}>
        <Text style={s.section}>{t('추천 조건')}</Text>
        <View style={s.row}>
          <View style={s.flex}>
            <Select
              label={t('조리 시간')}
              values={[10, 15, 20, 30]}
              value={preferences.minutes}
              format={(value) => t('{0}분 이내', [value])}
              onChange={(minutes) => {
                setPreferences({ ...preferences, minutes });
                setResults(null);
              }}
            />
          </View>
          <View style={s.flex}>
            <Select
              label={t('인원수')}
              values={[1, 2, 3, 4]}
              value={preferences.servings}
              format={(value) => t('{0}인분', [value])}
              onChange={(servings) => {
                setPreferences({ ...preferences, servings });
                setResults(null);
              }}
            />
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => setShowDiet(true)}
          style={[s.input, s.between]}
        >
          <Text style={[s.text, s.flex]}>{t('알레르기 및 식단 설정')}</Text>
          <Icon name="right" />
        </Pressable>
        <Text style={s.muted}>
          {t(preferences.diet)}
          {t(' · 알레르기 ')}
          {preferences.allergies.length}
          {t('개 · 제외')} {preferences.avoid.length}
          {t('개')}
        </Text>
        <View style={s.between}>
          <Text style={[s.label, s.flex]}>{t('보유 식재료만 사용')}</Text>
          <Switch
            trackColor={switchTrack}
            thumbColor={colors.page}
            accessibilityLabel={t('보유 식재료만 사용')}
            value={preferences.availableOnly}
            onValueChange={(availableOnly) => {
              setPreferences({ ...preferences, availableOnly });
              setResults(null);
            }}
          />
        </View>
      </View>
      <Select
        label={t('레시피 분량 기준')}
        values={['metric', 'household'] as const}
        value={preferences.quantityMode ?? 'metric'}
        format={(mode) => (mode === 'metric' ? 'g/ml 기준' : '가정용 단위')}
        onChange={(quantityMode) => {
          setPreferences({ ...preferences, quantityMode });
          setResults(null);
        }}
      />
      <Button
        onPress={() => {
          setResults(recommendV2(inventory, preferences, getVerified));
          if (results !== null) revealResults();
        }}
      >
        {t('레시피 추천받기')}
      </Button>
      {results !== null && (
        <View
          testID="recipe-results"
          onLayout={(event) => {
            resultY.current = event.nativeEvent.layout.y;
            revealResults();
          }}
          style={{ gap: 12 }}
        >
          <View style={s.between}>
            <Text style={s.section}>{t('추천 레시피')}</Text>
            <Text style={s.muted}>TOP {results.length}</Text>
          </View>
          {!results.length ? (
            <View style={s.notice}>
              <Text style={s.section}>{t('조건에 맞는 레시피가 없어요.')}</Text>
              <Text style={s.text}>
                {t(
                  '조리 시간이나 보유 식재료 조건을 변경하거나 식재료를 추가해 주세요. 알레르기 조건은 그대로 적용돼요.',
                )}
              </Text>
              <Button outline onPress={() => navigate('upload')}>
                {t('식재료 추가')}
              </Button>
            </View>
          ) : (
            results
              .map((m) => app.currentMatch(m.recipe))
              .map((match, index) => (
                <Pressable
                  key={match.recipe.id}
                  accessibilityRole="button"
                  accessibilityLabel={t('{0} 상세 보기', [t(match.recipe.name)])}
                  onPress={() => {
                    setSelected(match);
                    navigate('detail');
                  }}
                  style={[
                    s.card,
                    {
                      backgroundColor: index === 0 ? colors.card : colors.page,
                      paddingHorizontal: 10,
                      paddingVertical: 14,
                      borderBottomWidth: 1,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={s.row}>
                    <View>
                      <RecipeImage recipe={match.recipe} />
                      <View
                        style={{
                          position: 'absolute',
                          left: 6,
                          top: -8,
                          backgroundColor: index === 0 ? colors.primary : colors.card,
                          paddingHorizontal: 8,
                          paddingVertical: 5,
                          borderBottomLeftRadius: 10,
                          borderBottomRightRadius: 10,
                        }}
                      >
                        <Text style={s.label}>#{index + 1}</Text>
                      </View>
                    </View>
                    <View style={[s.stack, s.flex]}>
                      <View style={s.between}>
                        <Text style={[s.label, s.flex, { fontSize: 16 }]}>
                          {t(match.recipe.name)}
                        </Text>
                        <Icon name="right" />
                      </View>
                      <Text style={s.muted}>
                        {match.recipe.minutes}
                        {t('분 · ')}
                        {preferences.servings}
                        {t('인분')}
                      </Text>
                      {match.soonNames.length > 0 && (
                        <Text style={[s.muted, { color: colors.orange }]}>
                          {t('임박 식재료 활용: ')}
                          {match.soonNames.map(ingredientName).join(', ')}
                        </Text>
                      )}
                      <Text style={[s.muted, { color: colors.accent }]}>
                        {match.verificationCount
                          ? t('분량 확인 필요 {0}종', [match.verificationCount])
                          : match.missingCount
                            ? t('부족한 식재료 {0}종', [match.missingCount])
                            : t('추가 구매 없음')}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))
          )}
        </View>
      )}
      <Text style={s.muted}>
        {t(
          '물, 소금, 식용유만 기본 보유로 가정해요. 기록된 날짜가 지난 재고는 추천에 사용하지 않아요.',
        )}
      </Text>
    </Screen>
  );
}
