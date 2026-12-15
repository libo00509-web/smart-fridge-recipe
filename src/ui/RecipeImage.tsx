import { Image } from 'expo-image';
import { useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import type { Recipe } from '../domain/recipes';
import { useI18n } from '../i18n/context';
import { Icon } from './components';
import { colors } from './theme';

// Expo resolves bundled images through literal paths at build time.
const images: Readonly<Record<string, number>> = {
  'tomato-potato': require('../../assets/recipes/tomato-potato.webp'),
  'potato-pan': require('../../assets/recipes/potato-pan.webp'),
  'tofu-leek': require('../../assets/recipes/tofu-leek.webp'),
  'egg-leek': require('../../assets/recipes/egg-leek.webp'),
  'tofu-egg-soup': require('../../assets/recipes/tofu-egg-soup.webp'),
  'potato-onion': require('../../assets/recipes/potato-onion.webp'),
  'tomato-egg': require('../../assets/recipes/tomato-egg.webp'),
  'mushroom-tofu': require('../../assets/recipes/mushroom-tofu.webp'),
  zucchini: require('../../assets/recipes/zucchini.webp'),
  'cabbage-egg': require('../../assets/recipes/cabbage-egg.webp'),
  'egg-rice': require('../../assets/recipes/egg-rice.webp'),
  'carrot-rice': require('../../assets/recipes/carrot-rice.webp'),
  'potato-soup': require('../../assets/recipes/potato-soup.webp'),
  'cucumber-tofu': require('../../assets/recipes/cucumber-tofu.webp'),
  broccoli: require('../../assets/recipes/broccoli.webp'),
  'milk-egg': require('../../assets/recipes/milk-egg.webp'),
  'chicken-cabbage': require('../../assets/recipes/chicken-cabbage.webp'),
};
export function RecipeImage({
  recipe,
  variant = 'thumb',
}: {
  recipe: Recipe;
  variant?: 'thumb' | 'library' | 'hero' | 'cover';
}) {
  const { t } = useI18n();
  const [failed, setFailed] = useState<string>();
  const { width } = useWindowDimensions();
  const hero = variant === 'hero';
  const source = images[recipe.id];
  return (
    <View
      style={[
        {
          overflow: 'hidden',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: hero ? colors.selected : colors.card,
          borderRadius: hero || variant === 'cover' ? 0 : 10,
        },
        hero
          ? { height: Math.min(280, width * 0.69) }
          : variant === 'cover'
            ? { width: '100%', height: '100%' }
            : variant === 'library'
              ? { width: width < 360 ? 98 : 126, height: 84 }
              : { width: width < 360 ? 82 : 104, height: 88 },
      ]}
    >
      {source && failed !== recipe.id ? (
        <Image
          source={source}
          accessibilityLabel={t('{0} 요리 예시 이미지', [t(recipe.name)])}
          accessible
          contentFit="cover"
          style={{ width: '100%', height: '100%' }}
          onError={() => setFailed(recipe.id)}
        />
      ) : (
        <View testID={'recipe-fallback-' + recipe.id}>
          <Icon name={hero ? 'heroPlaceholder' : 'placeholder'} />
        </View>
      )}
    </View>
  );
}
