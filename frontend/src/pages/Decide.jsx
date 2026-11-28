import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import SafetyScreen from "../components/SafetyScreen";
import SmoothLoader from "../components/SmoothLoader";
import LeafButton from "../components/LeafButton";
import { post } from "../api";

export default function Decide() {
  const { t } = useTranslation();
  const [plan, setPlan] = useState("");
  const [answers, setAnswers] = useState({ q1: "", q2: "", q3: "", q4: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [crisis, setCrisis] = useState(null);

  if (crisis) {
    return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
  }

  function updateAnswer(key, value) {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!plan.trim()) {
      setError(t("error.emptyInput"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await post("/decide", { plan: plan.trim(), answers });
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

  const riskBadgeClass =
    result?.risk_level === "high"
      ? "bg-care text-white"
      : result?.risk_level === "medium"
      ? "skeuo-btn-coral text-ink"
      : "skeuo-btn-navy text-white";

  return (
    <PageShell title={t("decide.title")} backTo="/">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5">
        <form onSubmit={handleSubmit} className="lg:col-span-7 skeuo-card rounded-xl p-5 flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-heading font-bold">{t("decide.planLabel")}</span>
            <textarea
              rows={3}
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
              placeholder={t("decide.planPlaceholder")}
              maxLength={1000}
              className="skeuo-inset w-full rounded-xl p-4 text-ink placeholder:text-ink/55"
            />
          </label>

          {["q1", "q2", "q3", "q4"].map((qKey) => (
            <label key={qKey} className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{t(`decide.${qKey}`)}</span>
              <input
                type="text"
                value={answers[qKey]}
                onChange={(e) => updateAnswer(qKey, e.target.value)}
                placeholder={t("decide.answerPlaceholder")}
                maxLength={400}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/55"
              />
            </label>
          ))}

          <p className="text-xs text-ink/75">{t("app.aiPrivacy")}</p>

          {error && <p className="text-care text-sm font-medium">{error}</p>}

          <LeafButton
            type="submit"
            disabled={loading}
            className="lg:self-start"
          >
            {loading ? <SmoothLoader inline label={t("app.loading")} /> : t("decide.button")}
          </LeafButton>
        </form>

        {result && (
          <section className="lg:col-span-5 skeuo-card skeuo-card-hover rounded-xl p-5 flex flex-col gap-3">
            <span className={`self-start px-3.5 py-1.5 rounded-xl text-sm font-bold ${riskBadgeClass}`}>
              {t(`decide.risk.${result.risk_level || "medium"}`)}
            </span>

            {Array.isArray(result.what_could_go_wrong) && result.what_could_go_wrong.length > 0 && (
              <div>
                <h2 className="text-xs font-bold text-ink/75">{t("decide.wrongTitle")}</h2>
                <ul className="list-disc pl-5 mt-1 flex flex-col gap-1 text-sm">
                  {result.what_could_go_wrong.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {result.safer_way && (
              <div className="pt-2 border-t border-rain/30">
                <h2 className="text-xs font-bold text-ink/75">{t("decide.saferTitle")}</h2>
                <p className="text-sm mt-1">{result.safer_way}</p>
              </div>
            )}

            {result.one_line && (
              <div className="pt-2 border-t border-rain/30">
                <h2 className="text-xs font-bold text-ink/75">{t("decide.rememberTitle")}</h2>
                <p className="font-heading font-bold mt-1">{result.one_line}</p>
              </div>
            )}
          </section>
        )}
      </div>
    </PageShell>
  );
}
