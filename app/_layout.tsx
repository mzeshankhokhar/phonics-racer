import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useSettingsStore } from '../src/store';
import { useCurriculumStore } from '../src/store';
import {
  setSpeechEnabled,
  setHapticFeedbackEnabled,
  setSoundEffectsEnabled,
  preloadSounds,
} from '../src/utils/audio';
import { AVAILABLE_LANGUAGES } from '../src/data';
import { registerDownloadedFiles } from '../src/utils/ttsDownload';
import { preloadBundledAudio } from '../src/utils/bundledAudio';

export default function RootLayout() {
  const hydrateSettings = useSettingsStore((s) => s.hydrate);
  const hydrateProgress = useCurriculumStore((s) => s.hydrate);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const hapticEnabled = useSettingsStore((s) => s.hapticEnabled);

  useEffect(() => {
    hydrateSettings();
    hydrateProgress();
    preloadSounds();
    preloadBundledAudio();
    // Re-register any previously downloaded voice packs into audio on every launch
    for (const pack of AVAILABLE_LANGUAGES) {
      registerDownloadedFiles(pack.code as any, pack);
    }
  }, []);

  useEffect(() => {
    setSpeechEnabled(soundEnabled);
    setHapticFeedbackEnabled(hapticEnabled);
    setSoundEffectsEnabled(soundEnabled);
  }, [soundEnabled, hapticEnabled]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="language-select" />
          <Stack.Screen name="world-map" />
          <Stack.Screen name="learn" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="numbers" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="game" options={{ animation: 'slide_from_right' }} />
          <Stack.Screen name="parent-dashboard" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
