import { LanguageSwitcher } from "@/components/locale/language_switcher";
import { ThemeToggle } from "@/components/theme/theme_toggle";

export function SiteControls() {
  return (
    <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
      <LanguageSwitcher />
      <ThemeToggle />
    </div>
  );
}
