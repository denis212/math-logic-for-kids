const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface CompletionOptions {
  model?: string;
  messages: Message[];
  temperature?: number;
  max_tokens?: number;
}

export interface CompletionResponse {
  id: string;
  choices: Array<{
    message: {
      role: string;
      content: string;
    };
  }>;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export async function generateCompletion(options: CompletionOptions): Promise<string> {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY not set");
  }

  const model = options.model ?? process.env.OPENROUTER_MODEL ?? "google/gemini-2.0-flash-001";

  const response = await fetch(OPENROUTER_API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "math-logic-for-kids",
    },
    body: JSON.stringify({
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.max_tokens ?? 2000,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`OpenRouter API error: ${error}`);
  }

  const data: CompletionResponse = await response.json();
  return data.choices[0]?.message?.content ?? "";
}

export function buildBilingualPrompt(topic: string): Message[] {
  return [
    {
      role: "system",
      content: `You are a Grade 2 math teacher. Generate a math question about: ${topic}.

Output MUST be valid JSON with both English and Bahasa Indonesia:

{
  "question": {
    "en": "...",
    "id": "..."
  },
  "answer": "...",
  "steps": [
    {
      "order": 1,
      "explanation": {
        "en": "...",
        "id": "..."
      },
      "narration": {
        "en": "...",
        "id": "..."
      }
    }
  ]
}

Rules:
- Both languages required
- Answer must be identical in both versions (numbers are same)
- Bahasa must be natural (not literal translation)
- Keep sentences VERY SHORT for kids (under 12 words per sentence)
- Narrations must be under 12 words
- Explanations can be slightly longer but still simple
- Use vocabulary suitable for 8-year-old children
- Ensure mathematical correctness`,
    },
    {
      role: "user",
      content: `Generate a math question for Grade 2 students about: ${topic}`,
    },
  ];
}
