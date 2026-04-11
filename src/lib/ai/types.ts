export interface BilingualQuestion {
  question: {
    en: string;
    id: string;
  };
  answer: string;
  steps: {
    order: number;
    explanation: {
      en: string;
      id: string;
    };
    narration: {
      en: string;
      id: string;
    };
  }[];
}

export interface GenerateOptions {
  topic: string;
  difficulty?: number;
  languages?: "en" | "id" | "both";
}
