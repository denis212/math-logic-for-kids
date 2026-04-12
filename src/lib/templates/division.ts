import type { TemplateFunction } from "./types";

/**
 * Division template
 * Generates natural language strings in English or Bahasa Indonesia
 */
export const divisionTemplate: TemplateFunction = ({ a, b, lang = "en" }) => {
  if (lang === "en") {
    if (b === 1) {
      return `What is ${a} divided by 1?`;
    }
    return `Divide ${a} by ${b}. What is the answer?`;
  }
  if (lang === "id") {
    if (b === 1) {
      return `Berapa ${a} dibagi 1?`;
    }
    return `Bagi ${a} dengan ${b}. Berapa hasilnya?`;
  }
  return `${a} ÷ ${b}`;
};
