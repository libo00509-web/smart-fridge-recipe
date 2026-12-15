import type { CloudInventory } from '../storage/cloudInventory';
import { useEffect, useRef, useState } from 'react';
import { BackHandler, Platform } from 'react-native';
import {
  blankDraft,
  type InventoryDraft as Draft,
  type UsageDraft,
} from '../domain/inventoryWorkflow';
import type { InventoryItemV2 as Ingredient } from '../domain/inventoryV2';
import {
  matchRecipeV2,
  type MatchV2 as Match,
  type RuntimePreferences as Preferences,
} from '../domain/recipesV2';
import { defaultPreferences } from '../domain/recipes';
import {
  loadInventoryV2 as loadInventory,
  resetInventory,
  saveInventoryV2 as saveInventory,
} from '../storage/inventoryStorage';
import * as ImagePicker from 'expo-image-picker';
import { exceedsPhotoLimits } from '../recognition/imageLimits';
import { proposalDrafts, requestRecognition, recognitionMessages } from '../recognition/client';
import { preparePhoto } from '../recognition/photos';
import type { Category } from '../domain/recipeLibrary';
export type Page =
  'library' | 'upload' | 'entry' | 'photos' | 'inventory' | 'recommend' | 'detail' | 'cook';
type Consumption = UsageDraft;
export function useFridge(cloud?: CloudInventory, chooseStorage?: () => void) {
  const [page, setPage] = useState<Page>('upload');
  const [category, setCategory] = useState<Category>('전체');
  const [detailOrigin, setDetailOrigin] = useState<'library' | 'recommend'>('recommend');
  const [inventory, setInventory] = useState<Ingredient[]>(cloud?.items ?? []);
  const [ready, setReady] = useState(!!cloud);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [consumption, setConsumption] = useState('');
  const [usageAction, setUsageAction] = useState<UsageDraft['action']>('subtract');
  const [consumptionMode, setConsumptionMode] = useState<'사용' | '폐기' | null>(null);
  const [photos, setPhotos] = useState<ImagePicker.ImagePickerAsset[]>([]);
  const previousPhotos = useRef<ImagePicker.ImagePickerAsset[]>([]);
  useEffect(() => {
    if (Platform.OS === 'web') {
      for (const photo of previousPhotos.current) {
        if (photo.uri.startsWith('blob:') && !photos.some((p) => p.uri === photo.uri))
          URL.revokeObjectURL(photo.uri);
      }
    }
    previousPhotos.current = photos;
  }, [photos]);
  useEffect(
    () => () => {
      if (Platform.OS === 'web')
        for (const photo of previousPhotos.current) {
          if (photo.uri.startsWith('blob:')) URL.revokeObjectURL(photo.uri);
        }
    },
    [],
  );
  const [photoFailure, setPhotoFailure] = useState(false);
  const [recognizing, setRecognizing] = useState(false);
  const recognitionRequest = useRef<AbortController | null>(null);
  function cancelRecognition() {
    recognitionRequest.current?.abort();
    recognitionRequest.current = null;
    setRecognizing(false);
  }
  useEffect(() => () => recognitionRequest.current?.abort(), []);
  async function recognizePhotos() {
    if (recognitionRequest.current || !photos.length) return;
    const controller = new AbortController();
    recognitionRequest.current = controller;
    setRecognizing(true);
    setError('');
    setPhotoFailure(false);
    const timeout = setTimeout(() => controller.abort(), 45_000);
    try {
      const images = [];
      for (const photo of photos) {
        if (controller.signal.aborted) throw new Error('인식 시간이 초과됐어요.');
        images.push(
          await preparePhoto(
            photo,
            controller.signal,
            cloud?.recognitionToken ? Math.floor(2_800_000 / photos.length) : undefined,
          ),
        );
      }
      if (controller.signal.aborted) throw new Error('인식 시간이 초과됐어요.');
      const proposals = await requestRecognition(
        images,
        controller.signal,
        cloud?.recognitionToken,
      );
      if (recognitionRequest.current !== controller) return;
      if (!proposals.length)
        throw new Error(
          '사진에서 식재료를 찾지 못했어요. 다른 사진을 선택하거나 직접 입력해 주세요.',
        );
      setDrafts(proposalDrafts(proposals));
      navigate('entry');
    } catch (e) {
      if (recognitionRequest.current === controller) {
        setPhotoFailure(true);
        setError(
          controller.signal.aborted
            ? '인식 시간이 초과됐어요. 다시 선택하거나 직접 입력해 주세요.'
            : e instanceof Error
              ? e.message
              : '인식하지 못했어요. 직접 입력해 주세요.',
        );
      }
    } finally {
      clearTimeout(timeout);
      if (recognitionRequest.current === controller) {
        recognitionRequest.current = null;
        setRecognizing(false);
        setPhotos([]);
      }
    }
  }
  const [privacy, setPrivacy] = useState(false);
  const [showDiet, setShowDiet] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>(defaultPreferences);
  const [results, setResults] = useState<Match[] | null>(null);
  const [selected, setSelected] = useState<Match | null>(null);
  const [deductions, setDeductions] = useState<Consumption[]>([]);
  const saveLock = useRef(false);
  const [verifiedKeys, setVerifiedKeys] = useState<string[]>([]);
  function verificationContext(recipeId: string) {
    return JSON.stringify([
      recipeId,
      preferences.servings,
      preferences.quantityMode ?? 'metric',
      inventory,
    ]);
  }
  function getVerified(recipeId: string): ReadonlySet<string> {
    const prefix = verificationContext(recipeId) + '|';
    return new Set(
      verifiedKeys.filter((k) => k.startsWith(prefix)).map((k) => k.slice(prefix.length)),
    );
  }
  function verifyIngredient(recipeId: string, ingredientId: string, checked: boolean) {
    const key = verificationContext(recipeId) + '|' + ingredientId;
    setVerifiedKeys((previous) =>
      checked ? [...new Set([...previous, key])] : previous.filter((k) => k !== key),
    );
  }
  function currentMatch(recipe: Match['recipe']) {
    return matchRecipeV2(
      recipe,
      inventory,
      preferences.servings,
      preferences.quantityMode ?? 'metric',
      getVerified(recipe.id),
    );
  }

  async function restore() {
    if (cloud) return;
    setLoadError(false);
    setReady(false);
    try {
      setInventory(await loadInventory());
      setReady(true);
    } catch {
      setLoadError(true);
    }
  }
  useEffect(() => {
    if (cloud) return;
    let active = true;
    void loadInventory()
      .then((items) => {
        if (active) {
          setInventory(items);
          setReady(true);
        }
      })
      .catch(() => {
        if (active) setLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [cloud]);

  function navigate(next: Page) {
    if (next === 'detail' && (page === 'library' || page === 'recommend')) setDetailOrigin(page);
    if (next === 'library' && page === 'upload') setCategory('전체');
    setError('');
    setMessage('');
    setPage(next);
  }
  function back() {
    cancelRecognition();
    if (page === 'cook') navigate('detail');
    else if (page === 'detail') navigate(detailOrigin);
    else if (page === 'entry' || page === 'photos') {
      setDrafts([]);
      setPhotos([]);
      setPhotoFailure(false);
      navigate('upload');
    } else if (page === 'recommend' || (page === 'upload' && inventory.length))
      navigate('inventory');
    else navigate('upload');
  }
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'upload' && !inventory.length) return false;
      back();
      return true;
    });
    return () => subscription.remove();
  });

  async function persist(next: Ingredient[], after?: () => void, reset = false) {
    if (saveLock.current) return;
    saveLock.current = true;
    setBusy(true);
    setError('');
    try {
      if (cloud) await cloud.save(next, inventory);
      else if (reset) await resetInventory();
      else await saveInventory(next, inventory);
      setInventory(next);
      setVerifiedKeys([]);
      setResults(null);
      after?.();
    } catch (e) {
      setError(
        cloud
          ? e instanceof Error && e.name === 'InventoryConflict'
            ? '다른 창에서 재고가 변경됐어요. 저장하지 않았어요. 새로고침 후 재고를 다시 확인해 주세요.'
            : '클라우드 저장을 확인하지 못했어요. 중복 차감을 피하려면 새로고침 후 재고를 확인해 주세요.'
          : e instanceof Error && e.message.startsWith('재고가 변경')
            ? e.message
            : '재고를 저장하지 못했어요. 저장 공간을 확인하고 다시 시도해 주세요.',
      );
    } finally {
      saveLock.current = false;
      setBusy(false);
    }
  }
  function manual() {
    cancelRecognition();
    setPhotos([]);
    setDrafts([blankDraft()]);
    setPhotoFailure(false);
    navigate('entry');
  }
  async function pickPhoto(camera: boolean) {
    setError('');
    try {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError('카메라 권한이 필요해요. 앨범 선택이나 직접 입력도 사용할 수 있어요.');
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        quality: 0.65,
        allowsMultipleSelection: !camera,
        selectionLimit: 4,
        base64: false,
        exif: false,
      };
      const result = camera
        ? await ImagePicker.launchCameraAsync(options)
        : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      const remaining = Math.max(0, 4 - photos.length);
      const picked = result.assets.slice(0, remaining);
      if (Platform.OS === 'web') {
        const oversized = picked.some(exceedsPhotoLimits);
        for (const asset of oversized ? result.assets : result.assets.slice(remaining)) {
          if (asset.uri.startsWith('blob:')) URL.revokeObjectURL(asset.uri);
        }
        if (oversized) {
          setError(recognitionMessages.IMAGE_TOO_LARGE!);
          return;
        }
      }
      setPhotos((current) => [...current, ...picked].slice(0, 4));
      setPhotoFailure(false);
      navigate('photos');
    } catch {
      setError('사진을 열지 못했어요. 다시 시도하거나 식재료를 직접 입력해 주세요.');
    }
  }

  return {
    cloudMode: !!cloud,
    recognitionRestricted: !!cloud?.recognitionRestricted,
    cloudAI: !!cloud?.recognitionToken,
    chooseStorage,
    page,
    setPage,
    inventory,
    setInventory,
    ready,
    setReady,
    loadError,
    setLoadError,
    busy,
    setBusy,
    error,
    setError,
    message,
    setMessage,
    drafts,
    setDrafts,
    editing,
    setEditing,
    usageAction,
    setUsageAction,
    getVerified,
    verifyIngredient,
    currentMatch,
    consumption,
    setConsumption,
    consumptionMode,
    setConsumptionMode,
    photos,
    setPhotos,
    recognizing,
    recognizePhotos,
    photoFailure,
    setPhotoFailure,
    privacy,
    setPrivacy,
    category,
    setCategory,
    detailOrigin,
    showDiet,
    setShowDiet,
    preferences,
    setPreferences,
    results,
    setResults,
    selected,
    setSelected,
    deductions,
    setDeductions,
    restore,
    navigate,
    back,
    persist,
    manual,
    pickPhoto,
  };
}
export type FridgeController = ReturnType<typeof useFridge>;
