import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion } from "motion/react";
import LanguageSwitch from "./LanguageSwitch";
import ThemeToggle from "./ThemeToggle";
import TabBar, { NAV_TABS } from "./TabBar";
import DiscreteTabs from "./DiscreteTabs";
import { NavIcon } from "./AppIcons";
import JournalPattern from "./JournalPattern";
import MidnightSky from "./MidnightSky";
import { getUser, logout } from "../auth";

export default function PageShell({ title, backTo, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const reducedMotion = useReducedMotion();
  const user = getUser();
  const isJournal = location.pathname === "/journal";

  function handleLogout() {
    logout();
    navigate("/");
  }

  const currentTab =
    NAV_TABS.find((tab) => tab.to === location.pathname)?.to || "/";

  const desktopNavItems = NAV_TABS.map((tab) => ({
    id: tab.to,
    label: t(tab.key),
    activeColor: tab.activeColor,
    icon: <NavIcon id={tab.to} />,
  }));

  return (
    <div className="relative min-h-screen text-ink flex flex-col bg-transparent">
      {isJournal ? <JournalPattern /> : <MidnightSky />}

      {/* Transparent Top Navbar (matching Uiverse session glass/shadow style) */}
      <div className="sticky top-2 sm:top-3 z-20 w-full max-w-[540px] md:max-w-5xl mx-auto px-4 md:px-8 pt-2">
        <header className="uiverse-session-box !min-h-0 !py-2.5 !px-3.5 sm:!px-5">
          <div className="flex items-center justify-between gap-2.5 flex-wrap">
            {/* Left: Back button (when on subpage) + Brand */}
            <div className="flex items-center gap-2.5 min-w-0">
              {backTo && (
                <button
                  type="button"
                  onClick={() => navigate(backTo)}
                  aria-label={t("app.back")}
                  className="skeuo-btn-cream min-h-[42px] px-3 rounded-[6px] text-ink font-medium flex items-center gap-1.5 shrink-0"
                >
                  <span aria-hidden="true">←</span>
                  <span className="hidden sm:inline text-xs">{t("app.back")}</span>
                </button>
              )}

              <Link
                to="/"
                className="border-l-4 border-[#1E56F0] dark:border-[#B9FF2C] pl-2.5 font-heading font-bold text-base sm:text-lg text-ink truncate"
              >
                {t("app.name")}
              </Link>
            </div>

            {/* Center: Desktop DiscreteTabs navigation */}
            <nav aria-label="Desktop navigation" className="hidden md:flex items-center">
              <DiscreteTabs
                tabs={desktopNavItems}
                value={currentTab}
                onTabChange={(to) => navigate(to)}
                compact
              />
            </nav>

            {/* Right: Account/Guest action + ThemeToggle + LanguageSwitch */}
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={handleLogout}
                className="skeuo-btn-cream min-h-[42px] px-3 rounded-[6px] text-xs font-medium text-ink flex items-center gap-1.5"
                title={user ? user.email : t("auth.guestBadge")}
              >
                <span className="hidden lg:inline max-w-[110px] truncate opacity-75">
                  {user ? user.name || user.email : t("auth.guestBadge")} ·
                </span>
                <span className="text-coral font-bold">
                  {user ? t("auth.signOut") : t("auth.signIn")}
                </span>
              </button>
              <ThemeToggle />
              <LanguageSwitch />
            </div>
          </div>
        </header>
      </div>

      {/* Main Content */}
      <motion.main
        key={location.pathname}
        initial={reducedMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" }}
        className="relative z-10 w-full max-w-[540px] md:max-w-5xl mx-auto px-4 md:px-8 pb-28 md:pb-12 pt-5 md:pt-7 flex flex-col gap-5"
      >
        {title && <h1 className="text-2xl md:text-3xl font-bold">{title}</h1>}
        {children}
      </motion.main>

      <TabBar />
    </div>
  );
}
