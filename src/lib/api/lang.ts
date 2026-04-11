/**
 * Extract language code from URL search params.
 * Defaults to "en" if not provided or unsupported.
 */
const SUPPORTED_LANGUAGES = ["en", "id"];

export function getLang(searchParams: URLSearchParams): string {
  const lang = searchParams.get("lang");
  if (lang && SUPPORTED_LANGUAGES.includes(lang)) {
    return lang;
  }
  return "en";
}
