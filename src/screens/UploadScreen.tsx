import { useI18n } from '../i18n/context';
import { Text, View } from 'react-native';
import { upgradeDraft } from '../domain/inventoryWorkflow';
import { demoInventory } from '../domain/inventory';
import { Button, Link, Screen } from '../ui/components';
import { styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function UploadScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();

  const { inventory, error, setDrafts, setPrivacy, navigate, back, manual, pickPhoto } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  return (
    <Screen
      title={t('식재료 사진 추가')}
      subtitle={t('냉장고 속 식재료를 촬영하거나\n사진을 선택해 주세요.')}
      onBack={inventory.length ? back : undefined}
    >
      <View style={[s.notice, { minHeight: 224, justifyContent: 'space-between' }]}>
        <Text style={s.label}>{t('사진 인식 안내')}</Text>
        <Text style={s.muted}>
          {t('사진에 보이는 식재료만 인식할 수 있어요.')}
          {`\n`}
          {t('인식 결과는 직접 확인해 주세요.')}
        </Text>
        <Text style={s.muted}>
          {t('AI 인식에 동의하면 사진을 Google Gemini로 전송해요.')}
          {`\n`}
          {t('선택만으로는 전송하지 않아요.')}
        </Text>
        <Text style={s.muted}>
          {t('현재 AI 인식은 이 Mac의 웹 브라우저에서 이용할 수 있어요.')}
        </Text>
        <Link onPress={() => setPrivacy(true)}>{t('사진 처리 및 보관 안내')}</Link>
      </View>
      <View style={{ gap: 12 }}>
        <Button icon="camera" onPress={() => void pickPhoto(true)}>
          {t('사진 촬영')}
        </Button>
        <Button outline icon="gallery" onPress={() => void pickPhoto(false)}>
          {t('앨범에서 선택')}
        </Button>
      </View>
      <View style={{ gap: 12, marginTop: 12 }}>
        <Button outline onPress={manual}>
          {t('식재료 직접 입력')}
        </Button>
        <Text style={[s.muted, { textAlign: 'center' }]}>
          {t('사진 없이도 식재료를 등록할 수 있어요.')}
        </Text>
      </View>
      {errorNode}
      <View style={{ marginTop: 'auto', gap: 8 }}>
        <Link
          onPress={() => {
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
          }}
        >
          {t('샘플 식재료로 체험하기')}
        </Link>
        <Link onPress={() => navigate('library')}>{t('전체 레시피 보기')}</Link>
        {inventory.length > 0 && (
          <Link onPress={() => navigate('inventory')}>{t('내 냉장고 보기')}</Link>
        )}
        <Text style={s.muted}>
          {t('재고는 현재 기기에만 저장돼요. 앱 또는 브라우저 데이터를 지우면 사라질 수 있어요.')}
        </Text>
      </View>
    </Screen>
  );
}
