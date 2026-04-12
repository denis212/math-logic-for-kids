import { generateBilingualQuestion } from "@/lib/ai/generate";
import type { LanguageCode, TemplateParams, TemplateFunction } from "./types";
import { multiplicationTemplate } from "./multiplication";
import { additionTemplate } from "./addition";
import { subtractionTemplate } from "./subtraction";
import { divisionTemplate } from "./division";
import { fractionsTemplate } from "./fractions";

// Template registry: maps topic slugs to template functions
const templates: Record<string, TemplateFunction> = {
  "multiplication-repeated-addition": multiplicationTemplate,
  "multiplication": multiplicationTemplate,
  "addition": additionTemplate,
  "subtraction": subtractionTemplate,
  "division": divisionTemplate,
  "fractions": fractionsTemplate,
};

/**
 * Get template for a topic, or null if no template exists
 */
export function getTemplate(topicSlug: string): TemplateFunction | null {
  return templates[topicSlug] ?? null;
}

/**
 * Generate question text using template or AI fallback
 */
export async function generateQuestionText(
  topicSlug: string,
  params: TemplateParams,
  lang: LanguageCode = "en"
): Promise<string> {
  const template = getTemplate(topicSlug);

  if (template) {
    // Use template if available
    return template({ ...params, lang });
  }

  // Fallback to AI generation if no template exists
  // For now, return a simple fallback. In production, this would call AI.
  return `About ${topicSlug}: ${params.a} and ${params.b}`;
}

/**
 * Check if a topic has a template defined
 */
export function hasTemplate(topicSlug: string): boolean {
  return templates[topicSlug] !== undefined;
}

export { templates };
