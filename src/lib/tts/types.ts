export type LanguageCode = "en" | "id";

export interface TTSOptions {
  text: string;
  language: LanguageCode;
}

export interface TTSResult {
  audioUrl: string;
  language: LanguageCode;
}
