"use client";

import { useTranslation } from "react-i18next";

export function LanguageSelector() {
  const { t, i18n } = useTranslation();

  const selectLanguage = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem("math_kids_lang", lang);
    localStorage.setItem("math_kids_lang_selected", "true");
    window.location.reload();
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-linear-to-b from-blue-50 to-purple-50 p-8">
      <div className="w-full max-w-md space-y-8 text-center">
        <h1 className="text-4xl font-bold text-primary">
          {t("app_name")}
        </h1>
        <p className="text-lg text-muted-foreground">
          {t("choose_language_subtitle")}
        </p>

        <div className="space-y-4">
          <button
            onClick={() => selectLanguage("en")}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-primary/20 bg-white p-6 text-xl font-semibold shadow-sm transition-all hover:border-primary hover:shadow-md"
          >
            <span className="text-3xl">🇺🇸</span>
            <span>{t("english")}</span>
          </button>

          <button
            onClick={() => selectLanguage("id")}
            className="flex w-full items-center justify-center gap-3 rounded-2xl border-2 border-primary/20 bg-white p-6 text-xl font-semibold shadow-sm transition-all hover:border-primary hover:shadow-md"
          >
            <span className="text-3xl">🇮🇩</span>
            <span>{t("bahasa")}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
