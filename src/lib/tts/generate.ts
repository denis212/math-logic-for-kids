import { generateSpeech } from "./provider";
import type { LanguageCode } from "./types";

/**
 * Generate bilingual narration audio for a step's narration text
 */
export async function generateNarrationAudio(
  narrationText: { en: string; id: string }
): Promise<{ en: string; id: string }> {
  const [enResult, idResult] = await Promise.all([
    generateSpeech({ text: narrationText.en, language: "en" }),
    generateSpeech({ text: narrationText.id, language: "id" }),
  ]);

  return {
    en: enResult.audioUrl,
    id: idResult.audioUrl,
  };
}

/**
 * Generate audio for a single language with fallback to English
 */
export async function generateAudioWithFallback(
  text: string,
  language: LanguageCode
): Promise<string> {
  try {
    const result = await generateSpeech({ text, language });
    return result.audioUrl;
  } catch (error) {
    // Log error and fallback to English
    console.error(`TTS error for ${language}:`, error);

    if (language !== "en") {
      try {
        const englishResult = await generateSpeech({ text, language: "en" });
        return englishResult.audioUrl;
      } catch (fallbackError) {
        console.error("TTS English fallback also failed:", fallbackError);
      }
    }

    throw error;
  }
}
