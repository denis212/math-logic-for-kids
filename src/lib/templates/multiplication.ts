import type { TemplateFunction } from "./types";

/**
 * Multiplication as repeated addition template
 * Generates natural language strings in English or Bahasa Indonesia
 */
export const multiplicationTemplate: TemplateFunction = ({ a, b, lang = "en" }) => {
  if (lang === "en") {
    return `${a} groups of ${b} apples`;
  }
  if (lang === "id") {
    return `${a} kelompok dengan ${b} apel`;
  }
  return `${a} × ${b}`;
};
