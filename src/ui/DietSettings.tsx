import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { allergyOptions, type Diet } from '../domain/recipes';
import type { RuntimePreferences as Preferences } from '../domain/recipesV2';
import { Button, Chips, Field, Sheet } from './components';
import { styles as s } from './theme';

export function DietSettings({
  preferences,
  onSave,
  onClose,
}: {
  preferences: Preferences;
  onSave: (value: Preferences) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(preferences);
  const [other, setOther] = useState(
    preferences.allergies
      .filter((item) => !allergyOptions.some((option) => option === item))
      .join(', '),
  );
  const [avoid, setAvoid] = useState(preferences.avoid.join(', '));
  const split = (text: string) =>
    text
      .split(/[,，\n]/)
      .map((item) => item.trim())
      .filter(Boolean);
  return (
    <Sheet
      title="알레르기 및 식단 설정"
      onClose={onClose}
      footer={
        <View style={s.row}>
          <View style={s.flex}>
            <Button outline onPress={onClose}>
              취소
            </Button>
          </View>
          <View style={s.flex}>
            <Button
              onPress={() =>
                onSave({
                  ...value,
                  allergies: [
                    ...value.allergies.filter((item) =>
                      allergyOptions.some((option) => option === item),
                    ),
                    ...split(other),
                  ],
                  avoid: split(avoid),
                })
              }
            >
              저장
            </Button>
          </View>
        </View>
      }
    >
      <Text style={s.section}>알레르기</Text>
      <View style={s.wrap}>
        {allergyOptions.map((allergy) => (
          <Pressable
            key={allergy}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: value.allergies.includes(allergy) }}
            accessibilityLabel={allergy}
            style={[s.chip, { minWidth: 86 }, value.allergies.includes(allergy) && s.selectedChip]}
            onPress={() =>
              setValue({
                ...value,
                allergies: value.allergies.includes(allergy)
                  ? value.allergies.filter((a) => a !== allergy)
                  : [...value.allergies, allergy],
              })
            }
          >
            <Text style={s.text}>{allergy}</Text>
          </Pressable>
        ))}
      </View>
      <Field
        label="기타 알레르기 식재료"
        placeholder="쉼표로 구분해 주세요"
        value={other}
        onChangeText={setOther}
      />
      <Field
        label="피하고 싶은 식재료"
        placeholder="예: 버섯, 양파"
        value={avoid}
        onChangeText={setAvoid}
      />
      <Chips<Diet>
        label="식단 유형"
        values={['일반식', '채식', '비건']}
        value={value.diet}
        onChange={(diet) => setValue({ ...value, diet })}
      />
      <View style={s.notice}>
        <Text style={s.text}>
          설정한 알레르기 및 제외 식재료가 포함된 레시피는 추천에서 제외해요. 사용 제품의 원재료
          표시도 직접 확인해 주세요.
        </Text>
      </View>
    </Sheet>
  );
}
