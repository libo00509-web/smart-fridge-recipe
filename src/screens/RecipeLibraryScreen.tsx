import { Pressable, View } from 'react-native';
import { Text } from '../ui/Typography';
import { browse, categories, cuisine } from '../domain/recipeLibrary';
import { useI18n } from '../i18n/context';
import type { FridgeController } from '../state/useFridge';
import { Chips, Icon, Screen } from '../ui/components';
import { RecipeImage } from '../ui/RecipeImage';
import { styles as s, colors } from '../ui/theme';

export function RecipeLibraryScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();
  const { category, setCategory, preferences, back, navigate, currentMatch, setSelected } = app;
  const { visible, filtered } = browse(category, preferences);
  return (
    <Screen title={t('전체 레시피')} onBack={back}>
      <Chips label={t('요리 분류')} values={categories} value={category} onChange={setCategory} />
      {filtered && (
        <Text style={s.muted}>{t('알레르기 및 식단 설정에 따라 일부 레시피를 숨겼어요.')}</Text>
      )}
      {!visible.length && (
        <Text style={s.text}>{t('이 분류에는 조건에 맞는 레시피가 없어요.')}</Text>
      )}
      <View style={{ gap: 12 }}>
        {visible.map((recipe) => (
          <Pressable
            key={recipe.id}
            accessibilityRole="button"
            accessibilityLabel={t('{0} 상세 보기', [t(recipe.name)])}
            onPress={() => {
              setSelected(currentMatch(recipe));
              navigate('detail');
            }}
            style={[s.row, { paddingBottom: 12, borderBottomWidth: 1, borderColor: colors.border }]}
          >
            <RecipeImage recipe={recipe} variant="library" />
            <View style={[s.stack, s.flex]}>
              <Text style={[s.section, { fontSize: 16 }]}>{t(recipe.name)}</Text>
              <Text style={[s.label, { color: colors.title, fontSize: 13 }]}>
                {t(cuisine[recipe.id])}
              </Text>
              <Text style={s.muted}>{t('{0}분', [recipe.minutes])}</Text>
            </View>
            <Icon name="right" />
          </Pressable>
        ))}
      </View>
      <Text style={s.muted}>{t('AI로 만든 요리 예시 이미지예요.')}</Text>
    </Screen>
  );
}
