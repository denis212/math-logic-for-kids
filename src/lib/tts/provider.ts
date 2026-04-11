import type { TTSOptions, TTSResult, LanguageCode } from "./types";

/**
 * Simple TTS provider using browser SpeechSynthesis API (Web Speech API).
 * For production, swap with Google Cloud TTS, AWS Polly, etc.
 */
export async function generateSpeech(options: TTSOptions): Promise<TTSResult> {
  const { text, language } = options;

  // In a browser environment, use Web Speech API
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    return generateBrowserSpeech(text, language);
  }

  // In server environment, return a placeholder URL
  // In production, integrate with Google Cloud TTS or similar
  return {
    audioUrl: `data:audio/mp3;base64,//placeholder_audio_for_${language}`,
    language,
  };
}

/**
 * Generate speech using browser Web Speech API
 * Returns a data URL for direct audio playback
 */
async function generateBrowserSpeech(text: string, language: LanguageCode): Promise<TTSResult> {
  return new Promise((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "id" ? "id-ID" : "en-US";

    // Handle when speech is finished
    utterance.onend = () => {
      resolve({
        audioUrl: "browser-tts", // Indicates browser-generated audio
        language,
      });
    };

    utterance.onerror = (error) => {
      reject(new Error(`Speech synthesis error: ${error}`));
    };

    // Get available voices and select appropriate one
    const voices = window.speechSynthesis.getVoices();
    const voice = selectVoiceForLanguage(voices, language);

    if (voice) {
      utterance.voice = voice;
    }

    window.speechSynthesis.speak(utterance);
  });
}

/**
 * Select an appropriate voice for the language
 */
function selectVoiceForLanguage(voices: SpeechSynthesisVoice[], language: LanguageCode): SpeechSynthesisVoice | undefined {
  const langCode = language === "id" ? "id" : "en";

  // First try to find exact match
  let voice = voices.find((v) => v.lang?.toLowerCase().startsWith(langCode));
  if (voice) return voice;

  // Fallback to any voice with matching language
  voice = voices.find((v) => v.lang?.toLowerCase().startsWith(langCode.substring(0, 2)));
  if (voice) return voice;

  // Final fallback to first available voice
  return voices[0];
}

/**
 * Get voice name for a language (for debugging/selection)
 */
export function getVoiceName(language: LanguageCode): string | undefined {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return undefined;
  }

  const voices = window.speechSynthesis.getVoices();
  const voice = selectVoiceForLanguage(voices, language);
  return voice?.name;
}
