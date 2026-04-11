export type LanguageCode = "en" | "id";

export interface TemplateParams {
  a: number;
  b: number;
  lang?: LanguageCode;
}

export interface TemplateFunction {
  (params: TemplateParams): string;
}

export interface TemplateEntry {
  name: string;
  template: TemplateFunction;
}
