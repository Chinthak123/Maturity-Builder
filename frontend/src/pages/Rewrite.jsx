import { useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import CopyButton from "../components/CopyButton";
import SafetyScreen from "../components/SafetyScreen";
import MinimalCarousel from "../components/MinimalCarousel";
import SmoothLoader from "../components/SmoothLoader";
import LeafButton from "../components/LeafButton";
import { post } from "../api";

const CONTEXTS = ["boss", "parent", "friend", "partner", "other"];

const PHRASE_STYLES = [
  "bg-[#1E56F0]",
  "bg-[#143DB3]",
  "bg-[#141720]",
  "bg-[#295FF5]",
];

function PhraseIcon(idx) {
  return (size) => {
    const props = {
      width: size,
      height: size,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.9,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    };
    if (idx === 0) {
      return (
        <svg {...props}>
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      );
    }
    if (idx === 1) {
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      );
    }
    if (idx === 2) {
      return (
        <svg {...props}>
          <rect x="6" y="4" width="4" height="16" rx="1" />
          <rect x="14" y="4" width="4" height="16" rx="1" />
        </svg>
      );
    }
    return (
      <svg {...props}>
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    );
  };
}

export default function Rewrite() {
  const { t } = useTranslation();
  const [context, setContext] = useState("friend");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [crisis, setCrisis] = useState(null);

  if (crisis) {
    return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!text.trim()) {
      setError(t("error.emptyInput"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await post("/rewrite", { text: text.trim(), context });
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

  const rawPhrases = t("rewrite.phrases", { returnObjects: true }) || [];
  const phraseCards = Array.isArray(rawPhrases)
    ? rawPhrases.map((p, idx) => ({
      id: p.id,
      title: p.title,
      value: p.value,
      color: PHRASE_STYLES[idx % PHRASE_STYLES.length],
      icon: PhraseIcon(idx),
    }))
    : [];

  return (
    <PageShell title={t("rewrite.title")} backTo="/">
      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-6">
        <div className="lg:col-span-6 flex flex-col gap-5">
          <form onSubmit={handleSubmit} className="skeuo-card rounded-xl p-5 flex flex-col gap-4">
            <div>
              <p className="font-heading font-bold mb-2">{t("rewrite.who")}</p>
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
            </div>

            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={t("rewrite.placeholder")}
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
              {loading ? <SmoothLoader inline label={t("app.loading")} /> : t("rewrite.button")}
            </LeafButton>
          </form>

          {result && (
            <section className="skeuo-card skeuo-card-hover rounded-xl p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-heading font-bold text-base">{t("rewrite.result")}</h2>
                <CopyButton text={result.better} />
              </div>
              <p className="text-ink whitespace-pre-wrap">{result.better}</p>
              {result.why && (
                <div className="pt-2 border-t border-rain/30">
                  <p className="text-xs font-bold text-ink/75">{t("rewrite.why")}</p>
                  <p className="text-sm">{result.why}</p>
                </div>
              )}
            </section>
          )}
        </div>

        {/* Phrase Bank using MinimalCarousel shared-layout expand/collapse */}
        <section className="lg:col-span-6 skeuo-card rounded-xl p-5 flex flex-col gap-3">
          <div>
            <h2 className="font-heading font-bold text-lg">{t("rewrite.phraseBankTitle")}</h2>
            <p className="text-sm text-ink/80">{t("rewrite.phraseBankHint")}</p>
          </div>
          <MinimalCarousel
            cards={phraseCards}
            copyLabel={t("common.copy")}
            copiedLabel={t("app.copied")}
            editLabel={t("rewrite.edit")}
            onCopyClick={(card) => navigator.clipboard?.writeText(card.value).catch(() => { })}
            onCustomizeClick={(card) => setText(card.value)}
          />
        </section>
      </div>
    </PageShell>
  );
}
