import { useTranslation } from "react-i18next";

// The same 3 buttons appear on EVERY screen, always at the top.
const LANGS = [
  { code: "ml", label: "മലയാളം" },
  { code: "ml-Latn", label: "Manglish" },
  { code: "en", label: "English" },
];

export default function LanguageSwitch() {
  const { i18n } = useTranslation();
  return (
    <div role="group" aria-label="Language" className="skeuo-inset flex rounded-xl p-1 shrink-0 gap-1">
      {LANGS.map((l) => {
        const active = i18n.language === l.code;
        return (
          <button
            key={l.code}
            type="button"
            onClick={() => i18n.changeLanguage(l.code)}
            aria-pressed={active}
            className={`min-h-[44px] px-2.5 sm:px-3 rounded-xl text-xs sm:text-sm font-medium ${
              active ? "skeuo-btn-navy text-white" : "text-ink hover:bg-white/40 dark:hover:bg-white/10"
            }`}
          >
            {l.label}
          </button>
        );
      })}
    </div>
  );
}
