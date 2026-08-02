import { createAudioPlayer, setAudioModeAsync } from "expo-audio";

let modeConfigured = false;

async function ensureAudioMode() {
  if (modeConfigured) return;
  await setAudioModeAsync({ playsInSilentMode: true });
  modeConfigured = true;
}

/**
 * Plays a remote audio file (mp3/wav) to completion and releases the player.
 * Errors are swallowed so a missing/broken recording never blocks the UI.
 */
export async function playRemoteAudio(url: string): Promise<void> {
  try {
    await ensureAudioMode();
    const player = createAudioPlayer(url);
    player.addListener("playbackStatusUpdate", (status) => {
      if (status.didJustFinish) {
        player.remove();
      }
    });
    player.play();
  } catch {
    // Silently ignore — a broken audio file shouldn't block the UI.
  }
}
