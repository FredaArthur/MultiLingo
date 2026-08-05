import { createAudioPlayer, setAudioModeAsync } from "expo-audio";
import * as Speech from "expo-speech";
import { API_BASE_URL } from "../api/client";

let modeConfigured = false;

async function ensureAudioMode() {
  if (modeConfigured) return;
  try {
    await setAudioModeAsync({ playsInSilentMode: true });
    modeConfigured = true;
  } catch {
    // ignore
  }
}

/**
 * Plays a remote audio file (mp3/wav) to completion and releases the player.
 * Errors are swallowed so a missing/broken recording never blocks the UI.
 */
export async function playRemoteAudio(url: string): Promise<void> {
  try {
    await ensureAudioMode();
    const player: any = createAudioPlayer(url);
    if (player && typeof player.addListener === "function") {
      player.addListener("playbackStatusUpdate", (status: any) => {
        if (status?.didJustFinish && typeof player.remove === "function") {
          player.remove();
        }
      });
    }
    if (player && typeof player.play === "function") {
      player.play();
    }
  } catch {
    // Silently ignore — a broken audio file shouldn't block the UI.
  }
}

const SPEECH_LOCALES: Record<string, string> = {
  twi: "ak",
  ga: "en",       // no Ga voice on phones — falls back to a readable pass
  ewe: "ee",
  dagbani: "en",  // no Dagbani voice available on device TTS engines
  hausa: "ha",
};

/**
 * Speaks text using the device's built-in text-to-speech.
 */
export async function speakText(text: string, languageCode: string = "twi"): Promise<void> {
  if (!text) return;
  try {
    Speech.stop();
  } catch {
    // ignore
  }

  const locale = SPEECH_LOCALES[languageCode] || "en";
  Speech.speak(text, {
    language: locale,
    pitch: 1.0,
    rate: 0.9,
  });
}