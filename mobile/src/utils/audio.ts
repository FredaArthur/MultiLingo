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

/**
 * Speaks text using Text-to-Speech (tries backend TTS service, falls back to Expo Speech).
 */
export async function speakText(text: string, languageCode: string = "twi"): Promise<void> {
  if (!text) return;
  try {
    // Stop any ongoing speech first
    try {
      Speech.stop();
    } catch {
      // ignore
    }

    const ttsUrl = `${API_BASE_URL}/nlp/tts?text=${encodeURIComponent(text)}&language=${encodeURIComponent(languageCode)}`;
    
    // Attempt playback of backend synthesized TTS audio
    let backendAudioPlayed = false;
    try {
      await playRemoteAudio(ttsUrl);
      backendAudioPlayed = true;
    } catch {
      backendAudioPlayed = false;
    }

    // If backend synthesis couldn't be played, fallback to device TTS
    if (!backendAudioPlayed) {
      Speech.speak(text, {
        language: languageCode === "twi" ? "ak" : languageCode,
        pitch: 1.0,
        rate: 0.9,
      });
    }
  } catch (err) {
    console.warn("TTS playback error:", err);
  }
}

