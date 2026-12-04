import { Text, View } from 'react-native';
import { applyDeductions, draftError, fromDraft } from '../domain/inventory';
import { Button, Field, Link, Sheet } from '../ui/components';
import { DietSettings } from '../ui/DietSettings';
import { IngredientForm } from '../ui/IngredientForm';
import { styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function AppModals({ app }: { app: FridgeController }) {
  const {
    inventory,
    busy,
    error,
    setError,
    setMessage,
    editing,
    setEditing,
    consumption,
    setConsumption,
    consumptionMode,
    setConsumptionMode,
    privacy,
    setPrivacy,
    showDiet,
    setShowDiet,
    preferences,
    setPreferences,
    setResults,
    persist,
  } = app;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {error}
    </Text>
  ) : null;

  return (
    <>
      {privacy && (
        <Sheet
          title="사진 처리 및 보관 안내"
          onClose={() => setPrivacy(false)}
          footer={<Button onPress={() => setPrivacy(false)}>확인</Button>}
        >
          <Text style={s.text}>
            현재 AI 서비스가 연결되지 않아 사진을 외부로 전송하지 않아요. 선택한 사진의 미리보기는
            처리 화면을 나가거나 취소하면 비워져요. 사진 원본은 기기에 남아 있을 수 있어요.
          </Text>
          <Text style={s.text}>
            이 앱은 사진을 재고 저장소에 저장하지 않아요. AI를 연결할 때는 서비스 이름과 실제
            전송·보관 정책을 먼저 안내할 예정이에요.
          </Text>
        </Sheet>
      )}
      {showDiet && (
        <DietSettings
          preferences={preferences}
          onClose={() => setShowDiet(false)}
          onSave={(next) => {
            setPreferences(next);
            setResults(null);
            setShowDiet(false);
          }}
        />
      )}
      {editing && (
        <Sheet
          title="식재료 수정"
          onClose={() => {
            setEditing(null);
            setError('');
          }}
          footer={
            <View style={s.row}>
              <View style={s.flex}>
                <Button
                  outline
                  disabled={busy}
                  onPress={() => {
                    setEditing(null);
                    setError('');
                  }}
                >
                  취소
                </Button>
              </View>
              <View style={s.flex}>
                <Button
                  busy={busy}
                  disabled={
                    consumptionMode
                      ? !consumption.trim() ||
                        !Number.isFinite(Number(consumption)) ||
                        Number(consumption) <= 0 ||
                        Number(consumption) >
                          (inventory.find((i) => i.id === editing.id)?.quantity ?? 0)
                      : !!draftError(editing)
                  }
                  onPress={() => {
                    try {
                      const next = consumptionMode
                        ? applyDeductions(inventory, [
                            { id: editing.id, quantity: Number(consumption) },
                          ])
                        : inventory.map((i) => (i.id === editing.id ? fromDraft(editing) : i));
                      void persist(next, () => {
                        setEditing(null);
                        setMessage(
                          consumptionMode
                            ? `${consumptionMode}한 수량을 재고에 반영했어요.`
                            : '식재료를 수정했어요.',
                        );
                      });
                    } catch (e) {
                      setError((e as Error).message);
                    }
                  }}
                >
                  저장
                </Button>
              </View>
            </View>
          }
        >
          {consumptionMode ? (
            <>
              <Text style={s.section}>
                {editing.name} · {consumptionMode} 처리
              </Text>
              <Text style={s.text}>
                현재 재고: {inventory.find((i) => i.id === editing.id)?.quantity} {editing.unit}
              </Text>
              <Field
                label={`${consumptionMode}한 수량`}
                value={consumption}
                onChangeText={setConsumption}
                keyboardType="decimal-pad"
              />
              <Text style={s.muted}>저장을 누르면 확인한 수량만 차감돼요.</Text>
              <Link onPress={() => setConsumptionMode(null)}>식재료 정보 수정으로 돌아가기</Link>
            </>
          ) : (
            <>
              <IngredientForm draft={editing} onChange={setEditing} />
              <Text style={s.section}>재고 관리</Text>
              <View style={s.row}>
                <View style={s.flex}>
                  <Button
                    outline
                    onPress={() => {
                      setConsumptionMode('사용');
                      setConsumption('');
                    }}
                  >
                    사용 처리
                  </Button>
                </View>
                <View style={s.flex}>
                  <Button
                    outline
                    onPress={() => {
                      setConsumptionMode('폐기');
                      setConsumption('');
                    }}
                  >
                    폐기 처리
                  </Button>
                </View>
              </View>
            </>
          )}
          {errorNode}
        </Sheet>
      )}
    </>
  );
}
