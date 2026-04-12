"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { useTranslation } from "react-i18next";

const LanguageSelector = dynamic(
  () => import("@/components/language-selector").then((mod) => mod.LanguageSelector),
  { ssr: false }
);

function AppContent() {
  const { t } = useTranslation();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const langSelected =
    typeof window !== "undefined" &&
    localStorage.getItem("math_kids_lang_selected") === "true";

  // Set mounted after first render to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Redirect to topics after language selection
  useEffect(() => {
    if (langSelected) {
      router.push("/topics");
    }
  }, [langSelected, router]);

  // Wait for mount
  if (!mounted) {
    return null;
  }

  // Show language selector if not selected
  if (!langSelected) {
    return <LanguageSelector />;
  }

  // Show welcome screen (redirect should prevent reaching this)
  return (
    <div className="flex min-h-screen flex-col bg-linear-to-b from-blue-50 to-purple-50">
      <header className="flex items-center justify-between border-b bg-white/80 px-6 py-3 backdrop-blur">
        <h1 className="text-xl font-bold text-primary">{t("app_name")}</h1>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center p-8">
        <p className="text-2xl text-muted-foreground">{t("welcome_back")}</p>
      </main>
    </div>
  );
}

export function ClientHome() {
  return <AppContent />;
}
