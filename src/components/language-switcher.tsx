"use client";

import { useTranslation } from "react-i18next";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const currentLang = i18n.language;

  const switchLang = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  return (
    <div className="flex items-center gap-1 rounded-full bg-muted p-1">
      <button
        onClick={() => switchLang("en")}
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          currentLang === "en"
            ? "bg-primary text-primary-foreground"
            : "hover:bg-accent"
        }`}
      >
        🇺🇸 EN
      </button>
      <button
        onClick={() => switchLang("id")}
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          currentLang === "id"
            ? "bg-primary text-primary-foreground"
            : "hover:bg-accent"
        }`}
      >
        🇮🇩 ID
      </button>
    </div>
  );
}
