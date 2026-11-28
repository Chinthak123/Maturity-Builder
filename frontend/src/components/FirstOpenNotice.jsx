import { useState } from "react";
import { useTranslation } from "react-i18next";
import LeafButton from "./LeafButton";
import AnimatedSessionBox from "./AnimatedSessionBox";

const SEEN_KEY = "maturity_seen_disclaimer";

export default function FirstOpenNotice() {
  const { t } = useTranslation();
  const [dismissed, setDismissed] = useState(() => localStorage.getItem(SEEN_KEY) === "1");

  if (dismissed) return null;

  function dismiss() {
    localStorage.setItem(SEEN_KEY, "1");
    setDismissed(true);
  }

  return (
    <AnimatedSessionBox aria-label={t("app.notTherapistTitle")} className="gap-2">
      <h2 className="font-heading font-bold text-base">{t("app.notTherapistTitle")}</h2>
      <p className="text-sm">{t("app.notTherapist")}</p>
      <p className="text-sm text-ink/80">{t("app.aiPrivacy")}</p>
      <LeafButton
        type="button"
        onClick={dismiss}
        className="self-start mt-2"
      >
        {t("app.gotIt")}
      </LeafButton>
    </AnimatedSessionBox>
  );
}
