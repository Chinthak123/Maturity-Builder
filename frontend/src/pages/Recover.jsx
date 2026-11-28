import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import PauseRing from "../components/PauseRing";
import CopyButton from "../components/CopyButton";
import SafetyScreen from "../components/SafetyScreen";
import SmoothLoader from "../components/SmoothLoader";
import LeafButton from "../components/LeafButton";
import { post } from "../api";

export default function Recover() {
  const { t } = useTranslation();
  const [step, setStep] = useState("choice"); // choice | pause | form
  const [whatHappened, setWhatHappened] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [crisis, setCrisis] = useState(null);

  if (crisis) {
    return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!whatHappened.trim()) {
      setError(t("error.emptyInput"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await post("/recover", { what_happened: whatHappened.trim() });
      if (data.crisis) {
        setCrisis(data);
        return;
      }
      setResult(data);
    } catch (err) {
      setError(err.message === "rate_limited" ? t("error.rateLimited") : t("error.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell title={t("recover.title")} backTo="/">
      <p className="text-sm text-ink/85">{t("recover.subtitle")}</p>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5">
        <div className="lg:col-span-6">
          {step === "choice" && (
            <section className="skeuo-card rounded-xl p-5 flex flex-col gap-3">
              <p className="font-heading font-bold">{t("recover.pausePrompt")}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStep("pause")}
                  className="skeuo-btn-coral min-h-[48px] px-4 rounded-xl text-ink font-medium"
                >
                  {t("recover.startPause")}
                </button>
                <button
                  type="button"
                  onClick={() => setStep("form")}
                  className="skeuo-btn-navy min-h-[48px] px-4 rounded-xl text-white font-medium"
                >
                  {t("recover.skipPause")}
                </button>
              </div>
            </section>
          )}

          {step === "pause" && (
            <section className="skeuo-card rounded-xl p-6 flex flex-col items-center gap-4">
              <PauseRing
                seconds={60}
                label={t("pause.label")}
                onDone={() => setStep("form")}
              />
              <button
                type="button"
                onClick={() => setStep("form")}
                className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink font-medium"
              >
                {t("recover.skipPause")}
              </button>
            </section>
          )}

          {step === "form" && (
            <form onSubmit={handleSubmit} className="skeuo-card rounded-xl p-5 flex flex-col gap-4">
              <textarea
                rows={5}
                value={whatHappened}
                onChange={(e) => setWhatHappened(e.target.value)}
                placeholder={t("recover.placeholder")}
                maxLength={1500}
                className="skeuo-inset w-full rounded-xl p-4 text-ink placeholder:text-ink/55"
              />

              <p className="text-xs text-ink/75">{t("app.aiPrivacy")}</p>

              {error && <p className="text-care text-sm font-medium">{error}</p>}

              <LeafButton
                type="submit"
                disabled={loading}
                className="lg:self-start"
              >
                {loading ? <SmoothLoader inline label={t("app.loading")} /> : t("recover.button")}
              </LeafButton>
            </form>
          )}
        </div>

        {result && (
          <section className="lg:col-span-6 skeuo-card skeuo-card-hover rounded-xl p-5 flex flex-col gap-3">
            {Array.isArray(result.can_fix) && result.can_fix.length > 0 && (
              <div>
                <h2 className="text-xs font-bold text-ink/75">{t("recover.canFix")}</h2>
                <ul className="list-disc pl-5 mt-1 text-sm flex flex-col gap-1">
                  {result.can_fix.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(result.cannot_fix) && result.cannot_fix.length > 0 && (
              <div className="pt-2 border-t border-rain/30">
                <h2 className="text-xs font-bold text-ink/75">{t("recover.cannotFix")}</h2>
                <ul className="list-disc pl-5 mt-1 text-sm flex flex-col gap-1">
                  {result.cannot_fix.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {Array.isArray(result.next_time) && result.next_time.length > 0 && (
              <div className="pt-2 border-t border-rain/30">
                <h2 className="text-xs font-bold text-ink/75">{t("recover.nextTime")}</h2>
                <ul className="list-disc pl-5 mt-1 text-sm flex flex-col gap-1">
                  {result.next_time.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.apology && (
              <div className="pt-2 border-t border-rain/30 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-base">{t("recover.apology")}</h2>
                  <CopyButton text={result.apology} />
                </div>
                <p className="whitespace-pre-wrap">{result.apology}</p>
              </div>
            )}
          </section>
        )}
      </div>
    </PageShell>
  );
}
