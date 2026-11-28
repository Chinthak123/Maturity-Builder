import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import PageShell from "../components/PageShell";
import DiscreteTabs from "../components/DiscreteTabs";
import HamsterLoader from "../components/HamsterLoader";
import LeafButton from "../components/LeafButton";
import { TrackIcon } from "../components/AppIcons";
import { deviceId, get, post } from "../api";

const TRACKS = ["communication", "anger", "emotions", "work", "relationships", "actions"];
const TRACK_COLORS = {
  communication: "text-teal",
  anger: "text-coral",
  emotions: "text-coral",
  work: "text-teal",
  relationships: "text-coral",
  actions: "text-teal",
};

export default function Today() {
  const { t, i18n } = useTranslation();
  const reducedMotion = useReducedMotion();
  const [track, setTrack] = useState("communication");
  const [data, setData] = useState(null);
  const [reflection, setReflection] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const loadLesson = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await get("/lessons/today", { device_id: deviceId(), track });
      setData(res);
    } catch {
      setError(t("error.generic"));
    } finally {
      setLoading(false);
    }
  }, [track, i18n.language, t]);

  useEffect(() => {
    loadLesson();
  }, [loadLesson]);

  async function submitProgress(status) {
    if (!data?.lesson_id) return;
    setSaving(true);
    setError("");
    try {
      await post(`/lessons/${data.lesson_id}/progress`, {
        device_id: deviceId(),
        status,
        reflection: reflection.trim() || null,
      });
      setReflection("");
      setFeedback(t("lesson.savedFeedback"));
      setTimeout(() => setFeedback(""), 2500);
      await loadLesson();
    } catch {
      setError(t("error.generic"));
    } finally {
      setSaving(false);
    }
  }

  const trackTabs = TRACKS.map((tr) => ({
    id: tr,
    label: t(`lesson.tracks.${tr}`),
    activeColor: TRACK_COLORS[tr],
    icon: <TrackIcon id={tr} />,
  }));

  return (
    <PageShell title={t("lesson.today")}>
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <span className="skeuo-btn-coral px-3.5 py-1.5 rounded-xl text-ink font-heading font-bold text-sm">
          {t("lesson.streak", { count: data?.streak ?? 0 })}
        </span>
      </div>

      {/* DiscreteTabs topic session switcher */}
      <div className="flex flex-col items-start gap-2">
        <p className="text-xs font-bold text-ink/75">{t("lesson.trackLabel")}</p>
        <DiscreteTabs
          tabs={trackTabs}
          value={track}
          onTabChange={setTrack}
          wrap
          compact
          className="mx-0"
        />
      </div>

      {error && <p className="text-care text-sm font-medium">{error}</p>}
      {feedback && <p className="text-teal text-sm font-medium">{feedback}</p>}

      {loading ? (
        <div className="skeuo-card rounded-xl py-10 grid place-items-center">
          <HamsterLoader />
        </div>
      ) : data?.finished_track ? (
        <AnimatePresence mode="wait">
          <motion.section
            key={`done-${track}`}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
            className="skeuo-card rounded-xl p-5 max-w-xl"
          >
            <h2 className="font-heading font-bold text-lg">{t("lesson.finishedTitle")}</h2>
            <p className="text-sm mt-1">{t("lesson.finishedBody")}</p>
          </motion.section>
        </AnimatePresence>
      ) : data ? (
        <AnimatePresence mode="wait">
          <motion.section
            key={`${track}-${data.lesson_id}`}
            initial={reducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
            transition={reducedMotion ? { duration: 0 } : { duration: 0.2 }}
            className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5"
          >
            <article className="lg:col-span-7 skeuo-card skeuo-card-hover rounded-xl p-5 flex flex-col gap-3">
              <div className="text-xs font-bold text-teal">
                {t("home.day", { num: data.day_no })}
              </div>
              <h2 className="font-heading font-bold text-xl">{data.title}</h2>
              <p>{data.lesson}</p>

              <div className="grid gap-3 sm:grid-cols-2 mt-1">
                <div className="skeuo-inset rounded-xl p-3.5">
                  <div className="text-xs font-bold text-care">{t("lesson.avoid")}</div>
                  <p className="text-sm mt-1">{data.bad_example}</p>
                </div>

                <div className="skeuo-inset rounded-xl p-3.5">
                  <div className="text-xs font-bold text-teal">{t("lesson.tryThis")}</div>
                  <p className="text-sm mt-1">{data.better_example}</p>
                </div>
              </div>
            </article>

            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="skeuo-btn-coral rounded-xl p-4 text-ink">
                <div className="text-xs font-bold">{t("lesson.todayTask")}</div>
                <p className="font-medium mt-1">{data.task}</p>
              </div>

              <input
                type="text"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                placeholder={t("lesson.reflectionPlaceholder")}
                maxLength={500}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/55"
              />

              <div className="flex flex-wrap gap-2 items-center">
                <LeafButton
                  type="button"
                  disabled={saving}
                  onClick={() => submitProgress("done")}
                >
                  {t("task.done")}
                </LeafButton>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submitProgress("tried")}
                  className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink text-sm font-medium disabled:opacity-60"
                >
                  {t("task.tried")}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => submitProgress("skipped")}
                  className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink/80 text-sm font-medium disabled:opacity-60"
                >
                  {t("task.skip")}
                </button>
              </div>
            </div>
          </motion.section>
        </AnimatePresence>
      ) : null}
    </PageShell>
  );
}
