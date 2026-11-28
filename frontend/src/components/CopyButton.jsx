import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function CopyButton({ text }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink text-sm font-medium shrink-0"
    >
      {copied ? t("app.copied") : t("common.copy")}
    </button>
  );
}
