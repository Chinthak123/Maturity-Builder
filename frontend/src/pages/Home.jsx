import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import FirstOpenNotice from "../components/FirstOpenNotice";
import AnimatedSessionBox from "../components/AnimatedSessionBox";
import RetroTvCard from "../components/RetroTvCard";
import { deviceId, get } from "../api";

const ACTIONS = [
  { to: "/rewrite", labelKey: "home.message", subKey: "home.messageSub" },
  { to: "/cool", labelKey: "home.angry", subKey: "home.angrySub" },
  { to: "/support", labelKey: "home.sad", subKey: "home.sadSub" },
  { to: "/decide", labelKey: "home.about", subKey: "home.aboutSub" },
  { to: "/recover", labelKey: "home.mistake", subKey: "home.mistakeSub" },
];

export default function Home() {
  const { t, i18n } = useTranslation();
  const [todayInfo, setTodayInfo] = useState(null);

  useEffect(() => {
    let active = true;
    get("/lessons/today", { device_id: deviceId(), track: "communication" })
      .then((data) => {
        if (active) setTodayInfo(data);
      })
      .catch(() => {
        // Keep the link usable even if backend is offline
      });
    return () => {
      active = false;
    };
  }, [i18n.language]);

  return (
    <PageShell>
      <p className="md:hidden text-sm text-ink/80">{t("app.tagline")}</p>

      <FirstOpenNotice />

      <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start flex flex-col gap-5">
        <section className="lg:col-span-7 flex flex-col gap-3">
          <h1 className="text-2xl md:text-3xl font-bold">{t("home.title")}</h1>

          <div className="flex flex-col gap-3.5">
            {ACTIONS.map((item) => (
              <AnimatedSessionBox
                key={item.to}
                to={item.to}
                label={t(item.labelKey)}
                subtitle={t(item.subKey)}
              />
            ))}
          </div>
        </section>

        <aside className="lg:col-span-5 flex flex-col gap-4 lg:pt-11">
          <AnimatedSessionBox
            to="/today"
            variant="lime"
            label={`${t("home.todayRow")}${
              todayInfo && !todayInfo.finished_track && todayInfo.day_no
                ? ` · ${t("home.day", { num: todayInfo.day_no })}`
                : ""
            }`}
            subtitle={todayInfo?.title}
            trailing="▶"
          />

          <AnimatedSessionBox
            to="/help"
            label={t("help.now")}
            subtitle={t("help.intro")}
            className="hidden lg:flex"
          />

          <RetroTvCard className="mt-1" />
        </aside>
      </div>
    </PageShell>
  );
}
