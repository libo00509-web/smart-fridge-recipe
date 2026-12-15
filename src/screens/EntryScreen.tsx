import { fromDraft, reviewRisk, confirmDrafts } from '../i18n/input';
import { useI18n } from '../i18n/context';
import { useState } from 'react';
import { Switch, View } from 'react-native';
import { Text } from '../ui/Typography';
import { blankDraft, draftError } from '../domain/inventoryWorkflow';
import { Button, Screen } from '../ui/components';
import { IngredientForm } from '../ui/IngredientForm';
import { colors, switchTrack, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function EntryScreen({ app }: { app: FridgeController }) {
  const { t } = useI18n();

  const {
    inventory,
    busy,
    error,
    setError,
    setMessage,
    drafts,
    setDrafts,
    navigate,
    back,
    persist,
  } = app;
  const [acknowledgedSnapshot, setAcknowledgedSnapshot] = useState('');
  const snapshot = JSON.stringify(drafts);
  const acknowledgeRisks = acknowledgedSnapshot === snapshot;
  const hasRisk = drafts.some((d) => reviewRisk(d, drafts, inventory));
  const ready =
    drafts.length > 0 &&
    drafts.every((d) => !draftError(d) && (!reviewRisk(d, drafts, inventory) || d.riskReviewed));
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  const isSample = drafts.some((d) => d.origin === 'sample');
  const isAI = drafts.some((d) => d.origin === 'ai');
  return (
    <Screen
      title={isSample || isAI ? t('식재료 정보 확인') : t('식재료 직접 입력')}
      subtitle={
        isSample
          ? undefined
          : isAI
            ? t('실제 AI 인식 결과예요. 제안을 검토하고 수정한 뒤 한 번에 확인할 수 있어요.')
            : t('등록할 식재료의 정보를 입력해 주세요.')
      }
      onBack={back}
      footer={
        <>
          {errorNode}
          <Button
            busy={busy}
            disabled={!ready}
            onPress={() => {
              try {
                if (!ready) throw new Error('식재료와 중복 가능성을 먼저 확인해 주세요.');
                const added = drafts.map(fromDraft);
                void persist([...inventory, ...added], () => {
                  setDrafts([]);
                  navigate('inventory');
                  setMessage('식재료를 재고에 추가했어요.');
                });
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            {t('재고에 추가')}
          </Button>
        </>
      }
    >
      {isSample && (
        <View style={[s.notice, { backgroundColor: colors.card }]}>
          <Text style={[s.label, { color: colors.orange }]}>
            {t('실제 사진 인식 결과가 아닌 체험용 식재료예요.')}
          </Text>
        </View>
      )}
      {isAI && (
        <Text style={s.muted}>
          {t(
            'AI 개수는 확인 전 제안이며 기본적으로 약으로 저장돼요. 가려지거나 여러 사진에 반복된 재료는 양을 모름으로 표시해요. 무게·부피·유통기한·신선도는 추정하지 않아요. 직접 수정해 주세요.',
          )}
        </Text>
      )}
      {(isAI || isSample) && (
        <View style={s.stack}>
          <Text style={s.text}>
            {t(
              '전체 확인은 표시된 이름·양·단위를 검토했다는 뜻이에요. 약/모름 상태는 유지되며 아직 재고에 저장하지 않아요.',
            )}
          </Text>
          {hasRisk && (
            <>
              <Text style={s.error}>
                {t(
                  '불확실하거나 겹침·중복 가능성이 있어요. 같은 식재료는 합산하지 않아요. 기존 재고와 같은 물건이면 삭제하고, 별도 재고이면 직접 확인해 주세요.',
                )}
              </Text>
              <View style={s.between}>
                <Text style={[s.label, s.flex]}>
                  {t('주의 항목과 중복 가능성을 직접 확인했어요')}
                </Text>
                <Switch
                  trackColor={switchTrack}
                  thumbColor={colors.page}
                  accessibilityLabel={t('주의 항목 일괄 확인')}
                  value={acknowledgeRisks}
                  onValueChange={(v) => setAcknowledgedSnapshot(v ? snapshot : '')}
                />
              </View>
            </>
          )}
          <Button
            outline
            disabled={
              !drafts.length ||
              drafts.some((d) => !!draftError({ ...d, needsReview: false })) ||
              (hasRisk && !acknowledgeRisks)
            }
            onPress={() => {
              try {
                setDrafts(confirmDrafts(drafts, inventory, acknowledgeRisks));
                setError('');
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            {t('전체 확인 완료')}
          </Button>
        </View>
      )}
      {drafts.map((draft) => (
        <IngredientForm
          key={draft.id}
          draft={draft}
          risk={reviewRisk(draft, drafts, inventory)}
          onChange={(next) => {
            const unchanged = ['name', 'quantity', 'unit', 'quantityStatus', 'expiresOn'].every(
              (key) => next[key as keyof typeof next] === draft[key as keyof typeof draft],
            );
            const confirming =
              unchanged && next.riskReviewed === true && next.needsReview === false;
            setDrafts(
              drafts.map((d) =>
                d.id === draft.id
                  ? {
                      ...next,
                      needsReview: confirming
                        ? false
                        : next.origin === 'ai'
                          ? true
                          : next.needsReview,
                      riskReviewed: confirming ? true : false,
                    }
                  : confirming
                    ? d
                    : { ...d, riskReviewed: false },
              ),
            );
          }}
          onRemove={() => setDrafts(drafts.filter((d) => d.id !== draft.id))}
        />
      ))}
      <Button outline icon="plus" onPress={() => setDrafts([...drafts, blankDraft()])}>
        {t('식재료 직접 추가')}
      </Button>
    </Screen>
  );
}
