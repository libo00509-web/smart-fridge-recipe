import { RecipeImage } from '../ui/RecipeImage';
import { useI18n } from '../i18n/context';
import { View } from 'react-native';
import { Text } from '../ui/Typography';
import { applyUsage, usageError } from '../domain/inventoryWorkflow';
import { Button, Screen } from '../ui/components';
import { UsageForm } from '../ui/UsageForm';
import { colors, styles as s } from '../ui/theme';
import type { FridgeController } from '../state/useFridge';
export function CookingScreen({ app }: { app: FridgeController }) {
  const { t, itemName: displayName, dateText: dateLabel, unitName: unitLabel } = useI18n();

  const {
    inventory,
    busy,
    error,
    setError,
    setMessage,
    preferences,
    selected,
    setSelected,
    deductions,
    setDeductions,
    navigate,
    back,
    persist,
    currentMatch,
  } = app;
  if (!selected) return null;
  const match = currentMatch(selected.recipe);
  const invalid = usageError(inventory, deductions);
  return (
    <Screen
      title={t('사용한 식재료 확인')}
      subtitle={t('실제로 사용한 식재료의 양을\n확인하고 수정해 주세요.')}
      onBack={back}
      footer={
        <>
          {error && (
            <Text accessibilityRole="alert" style={s.error}>
              {t(error)}
            </Text>
          )}
          <Button
            busy={busy}
            disabled={!!invalid}
            onPress={() => {
              try {
                const next = applyUsage(inventory, deductions);
                void persist(next, () => {
                  setDeductions([]);
                  setSelected(null);
                  navigate('inventory');
                  setMessage('재고가 업데이트되었어요.');
                });
              } catch (e) {
                setError((e as Error).message);
              }
            }}
          >
            {t('재고 업데이트')}
          </Button>
        </>
      }
    >
      <View style={[s.band, s.row]}>
        <RecipeImage recipe={match.recipe} />
        <View style={[s.stack, s.flex]}>
          <Text style={[s.label, { color: colors.title }]}>{t('조리한 메뉴')}</Text>
          <Text style={s.large}>{t(match.recipe.name)}</Text>
          <Text style={s.muted}>
            {match.recipe.minutes}
            {t('분 · ')}
            {preferences.servings}
            {t('인분')}
          </Text>
        </View>
      </View>
      {!deductions.length && (
        <Text style={s.muted}>
          {t('차감할 보유 재고가 없어요. 새로 구매한 재료는 별도로 등록해 주세요.')}
        </Text>
      )}
      {deductions.map((edit) => {
        const item = inventory.find((i) => i.id === edit.id);
        if (!item)
          return (
            <Text key={edit.id} style={s.error}>
              {t('재고가 변경됐어요. 뒤로 가서 다시 확인해 주세요.')}
            </Text>
          );
        return (
          <View key={edit.id} style={s.card}>
            <View style={s.between}>
              <Text style={[s.section, s.flex]}>{displayName(item)}</Text>
              <Text style={[s.muted, { flexShrink: 1 }]}>{dateLabel(item.expiresOn)}</Text>
            </View>
            <UsageForm
              item={item}
              edit={edit}
              label={t('{0} 실제 사용량 ({1})', [
                displayName(item),
                unitLabel(item.quantity.unitId),
              ])}
              onChange={(next) =>
                setDeductions(deductions.map((d) => (d.id === edit.id ? next : d)))
              }
            />
          </View>
        );
      })}
      {invalid && <Text style={s.error}>{t(invalid)}</Text>}
      <View style={s.notice}>
        <Text style={s.muted}>
          {t(
            '확인된 같은 단위만 사용량을 제안해요. 대략적인 양은 직접 입력하며 남은 양도 약으로 유지해요. 모르는 양은 자동 차감하지 않고 모두 사용은 직접 선택해요. 기본 재료는 차감하지 않아요.',
          )}
        </Text>
      </View>
    </Screen>
  );
}
