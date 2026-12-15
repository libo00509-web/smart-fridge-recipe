import { useI18n } from '../i18n/context';
import { Linking } from 'react-native';
import { Text } from '../ui/Typography';
import { Link } from '../ui/components';
import { styles as s } from '../ui/theme';
export function PrivacyText({ cloud = false }: { cloud?: boolean }) {
  const { t } = useI18n();

  return (
    <>
      <Text style={s.text}>
        {cloud
          ? t(
              '승인된 만 18세 이상 수업 시연자만 이용할 수 있어요. 동의하면 선택한 사진을 Vercel을 거쳐 Google Gemini로 보내 식재료와 수량을 제안해요. 개인정보가 담긴 사진은 보내지 마세요.',
            )
          : t(
              '동의하면 선택한 사진을 이 Mac의 로컬 서버를 거쳐 Google Gemini로 전송해 식재료 이름을 인식하고 보이는 개수와 단위를 제안해요. 얼굴·주소·신분증 등 개인정보가 없는 식재료 사진만 선택해 주세요.',
            )}
      </Text>
      <Text style={s.text}>
        {t(
          'Google 무료 서비스는 사진·입력·결과를 제품 개선에 사용할 수 있고 사람이 검토할 수 있어요. 오용 방지용 입력·문맥·결과는 55일 보관될 수 있어요. 이 기간이 모든 데이터의 삭제를 뜻하지는 않으며, 앱은 Google의 즉시 삭제를 보장하지 않아요.',
        )}
      </Text>
      <Text style={s.text}>
        {cloud
          ? t(
              '사진은 전송 전 다시 인코딩하며 앱은 사진을 저장하지 않아요. Supabase에서 익명 계정과 권한을 확인하고 요청 제한을 위해 사용자 ID와 요청 시각을 기록해요.',
            )
          : t(
              '전송 전 사진을 다시 인코딩해 위치 등 불필요한 메타데이터를 제거해요. 앱과 로컬 서버는 사진을 재고 저장소나 파일로 저장하지 않아요. 처리 완료·실패·취소 시 앱의 미리보기를 비워요. 기기의 원본이나 운영체제 임시 파일은 남을 수 있어요.',
            )}
      </Text>
      <Text style={s.text}>
        {t(
          'AI 개수는 틀릴 수 있어요. 겹침·중복 가능성을 확인해 주세요. 정확한 무게·부피·유통기한·신선도는 추정하지 않아요. 결과를 직접 수정하고 확인한 뒤 저장해 주세요. 동의하지 않아도 직접 입력과 샘플 체험을 사용할 수 있어요.',
        )}
      </Text>
      <Link onPress={() => void Linking.openURL('https://ai.google.dev/gemini-api/terms')}>
        {t('Google 데이터 이용 약관')}
      </Link>
      <Link
        onPress={() => void Linking.openURL('https://ai.google.dev/gemini-api/docs/usage-policies')}
      >
        {t('Google 오용 방지 보관 안내')}
      </Link>
    </>
  );
}
