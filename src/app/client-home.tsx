"use client";

import dynamic from "next/dynamic";

const LanguageSelector = dynamic(
  () => import("@/components/language-selector").then((mod) => mod.LanguageSelector),
  { ssr: false }
);

export function ClientHome() {
  return <LanguageSelector />;
}
