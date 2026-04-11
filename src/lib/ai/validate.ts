import type { BilingualQuestion } from "./types";

export interface ValidationError {
  field: string;
  message: string;
}

export function validateBilingualQuestion(data: unknown): BilingualQuestion {
  if (typeof data !== "object" || data === null) {
    throw new Error("Response must be an object");
  }

  const obj = data as Record<string, unknown>;
  const errors: ValidationError[] = [];

  // Validate question exists in both languages
  if (!obj.question || typeof obj.question !== "object") {
    errors.push({ field: "question", message: "Question object is missing" });
  } else {
    const question = obj.question as Record<string, string>;
    if (!question.en || typeof question.en !== "string") {
      errors.push({ field: "question.en", message: "English question text is required" });
    }
    if (!question.id || typeof question.id !== "string") {
      errors.push({ field: "question.id", message: "Indonesian question text is required" });
    }
  }

  // Validate answer
  if (!obj.answer || typeof obj.answer !== "string") {
    errors.push({ field: "answer", message: "Answer is required" });
  }

  // Validate steps array
  if (!Array.isArray(obj.steps)) {
    errors.push({ field: "steps", message: "Steps must be an array" });
  } else {
    obj.steps.forEach((step, index) => {
      if (!step.explanation || typeof step.explanation !== "object") {
        errors.push({
          field: `steps[${index}].explanation`,
          message: "Explanation object is missing",
        });
      } else {
        const explanation = step.explanation as Record<string, string>;
        if (!explanation.en || typeof explanation.en !== "string") {
          errors.push({
            field: `steps[${index}].explanation.en`,
            message: "English explanation is required",
          });
        }
        if (!explanation.id || typeof explanation.id !== "string") {
          errors.push({
            field: `steps[${index}].explanation.id`,
            message: "Indonesian explanation is required",
          });
        } else {
          // Check sentence length for kids
          const enWords = explanation.en.trim().split(/\s+/).length;
          const idWords = explanation.id.trim().split(/\s+/).length;
          if (enWords > 15) {
            errors.push({
              field: `steps[${index}].explanation.en`,
              message: `English explanation too long (${enWords} words, max 15)`,
            });
          }
          if (idWords > 15) {
            errors.push({
              field: `steps[${index}].explanation.id`,
              message: `Indonesian explanation too long (${idWords} words, max 15)`,
            });
          }
        }
      }

      if (!step.narration || typeof step.narration !== "object") {
        errors.push({
          field: `steps[${index}].narration`,
          message: "Narration object is missing",
        });
      } else {
        const narration = step.narration as Record<string, string>;
        if (!narration.en || typeof narration.en !== "string") {
          errors.push({
            field: `steps[${index}].narration.en`,
            message: "English narration is required",
          });
        }
        if (!narration.id || typeof narration.id !== "string") {
          errors.push({
            field: `steps[${index}].narration.id`,
            message: "Indonesian narration is required",
          });
        } else {
          // Check sentence length for kids
          const enWords = narration.en.trim().split(/\s+/).length;
          const idWords = narration.id.trim().split(/\s+/).length;
          if (enWords > 15) {
            errors.push({
              field: `steps[${index}].narration.en`,
              message: `English narration too long (${enWords} words, max 15)`,
            });
          }
          if (idWords > 15) {
            errors.push({
              field: `steps[${index}].narration.id`,
              message: `Indonesian narration too long (${idWords} words, max 15)`,
            });
          }
        }
      }
    });
  }

  if (errors.length > 0) {
    const errorMessages = errors.map((e) => `[${e.field}] ${e.message}`).join("\n");
    throw new Error(`Validation failed:\n${errorMessages}`);
  }

  return data as BilingualQuestion;
}
