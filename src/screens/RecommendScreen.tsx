import { Pressable, Switch, Text, View } from 'react-native';
import { recommendV2 } from '../domain/recipesV2';
import { Button, Select, Icon, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function RecommendScreen({ app }: { app: FridgeController }) {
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

  return (
    <Screen
      title="맞춤 레시피 추천"
      subtitle={'보유 식재료와 이용 조건에 맞는\n레시피를 추천해 드려요.'}
      onBack={back}
    >
      <View style={s.card}>
        <Text style={s.section}>추천 조건</Text>
        <View style={s.row}>
          <View style={s.flex}>
            <Select
              label="조리 시간"
              values={[10, 15, 20, 30]}
              value={preferences.minutes}
              format={(value) => `${value}분 이내`}
              onChange={(minutes) => {
                setPreferences({ ...preferences, minutes });
                setResults(null);
              }}
            />
          </View>
          <View style={s.flex}>
            <Select
              label="인원수"
              values={[1, 2, 3, 4]}
              value={preferences.servings}
              format={(value) => `${value}인분`}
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
          <Text style={[s.text, s.flex]}>알레르기 및 식단 설정</Text>
          <Icon name="right" />
        </Pressable>
        <Text style={s.muted}>
          {preferences.diet} · 알레르기 {preferences.allergies.length}개 · 제외{' '}
          {preferences.avoid.length}개
        </Text>
        <View style={s.between}>
          <Text style={[s.label, s.flex]}>보유 식재료만 사용</Text>
          <Switch
            accessibilityLabel="보유 식재료만 사용"
            value={preferences.availableOnly}
            onValueChange={(availableOnly) => {
              setPreferences({ ...preferences, availableOnly });
              setResults(null);
            }}
            trackColor={{ true: colors.mint, false: '#d1d5db' }}
          />
        </View>
      </View>
      <Select
        label="레시피 분량 기준"
        values={['metric', 'household'] as const}
        value={preferences.quantityMode ?? 'metric'}
        format={(mode) => (mode === 'metric' ? 'g/ml 기준' : '가정용 단위')}
        onChange={(quantityMode) => {
          setPreferences({ ...preferences, quantityMode });
          setResults(null);
        }}
      />
      <Button onPress={() => setResults(recommendV2(inventory, preferences, getVerified))}>
        레시피 추천받기
      </Button>
      {results !== null && (
        <View style={{ gap: 12 }}>
          <View style={s.between}>
            <Text style={s.section}>추천 레시피</Text>
            <Text style={s.muted}>TOP {results.length}</Text>
          </View>
          {!results.length ? (
            <View style={s.notice}>
              <Text style={s.section}>조건에 맞는 레시피가 없어요.</Text>
              <Text style={s.text}>
                조리 시간이나 보유 식재료 조건을 변경하거나 식재료를 추가해 주세요. 알레르기 조건은
                그대로 적용돼요.
              </Text>
              <Button outline onPress={() => navigate('upload')}>
                식재료 추가
              </Button>
            </View>
          ) : (
            results
              .map((m) => app.currentMatch(m.recipe))
              .map((match, index) => (
                <Pressable
                  key={match.recipe.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${match.recipe.name} 상세 보기`}
                  onPress={() => {
                    setSelected(match);
                    navigate('detail');
                  }}
                  style={[
                    s.card,
                    { backgroundColor: 'white', padding: 12 },
                    index === 0 && {
                      backgroundColor: colors.mintLight,
                      borderColor: colors.mint,
                      borderWidth: 2,
                    },
                  ]}
                >
                  <Text
                    style={[
                      s.label,
                      { color: index === 0 ? colors.green : colors.muted, fontSize: 13 },
                    ]}
                  >
                    추천 {index + 1}위
                  </Text>
                  <View style={s.row}>
                    <View
                      style={{
                        width: 64,
                        height: 64,
                        borderRadius: 10,
                        backgroundColor: index === 0 ? '#e2f8ed' : colors.gray,
                        justifyContent: 'center',
                        alignItems: 'center',
                      }}
                    >
                      <Icon name="placeholder" />
                    </View>
                    <View style={[s.stack, s.flex]}>
                      <View style={s.between}>
                        <Text style={[s.label, s.flex, { fontSize: 16 }]}>{match.recipe.name}</Text>
                        <Icon name="right" />
                      </View>
                      <Text style={s.muted}>
                        {match.recipe.minutes}분 · {preferences.servings}인분
                      </Text>
                      {match.soonNames.length > 0 && (
                        <Text style={[s.muted, { color: '#b45309' }]}>
                          임박 식재료 활용: {match.soonNames.join(', ')}
                        </Text>
                      )}
                      <Text style={[s.muted, { color: colors.green }]}>
                        {match.verificationCount
                          ? `분량 확인 필요 ${match.verificationCount}종`
                          : match.missingCount
                            ? `부족한 식재료 ${match.missingCount}종`
                            : '추가 구매 없음'}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              ))
          )}
        </View>
      )}
      <Text style={s.muted}>
        물, 소금, 식용유만 기본 보유로 가정해요. 기록된 날짜가 지난 재고는 추천에 사용하지 않아요.
      </Text>
    </Screen>
  );
}
