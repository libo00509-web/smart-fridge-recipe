import { LanguageProvider } from './i18n/context';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { styles as s } from './ui/theme';
import { useFridge } from './state/useFridge';
import { LoadingScreen } from './screens/LoadingScreen';
import { UploadScreen } from './screens/UploadScreen';
import { PhotoScreen } from './screens/PhotoScreen';
import { EntryScreen } from './screens/EntryScreen';
import { InventoryScreen } from './screens/InventoryScreen';
import { RecommendScreen } from './screens/RecommendScreen';
import { RecipeLibraryScreen } from './screens/RecipeLibraryScreen';
import { DetailScreen } from './screens/DetailScreen';
import { CookingScreen } from './screens/CookingScreen';
import { AppModals } from './screens/AppModals';
import { StorageGate } from './storage/StorageGate';
import type { CloudInventory } from './storage/cloudInventory';
export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={s.outer}>
        <StatusBar style="dark" />
        <KeyboardAvoidingView
          style={s.shell}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <LanguageProvider>
            <StorageGate>
              {(cloud, choose) => (
                <FridgeApp key={cloud ? 'cloud' : 'local'} cloud={cloud} choose={choose} />
              )}
            </StorageGate>
          </LanguageProvider>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function FridgeApp({ cloud, choose }: { cloud?: CloudInventory; choose?: () => void }) {
  const app = useFridge(cloud, choose);
  if (!app.ready) return <LoadingScreen app={app} />;
  const screens = {
    upload: UploadScreen,
    photos: PhotoScreen,
    entry: EntryScreen,
    inventory: InventoryScreen,
    recommend: RecommendScreen,
    library: RecipeLibraryScreen,
    detail: DetailScreen,
    cook: CookingScreen,
  };
  const ActiveScreen = screens[app.page];
  return (
    <>
      <ActiveScreen app={app} />
      <AppModals app={app} />
    </>
  );
}
