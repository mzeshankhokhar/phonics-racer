import { Asset } from 'expo-asset';
import { registerLocalTTS } from './audio';
import { BUNDLED_AUDIO } from '../../assets/audio/index';

let preloaded = false;

/**
 * Load every ElevenLabs MP3 from the app bundle into the local TTS registry.
 * Call once at app startup (before any speech). Subsequent calls are no-ops.
 */
export async function preloadBundledAudio(): Promise<void> {
  if (preloaded) return;
  preloaded = true;

  const entries = Object.entries(BUNDLED_AUDIO);
  if (entries.length === 0) return; // script not run yet

  await Promise.all(
    entries.map(async ([key, module]) => {
      try {
        const [asset] = await Asset.loadAsync(module as number);
        if (asset.localUri) {
          registerLocalTTS(key, asset.localUri);
        }
      } catch {
        // individual asset failure — rest still load
      }
    }),
  );
}
