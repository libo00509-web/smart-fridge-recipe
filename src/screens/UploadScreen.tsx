import { localRecognitionAvailable } from '../recognition/client';
import { useI18n } from '../i18n/context';
import { recipes } from '../domain/recipes';
import { RecipeImage } from '../ui/RecipeImage';
import { View, Pressable, useWindowDimensions } from 'react-native';
import { Text } from '../ui/Typography';
import { upgradeDraft } from '../domain/inventoryWorkflow';
import { demoInventory } from '../domain/inventory';
import { Button, Link, Screen, Icon } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function UploadScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();
  const canRecognize = localRecognitionAvailable() || app.cloudAI;

  const { inventory, error, setDrafts, setPrivacy, navigate, back, manual, pickPhoto } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  const { width, height } = useWindowDimensions();
  const compact = width < 365 || height < 730;
  function openSample() {
    const sample = demoInventory();
    setDrafts(
      sample.map((item) =>
        upgradeDraft({
          ...item,
          quantity: String(item.quantity),
          expiresOn: item.expiresOn ?? '',
          needsReview: true,
          origin: 'sample',
        }),
      ),
    );
    navigate('entry');
  }
  return (
    <Screen title={t('식재료 사진 추가')} onBack={inventory.length ? back : undefined}>
      <View
        style={{
          backgroundColor: colors.card,
          flexDirection: 'row',
          alignItems: 'center',
          borderRadius: 16,
          overflow: 'hidden',
        }}
      >
        <View style={{ flex: 1, padding: compact ? 12 : 18, gap: 10 }}>
          <Text
            style={{
              fontSize: compact ? 21 : 25,
              fontWeight: '600',
              lineHeight: 32,
              color: colors.title,
              letterSpacing: -0.25,
            }}
          >
            {t('오늘 뭐 먹지?')}
          </Text>
          <Text style={s.text}>{t('냉장고 속 재료로 한 끼를 만들어 보세요.')}</Text>
        </View>
        <View
          style={{
            width: '46%',
            height: compact ? 138 : 180,
            borderTopLeftRadius: 78,
            borderBottomLeftRadius: 78,
            overflow: 'hidden',
            backgroundColor: colors.selected,
          }}
        >
          <RecipeImage recipe={recipes.find((r) => r.id === 'tomato-egg')!} variant="cover" />
        </View>
      </View>
      <View style={{ gap: 10 }}>
        <Button icon="camera" onPress={() => void pickPhoto(true)}>
          {t('사진 촬영')}
        </Button>
        <View style={[s.row, { gap: 8, alignItems: 'stretch' }]}>
          <View style={s.flex}>
            <Button outline icon="gallery" onPress={() => void pickPhoto(false)}>
              {t('앨범에서 선택')}
            </Button>
          </View>
          <View style={s.flex}>
            <Button outline onPress={manual}>
              {t('식재료 직접 입력')}
            </Button>
          </View>
        </View>
      </View>
      {errorNode}
      <View style={{ gap: 8 }}>
        {inventory.length > 0 && (
          <Button outline onPress={() => navigate('inventory')}>
            {t('내 냉장고 보기')}
          </Button>
        )}
        <View style={[s.row, { gap: 10, alignItems: 'stretch' }]}>
          {(
            [
              { id: 'egg-leek', title: t('샘플 식재료로 체험하기'), action: openSample },
              {
                id: 'cucumber-tofu',
                title: t('전체 레시피 보기'),
                action: () => navigate('library'),
              },
            ] as const
          ).map(({ id, title, action }) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityLabel={title}
              onPress={action}
              style={[s.flex, { gap: 6 }]}
            >
              <View style={{ height: compact ? 72 : 94, borderRadius: 12, overflow: 'hidden' }}>
                <RecipeImage recipe={recipes.find((r) => r.id === id)!} variant="cover" />
              </View>
              <View style={[s.between, { gap: 2 }]}>
                <Text style={[s.label, s.flex]}>{title}</Text>
                {!compact && <Icon name="right" />}
              </View>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={[s.stack, { borderTopWidth: 1, borderColor: colors.border, paddingTop: 12 }]}>
        <Text style={s.label}>{t('사진 인식 안내')}</Text>
        {canRecognize ? (
          <>
            <Text style={s.muted}>
              {t('사진 속 재료만 인식해요. 결과를 직접 확인해 주세요.')}{' '}
              {app.cloudAI
                ? t(
                    '승인된 성인 수업 시연용이에요. 동의 후 Vercel을 거쳐 Google Gemini로 전송해요.',
                  )
                : t('Mac 웹에서 동의 후에만 사진을 Google Gemini로 보내요.')}
            </Text>
            <Link onPress={() => setPrivacy(true)}>{t('사진 처리 및 보관 안내')}</Link>
          </>
        ) : (
          <Text style={s.muted}>
            {app.recognitionRestricted
              ? t(
                  '수업 시연 권한이 없거나 클라우드 인식이 꺼져 있어요. 직접 입력과 샘플을 사용할 수 있어요.',
                )
              : app.cloudMode
                ? t('익명 클라우드 모드예요. AI 인식은 꺼져 있어요.')
                : t(
                    '기기 저장 모드예요. AI 인식은 꺼져 있어요. 직접 입력하거나 샘플을 사용해 주세요.',
                  )}
          </Text>
        )}
        <Text style={s.muted}>
          {app.cloudMode
            ? t('이 브라우저의 익명 재고에 저장돼요. 브라우저 데이터를 지우면 접근할 수 없어요.')
            : t(
                '재고는 현재 기기에만 저장돼요. 앱 또는 브라우저 데이터를 지우면 사라질 수 있어요.',
              )}
        </Text>
        {app.chooseStorage && !app.busy && (
          <Link onPress={app.chooseStorage}>{t('재고 저장 방식')}</Link>
        )}
      </View>
    </Screen>
  );
}
