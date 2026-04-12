import type { TemplateFunction } from "./types";

/**
 * Fractions template
 * Generates natural language strings in English or Bahasa Indonesia
 */
export const fractionsTemplate: TemplateFunction = ({ a, b, lang = "en" }) => {
  if (lang === "en") {
    if (b === 2) {
      return `What is 1/2 of ${a}?`;
    }
    if (b === 4) {
      return `What is 1/4 of ${a}?`;
    }
    return `What is 1/${b} of ${a}?`;
  }
  if (lang === "id") {
    if (b === 2) {
      return `Berapa 1/2 dari ${a}?`;
    }
    if (b === 4) {
      return `Berapa 1/4 dari ${a}?`;
    }
    return `Berapa 1/${b} dari ${a}?`;
  }
  return `${a}/${b}`;
};
