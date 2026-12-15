import { fromDraft, entryName } from '../i18n/input';
import { useI18n } from '../i18n/context';
import { PrivacyText } from '../recognition/PrivacyText';
import { View } from 'react-native';
import { Text } from '../ui/Typography';
import { applyUsage, draftError, usageDraft, usageError } from '../domain/inventoryWorkflow';
import { UsageForm } from '../ui/UsageForm';
import { Button, Link, Sheet } from '../ui/components';
import { DietSettings } from '../ui/DietSettings';
import { IngredientForm } from '../ui/IngredientForm';
import { styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function AppModals({ app }: { app: FridgeController }) {
  const { t, locale } = useI18n();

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
    usageAction,
    setUsageAction,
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
  const stored = inventory.find((i) => i.id === editing?.id);
  const usage =
    stored && editing?.original
      ? { ...usageDraft(editing.original), quantity: consumption, action: usageAction }
      : null;
  const errorNode = error ? (
    <Text accessibilityRole="alert" style={s.error}>
      {t(error)}
    </Text>
  ) : null;
  return (
    <>
      {privacy && (
        <Sheet
          title={t('사진 처리 및 보관 안내')}
          onClose={() => setPrivacy(false)}
          footer={<Button onPress={() => setPrivacy(false)}>{t('확인')}</Button>}
        >
          <PrivacyText cloud={app.cloudAI} />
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
          title={t('식재료 수정')}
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
                  {t('취소')}
                </Button>
              </View>
              <View style={s.flex}>
                <Button
                  busy={busy}
                  disabled={
                    consumptionMode
                      ? !usage || !!usageError(inventory, [usage])
                      : !!draftError(editing)
                  }
                  onPress={() => {
                    try {
                      const next = consumptionMode
                        ? applyUsage(inventory, usage ? [usage] : [])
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
                  {t('저장')}
                </Button>
              </View>
            </View>
          }
        >
          {consumptionMode ? (
            <>
              <Text style={s.section}>
                {entryName(editing, locale)} · {t(consumptionMode)}
                {t(' 처리')}
              </Text>
              {stored && usage && (
                <UsageForm
                  mode={consumptionMode}
                  item={stored}
                  edit={usage}
                  label={t('{0}한 수량', [t(consumptionMode)])}
                  onChange={(next) => {
                    setConsumption(next.quantity);
                    setUsageAction(next.action);
                  }}
                />
              )}
              <Text style={s.muted}>{t('저장을 누르면 확인한 사용·폐기만 반영해요.')}</Text>
              <Link onPress={() => setConsumptionMode(null)}>
                {t('식재료 정보 수정으로 돌아가기')}
              </Link>
            </>
          ) : (
            <>
              <IngredientForm draft={editing} onChange={setEditing} />
              <Text style={s.section}>{t('재고 관리')}</Text>
              <View style={s.row}>
                <View style={s.flex}>
                  <Button
                    outline
                    onPress={() => {
                      setConsumptionMode('사용');
                      setConsumption('');
                      setUsageAction(stored?.quantity.status === 'unknown' ? 'keep' : 'subtract');
                    }}
                  >
                    {t('사용 처리')}
                  </Button>
                </View>
                <View style={s.flex}>
                  <Button
                    outline
                    onPress={() => {
                      setConsumptionMode('폐기');
                      setConsumption('');
                      setUsageAction(stored?.quantity.status === 'unknown' ? 'keep' : 'subtract');
                    }}
                  >
                    {t('폐기 처리')}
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
