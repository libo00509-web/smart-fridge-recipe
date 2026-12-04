import { Text, View } from 'react-native';
import { Image } from 'expo-image';
import { Button, IconButton, Screen } from '../ui/components';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function PhotoScreen({ app }: { app: FridgeController }) {
  const { error, photos, setPhotos, photoFailure, setPhotoFailure, back, manual, pickPhoto } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {error}
    </Text>
  ) : null;

  return (
    <Screen
      title="사진 확인"
      subtitle="선택한 사진을 확인해 주세요."
      onBack={back}
      footer={
        <>
          <Button
            onPress={() => {
              setPhotoFailure(true);
              setPhotos([]);
            }}
            disabled={!photos.length}
          >
            AI 식재료 인식 시작
          </Button>
          <Button outline onPress={manual}>
            식재료 직접 입력
          </Button>
        </>
      }
    >
      <View style={s.between}>
        <Text style={s.section}>선택한 사진</Text>
        <Text style={s.muted}>{photos.length}장 / 최대 4장</Text>
      </View>
      <View style={s.wrap}>
        {photos.map((photo, index) => (
          <View
            key={`${photo.uri}-${index}`}
            style={{
              width: '47%',
              height: 176,
              borderRadius: 12,
              overflow: 'hidden',
              backgroundColor: colors.gray,
            }}
          >
            <Image
              source={{ uri: photo.uri }}
              style={{ width: '100%', height: '100%' }}
              contentFit="cover"
              accessibilityLabel={`선택한 식재료 사진 ${index + 1}`}
            />
            <View style={{ position: 'absolute', right: 4, top: 4 }}>
              <IconButton
                name="close"
                label={`사진 ${index + 1} 삭제`}
                onPress={() => setPhotos(photos.filter((_, i) => i !== index))}
              />
            </View>
          </View>
        ))}
      </View>
      {photos.length < 4 && (
        <Button outline onPress={() => void pickPhoto(false)}>
          사진 추가
        </Button>
      )}
      <View style={s.mintPanel}>
        <Text style={s.muted}>
          식재료가 사진에 잘 보이는지 확인해 주세요. 현재 사진은 기기 안에서만 표시돼요.
        </Text>
      </View>
      {photoFailure && (
        <View style={[s.notice, s.warning]}>
          <Text style={s.label}>AI 서비스 연결이 필요해요.</Text>
          <Text style={s.text}>
            사진을 전송하거나 인식하지 않았어요. 사진 미리보기를 비웠어요. 직접 입력으로 계속할 수
            있어요.
          </Text>
        </View>
      )}
      {errorNode}
    </Screen>
  );
}
