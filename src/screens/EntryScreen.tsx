import { Text, View } from 'react-native';
import { blankDraft, draftError, fromDraft } from '../domain/inventory';
import { Button, Screen } from '../ui/components';
import { IngredientForm } from '../ui/IngredientForm';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function EntryScreen({ app }: { app: FridgeController }) {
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
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {error}
    </Text>
  ) : null;

  const isSample = drafts.some((d) => d.needsReview !== undefined);
  return (
    <Screen
      title={isSample ? '식재료 정보 확인' : '식재료 직접 입력'}
      subtitle={
        isSample
          ? '샘플 데이터예요. 이름과 수량을 확인해 주세요.'
          : '등록할 식재료의 정보를 입력해 주세요.'
      }
      onBack={back}
      footer={
        <>
          {errorNode}
          <Button
            busy={busy}
            disabled={!drafts.length || drafts.some((d) => !!draftError(d))}
            onPress={() => {
              try {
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
            재고에 추가
          </Button>
        </>
      }
    >
      {isSample && (
        <View style={[s.notice, s.warning]}>
          <Text style={[s.label, { color: colors.orange }]}>
            실제 사진 인식 결과가 아닌 체험용 식재료예요.
          </Text>
        </View>
      )}
      {drafts.map((draft) => (
        <IngredientForm
          key={draft.id}
          draft={draft}
          onChange={(next) => setDrafts(drafts.map((d) => (d.id === draft.id ? next : d)))}
          onRemove={() => setDrafts(drafts.filter((d) => d.id !== draft.id))}
        />
      ))}
      <Button outline icon="plus" onPress={() => setDrafts([...drafts, blankDraft()])}>
        식재료 직접 추가
      </Button>
    </Screen>
  );
}
