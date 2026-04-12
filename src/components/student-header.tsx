"use client";

import { useTranslation } from "react-i18next";
import { LanguageSwitcher } from "@/components/language-switcher";
import Link from "next/link";

export function StudentHeader() {
  const { t } = useTranslation();

  return (
    <header className="flex items-center justify-between border-b bg-white/80 px-6 py-3 backdrop-blur">
      <Link href="/" className="text-xl font-bold text-primary hover:underline">
        {t("app_name")}
      </Link>
      <LanguageSwitcher />
    </header>
  );
}
