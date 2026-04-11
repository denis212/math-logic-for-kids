import { I18nProvider } from "@/lib/i18n/provider";
import { ClientHome } from "./client-home";

export default function Home() {
  return (
    <I18nProvider>
      <ClientHome />
    </I18nProvider>
  );
}
