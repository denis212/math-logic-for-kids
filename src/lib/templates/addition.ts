import type { TemplateFunction } from "./types";

/**
 * Addition template
 * Generates natural language strings in English or Bahasa Indonesia
 */
export const additionTemplate: TemplateFunction = ({ a, b, lang = "en" }) => {
  if (lang === "en") {
    if (b === 1) {
      return `What is ${a} plus 1?`;
    }
    return `What is ${a} plus ${b}?`;
  }
  if (lang === "id") {
    if (b === 1) {
      return `Berapa ${a} tambah 1?`;
    }
    return `Berapa ${a} tambah ${b}?`;
  }
  return `${a} + ${b}`;
};
