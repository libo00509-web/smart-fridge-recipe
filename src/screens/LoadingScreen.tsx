import { useI18n } from '../i18n/context';
import { ActivityIndicator, View } from 'react-native';
import { Text } from '../ui/Typography';
import { Button, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function LoadingScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();

  const { setReady, loadError, setLoadError, busy, error, restore, persist } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  return (
    <Screen title={t('냉장고 레시피')} subtitle={t('내 식재료로 만드는 오늘의 한 끼')}>
      {loadError ? (
        <>
          <View style={[s.notice, s.warning]}>
            <Text style={s.section}>{t('저장된 재고를 열지 못했어요.')}</Text>
            <Text style={s.text}>
              {t('기존 데이터는 덮어쓰지 않았어요. 다시 시도하거나 새 재고로 시작할 수 있어요.')}
            </Text>
          </View>
          <Button onPress={() => void restore()}>{t('다시 시도')}</Button>
          <Button
            outline
            busy={busy}
            onPress={() =>
              void persist(
                [],
                () => {
                  setReady(true);
                  setLoadError(false);
                },
                true,
              )
            }
          >
            {t('기존 재고를 지우고 새로 시작')}
          </Button>
          {errorNode}
        </>
      ) : (
        <ActivityIndicator color={colors.accent} accessibilityLabel={t('재고 불러오는 중')} />
      )}
    </Screen>
  );
}
