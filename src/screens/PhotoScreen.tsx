import { localRecognitionAvailable } from '../recognition/client';
import { useI18n } from '../i18n/context';
import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../ui/Typography';
import { Image } from 'expo-image';
import { Button, IconButton, Screen, Sheet } from '../ui/components';
import { PrivacyText } from '../recognition/PrivacyText';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function PhotoScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();
  const canRecognize = localRecognitionAvailable() || app.cloudAI;

  const {
    error,
    photos,
    setPhotos,
    photoFailure,
    back,
    manual,
    pickPhoto,
    recognizing,
    recognizePhotos,
  } = app;
  const [consentOpen, setConsentOpen] = useState(false);
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  return (
    <Screen
      title={t('사진 확인')}
      subtitle={t('선택한 사진을 확인해 주세요.')}
      onBack={back}
      footer={
        <>
          {canRecognize && (
            <Button
              onPress={() => setConsentOpen(true)}
              busy={recognizing}
              disabled={!photos.length}
            >
              {t('AI 식재료 인식 시작')}
            </Button>
          )}
          <Button outline onPress={manual}>
            {t('식재료 직접 입력')}
          </Button>
        </>
      }
    >
      <View style={s.between}>
        <Text style={s.section}>{t('선택한 사진')}</Text>
        <Text style={s.badge}>
          {photos.length}
          {t('장 / 최대 4장')}
        </Text>
      </View>
      <View style={s.wrap}>
        {photos.map((photo, index) => (
          <View
            key={`${photo.uri}-${index}`}
            style={{
              width: photos.length === 1 ? '100%' : '48%',
              aspectRatio: photos.length === 1 ? 1.35 : 1,
              borderRadius: 15,
              overflow: 'hidden',
              backgroundColor: colors.card,
            }}
          >
            <Image
              source={{ uri: photo.uri }}
              style={{ width: '100%', height: '100%' }}
              contentFit="contain"
              accessibilityLabel={t('선택한 식재료 사진 {0}', [index + 1])}
            />
            <View style={{ position: 'absolute', right: 4, top: 4 }}>
              <IconButton
                name="close"
                label={t('사진 {0} 삭제', [index + 1])}
                onPress={() => {
                  if (!recognizing) setPhotos(photos.filter((_, i) => i !== index));
                }}
              />
            </View>
          </View>
        ))}
      </View>
      {photos.length < 4 && (
        <Button outline icon="plus" disabled={recognizing} onPress={() => void pickPhoto(false)}>
          {t('사진 추가')}
        </Button>
      )}
      <View style={s.band}>
        <Text style={s.muted}>
          {canRecognize
            ? t(
                '식재료가 사진에 잘 보이는지 확인해 주세요. 전송 안내를 읽고 동의한 뒤 Google AI 인식을 시작해요.',
              )
            : t('사진은 미리보기로만 사용하며 전송하지 않아요. 식재료를 직접 입력해 주세요.')}
        </Text>
      </View>
      {photoFailure && (
        <View style={[s.notice, s.warning]}>
          <Text style={s.label}>{t('사진 인식을 완료하지 못했어요.')}</Text>
          <Text style={s.text}>
            {t('사진 미리보기를 비웠어요. 다시 선택하거나 직접 입력으로 계속할 수 있어요.')}
          </Text>
        </View>
      )}
      {recognizing && (
        <Text accessibilityRole="alert" style={s.muted}>
          {t('Google AI가 식재료를 확인하고 있어요. 뒤로 가기나 직접 입력으로 취소할 수 있어요.')}
        </Text>
      )}
      {consentOpen && (
        <Sheet
          title={t('Google 사진 전송 동의')}
          onClose={() => setConsentOpen(false)}
          footer={
            <View style={s.stack}>
              <Button
                onPress={() => {
                  setConsentOpen(false);
                  void recognizePhotos();
                }}
              >
                {t('동의하고 Google로 전송')}
              </Button>
              <Button outline onPress={() => setConsentOpen(false)}>
                {t('전송 취소')}
              </Button>
            </View>
          }
        >
          <PrivacyText cloud={app.cloudAI} />
        </Sheet>
      )}
      {errorNode}
    </Screen>
  );
}
