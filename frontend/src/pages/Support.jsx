import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import PageShell from "../components/PageShell";
import PauseRing from "../components/PauseRing";
import CopyButton from "../components/CopyButton";
import SafetyScreen from "../components/SafetyScreen";
import CardSwipe from "../components/CardSwipe";
import DiscreteTabs from "../components/DiscreteTabs";
import SmoothLoader from "../components/SmoothLoader";
import HamsterLoader from "../components/HamsterLoader";
import LeafButton from "../components/LeafButton";
import { SupportTabIcon } from "../components/AppIcons";
import { post } from "../api";
import { saveNote } from "../journalStorage";

const MOODS = ["sad", "empty", "angry", "missing_them", "embarrassed"];
const SUB_TABS = ["chat", "unsent", "urge", "guide", "path"];
const UNSENT_DRAFT_KEY = "maturity_unsent_draft";
const PATH_TARGETS = ["guide", "urge", "unsent", "chat", "urge", "journal", "today"];

function PathIcon({ day }) {
  const props = {
    width: 28,
    height: 28,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  switch (day) {
    case 1:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      );
    case 2:
      return (
        <svg {...props}>
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
          <line x1="2" x2="22" y1="2" y2="22" />
        </svg>
      );
    case 3:
      return (
        <svg {...props}>
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
      );
    case 4:
      return (
        <svg {...props}>
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      );
    case 5:
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="9" />
          <polyline points="12 7 12 12 15 14" />
        </svg>
      );
    case 6:
      return (
        <svg {...props}>
          <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );
  }
}

