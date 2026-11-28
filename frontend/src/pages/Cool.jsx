import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import PauseRing from "../components/PauseRing";
import CopyButton from "../components/CopyButton";
import SafetyScreen from "../components/SafetyScreen";
import SmoothLoader from "../components/SmoothLoader";
import LeafButton from "../components/LeafButton";
import { post } from "../api";

const CONTEXTS = ["boss", "parent", "friend", "partner", "other"];

export default function Cool() {
  const { t } = useTranslation();
  const [context, setContext] = useState("friend");
  const [text, setText] = useState("");
  const [showPause, setShowPause] = useState(false);
  const [pauseDone, setPauseDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [crisis, setCrisis] = useState(null);

  if (crisis) {
    return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
  }

  async function handleCool(e) {
    e?.preventDefault();
    if (!text.trim()) {
      setError(t("error.emptyInput"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await post("/cool", { text: text.trim(), context });
      if (data.crisis) {
        setCrisis(data);
        return;
      }
      setResult(data);
      setShowPause(false);
    } catch (err) {
      setError(err.message === "rate_limited" ? t("error.rateLimited") : t("error.generic"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell title={t("cool.title")} backTo="/">
      <p className="text-sm text-ink/80">{t("cool.subtitle")}</p>

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5">
        <div className={`lg:col-span-6 flex flex-col gap-4 ${showPause ? "hidden lg:flex" : "flex"}`}>
          <button
            type="button"
            onClick={() => {
              setPauseDone(false);
              setShowPause(true);
            }}
            className="skeuo-btn-coral min-h-[48px] px-4 rounded-xl text-ink font-medium self-start"
          >
            {t("pause.button")}
          </button>

          <form onSubmit={handleCool} className="skeuo-card rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {CONTEXTS.map((c) => {
                const active = context === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setContext(c)}
                    aria-pressed={active}
                    className={`min-h-[48px] px-4 rounded-xl text-sm font-medium ${active ? "skeuo-btn-navy text-white" : "skeuo-btn-cream text-ink"
                      }`}
                  >
                    {t(`rewrite.${c}`)}
                  </button>
                );
              })}
            </div>

            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("cool.placeholder")}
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
              {loading ? <SmoothLoader inline label={t("app.loading")} /> : t("cool.button")}
            </LeafButton>
          </form>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          {showPause && (
            <section className="skeuo-card rounded-xl p-6 flex flex-col items-center gap-4">
              <h2 className="font-heading font-bold text-lg text-center">{t("cool.pauseTitle")}</h2>
              <PauseRing
                seconds={600}
                label={t("pause.label")}
                onDone={() => setPauseDone(true)}
              />
              <p className="text-sm text-center">{t("cool.pauseHint")}</p>
              <button
                type="button"
                onClick={() => setShowPause(false)}
                className="skeuo-btn-cream w-full min-h-[48px] px-4 rounded-xl text-ink font-medium"
              >
                {pauseDone ? t("cool.doneWaiting") : t("cool.stillAngry")}
              </button>
            </section>
          )}

          {result && !showPause && (
            <section className="skeuo-card skeuo-card-hover rounded-xl p-5 flex flex-col gap-3">
              <div>
                <h2 className="text-xs font-bold text-ink/75">{t("cool.howItSounds")}</h2>
                <p className="text-sm mt-1">{result.how_it_sounds}</p>
              </div>
              <div className="pt-2 border-t border-rain/30 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading font-bold text-base">{t("rewrite.result")}</h2>
                  <CopyButton text={result.better} />
                </div>
                <p className="whitespace-pre-wrap">{result.better}</p>
              </div>
              {result.tip && (
                <div className="pt-2 border-t border-rain/30">
                  <h2 className="text-xs font-bold text-ink/75">{t("cool.tip")}</h2>
                  <p className="text-sm mt-1">{result.tip}</p>
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </PageShell>
  );
}
