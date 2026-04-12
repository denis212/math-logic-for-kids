import type { TemplateFunction } from "./types";

/**
 * Subtraction template
 * Generates natural language strings in English or Bahasa Indonesia
 */
export const subtractionTemplate: TemplateFunction = ({ a, b, lang = "en" }) => {
  if (lang === "en") {
    if (b === 1) {
      return `What is ${a} minus 1?`;
    }
    return `What is ${a} minus ${b}?`;
  }
  if (lang === "id") {
    if (b === 1) {
      return `Berapa ${a} dikurang 1?`;
    }
    return `Berapa ${a} dikurang ${b}?`;
  }
  return `${a} - ${b}`;
};