export default function Support() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const [mood, setMood] = useState(null);
  const [tab, setTab] = useState("chat");
  const [tabSwitching, setTabSwitching] = useState(false);
  const [crisis, setCrisis] = useState(null);

  function switchSubTab(nextTab) {
    if (nextTab === tab) return;
    setTab(nextTab);
    setTabSwitching(true);
    setTimeout(() => setTabSwitching(false), 360);
  }

  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  const [unsent, setUnsent] = useState(() => localStorage.getItem(UNSENT_DRAFT_KEY) || "");
  const [unsentCalmer, setUnsentCalmer] = useState(null);
  const [unsentLoading, setUnsentLoading] = useState(false);
  const [unsentError, setUnsentError] = useState("");
  const [unsentSaved, setUnsentSaved] = useState(false);

  const [urgeRunning, setUrgeRunning] = useState(false);

  useEffect(() => {
    localStorage.setItem(UNSENT_DRAFT_KEY, unsent);
  }, [unsent]);

  if (crisis) {
    return <SafetyScreen data={crisis} onBack={() => setCrisis(null)} />;
  }

  async function sendChat(e) {
    e.preventDefault();
    const content = chatInput.trim();
    if (!content) return;
    const nextMessages = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setChatInput("");
    setChatError("");
    setChatLoading(true);
    try {
      const data = await post("/support/chat", { messages: nextMessages, mood });
      if (data.crisis) {
        setCrisis(data);
        return;
      }
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (err) {
      setChatError(err.message === "rate_limited" ? t("error.rateLimited") : t("error.generic"));
    } finally {
      setChatLoading(false);
    }
  }

  async function makeUnsentCalmer() {
    if (!unsent.trim()) {
      setUnsentError(t("error.emptyInput"));
      return;
    }
    setUnsentError("");
    setUnsentLoading(true);
    try {
      const data = await post("/cool", { text: unsent.trim(), context: "other" });
      if (data.crisis) {
        setCrisis(data);
        return;
      }
      setUnsentCalmer(data);
    } catch (err) {
      setUnsentError(err.message === "rate_limited" ? t("error.rateLimited") : t("error.generic"));
    } finally {
      setUnsentLoading(false);
    }
  }

  function saveUnsentToJournal() {
    if (!unsent.trim()) return;
    saveNote(unsent);
    setUnsentSaved(true);
    setTimeout(() => setUnsentSaved(false), 2500);
  }

  const guideSteps = t("support.guideSteps", { returnObjects: true }) || [];
  const pathDays = t("support.pathDays", { returnObjects: true }) || [];
  const pathActions = t("support.pathActions", { returnObjects: true }) || [];

  const pathCards = Array.isArray(pathDays)
    ? pathDays.map((d, idx) => ({
        id: d.day,
        badge: t("home.day", { num: d.day }),
        title: d.title,
        description: d.detail,
        icon: <PathIcon day={d.day} />,
        actionLabel: Array.isArray(pathActions) ? pathActions[idx] : undefined,
        actionTarget: PATH_TARGETS[idx] || "guide",
      }))
    : [];

  function handleCardAction(item) {
    if (item.actionTarget === "journal") {
      navigate("/journal");
    } else if (item.actionTarget === "today") {
      navigate("/today");
    } else {
      switchSubTab(item.actionTarget);
      if (item.actionTarget === "urge") setUrgeRunning(true);
    }
  }

  const supportDiscreteTabs = SUB_TABS.map((key) => ({
    id: key,
    label: t(`support.tabs.${key}`),
    activeColor: key === "urge" || key === "path" ? "text-coral" : "text-teal",
    icon: <SupportTabIcon id={key} />,
  }));

  return (
    <PageShell title={t("support.title")} backTo="/">
      <div className="flex flex-col gap-5">
        {/* Mood check-in */}
        <div>
          <p className="text-sm font-heading font-bold mb-2">{t("support.moodPrompt")}</p>
          <div className="flex flex-wrap gap-2">
            {MOODS.map((m) => {
              const active = mood === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMood(active ? null : m)}
                  aria-pressed={active}
                  className={`min-h-[44px] px-3.5 rounded-xl text-sm font-medium ${
                    active ? "skeuo-btn-navy text-white" : "skeuo-btn-cream text-ink"
                  }`}
                >
                  {t(`support.moods.${m}`)}
                </button>
              );
            })}
          </div>
        </div>

        {/* DiscreteTabs session switcher */}
        <DiscreteTabs
          tabs={supportDiscreteTabs}
          value={tab}
          onTabChange={switchSubTab}
          wrap
        />

        {tabSwitching ? (
          <div className="skeuo-card rounded-xl py-10 grid place-items-center">
            <HamsterLoader />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={reducedMotion ? { duration: 0 } : { duration: 0.18 }}
            >
              {/* 1. Talk it out chat */}
              {tab === "chat" && (
                <section className="skeuo-card flex flex-col gap-3 rounded-xl p-4 sm:p-5">
                  <p className="text-xs text-ink/75">{t("support.chatEmpty")}</p>
                  <div className="skeuo-inset rounded-xl p-3 flex flex-col gap-2.5 min-h-[200px]">
                    {messages.map((m, idx) => (
                      <div
                        key={idx}
                        className={`rounded-xl p-3.5 max-w-[90%] whitespace-pre-wrap ${
                          m.role === "user"
                            ? "skeuo-btn-navy text-white self-end"
                            : "skeuo-card text-ink self-start"
                        }`}
                      >
                        {m.content}
                      </div>
                    ))}
                    {chatLoading && (
                      <div className="self-start">
                        <SmoothLoader label={t("app.loading")} />
                      </div>
                    )}
                  </div>

                  {chatError && <p className="text-care text-sm font-medium">{chatError}</p>}

                  <form onSubmit={sendChat} className="flex gap-2 flex-wrap sm:flex-nowrap">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder={t("support.chatPlaceholder")}
                      maxLength={1500}
                      className="skeuo-inset flex-1 min-h-[48px] rounded-xl px-4 text-ink placeholder:text-ink/55"
                    />
                    <LeafButton type="submit" disabled={chatLoading}>
                      {t("support.chatSend")}
                    </LeafButton>
                  </form>
                </section>
              )}

              {/* 2. Don't send that box */}
              {tab === "unsent" && (
                <section className="skeuo-card rounded-xl p-5 flex flex-col gap-3">
                  <h2 className="font-heading font-bold text-lg">{t("unsent.title")}</h2>
                  <p className="text-xs text-ink/75">{t("support.unsentHint")}</p>
                  <textarea
                    rows={6}
                    value={unsent}
                    onChange={(e) => setUnsent(e.target.value)}
                    placeholder={t("support.unsentPlaceholder")}
                    maxLength={1500}
                    className="skeuo-inset w-full rounded-xl p-4 text-ink placeholder:text-ink/55"
                  />
                  {unsentError && <p className="text-care text-sm font-medium">{unsentError}</p>}
                  {unsentSaved && <p className="text-teal text-sm font-medium">{t("support.savedNote")}</p>}
                  <div className="flex flex-wrap gap-2 items-center">
                    <button
                      type="button"
                      onClick={saveUnsentToJournal}
                      className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink font-medium"
                    >
                      {t("support.savePrivate")}
                    </button>
                    <LeafButton
                      type="button"
                      onClick={makeUnsentCalmer}
                      disabled={unsentLoading}
                    >
                      {unsentLoading ? <SmoothLoader inline label={t("app.loading")} /> : t("support.makeCalmer")}
                    </LeafButton>
                  </div>
                  {unsentCalmer && (
                    <div className="skeuo-inset rounded-xl p-4 flex flex-col gap-2">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-heading font-bold">{t("rewrite.result")}</h3>
                        <CopyButton text={unsentCalmer.better} />
                      </div>
                      <p className="whitespace-pre-wrap">{unsentCalmer.better}</p>
                      {unsentCalmer.tip && <p className="text-sm text-ink/80">{unsentCalmer.tip}</p>}
                    </div>
                  )}
                  </section>
                )}

              {/* 3. Urge timer */}
              {tab === "urge" && (
                <section className="skeuo-card rounded-xl p-6 flex flex-col items-center gap-4">
                  <h2 className="font-heading font-bold text-lg text-center">{t("support.urgeTitle")}</h2>
                  <p className="text-sm text-center text-ink/80">{t("support.urgeSubtitle")}</p>
                  {urgeRunning ? (
                    <PauseRing seconds={600} label={t("pause.label")} />
                  ) : (
                    <LeafButton type="button" onClick={() => setUrgeRunning(true)}>
                      {t("support.urgeStart")}
                    </LeafButton>
                  )}
                </section>
              )}

                {/* 4. First 30 minutes guide */}
                {tab === "guide" && (
                  <section className="flex flex-col gap-3">
                    <h2 className="font-heading font-bold text-lg">{t("support.guideTitle")}</h2>
                    <ol className="flex flex-col gap-2.5">
                      {Array.isArray(guideSteps) &&
                        guideSteps.map((step, i) => (
                          <li key={i} className="skeuo-card skeuo-card-hover rounded-xl p-4 flex gap-3">
                            <span className="font-heading font-bold text-teal">{i + 1}.</span>
                            <span>{step}</span>
                          </li>
                        ))}
                    </ol>
                  </section>
                )}

                {/* 5. 7-day healing path (interactive 3D swipe cards) */}
                {tab === "path" && (
                  <section className="skeuo-inset flex flex-col gap-4 rounded-xl p-4 sm:p-6">
                    <div className="text-center">
                      <h2 className="font-heading font-bold text-lg">{t("support.pathTitle")}</h2>
                      <p className="text-sm text-ink/75 mt-0.5">{t("support.pathSwipeHint")}</p>
                    </div>
                    <CardSwipe
                      items={pathCards}
                      prevLabel={t("support.pathPrev")}
                      nextLabel={t("support.pathNext")}
                      onAction={handleCardAction}
                    />
                  </section>
                )}
              </motion.div>
          </AnimatePresence>
        )}
      </div>
    </PageShell>
  );
}
