import { generateCompletion, buildBilingualPrompt } from "./provider";
import { validateBilingualQuestion } from "./validate";
import type { BilingualQuestion } from "./types";

export async function generateBilingualQuestion(topic: string): Promise<BilingualQuestion> {
  const messages = buildBilingualPrompt(topic);
  const response = await generateCompletion({ messages });

  // Extract JSON from response
  const jsonMatch = response.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No JSON found in AI response");
  }

  try {
    const data = JSON.parse(jsonMatch[0]);
    return validateBilingualQuestion(data);
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`Failed to parse JSON: ${error}`);
  }
}
