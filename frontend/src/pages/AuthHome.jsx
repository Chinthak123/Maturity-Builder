import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import LanguageSwitch from "../components/LanguageSwitch";
import ThemeToggle from "../components/ThemeToggle";
import DiscreteTabs from "../components/DiscreteTabs";
import SmoothLoader from "../components/SmoothLoader";
import MidnightSky from "../components/MidnightSky";
import LeafButton from "../components/LeafButton";
import AnimatedSessionBox from "../components/AnimatedSessionBox";
import { post } from "../api";
import { continueAsGuest, saveAuth } from "../auth";

function AuthTabIcon({ mode }) {
  const props = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
  };
  if (mode === "login") {
    return (
      <svg {...props}>
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" x2="3" y1="12" y2="12" />
      </svg>
    );
  }
  return (
    <svg {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <line x1="19" x2="19" y1="8" y2="14" />
      <line x1="22" x2="16" y1="11" y2="11" />
    </svg>
  );
}

export default function AuthHome() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();

  const heroY = useTransform(scrollY, [0, 500], [0, -28]);
  const cardY = useTransform(scrollY, [0, 500], [0, -14]);
  const featureY = useTransform(scrollY, [0, 600], [20, -12]);

  const [mode, setMode] = useState("login"); // login | signup
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError(t("auth.errors.invalid_email"));
      return;
    }
    if (password.length < 6) {
      setError(t("auth.errors.short_password"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "signup" ? "/auth/signup" : "/auth/login";
      const payload =
        mode === "signup"
          ? { email: trimmedEmail, password, name: name.trim() }
          : { email: trimmedEmail, password };
      const data = await post(endpoint, payload);
      saveAuth(data.token, data.user);
      navigate("/");
    } catch (err) {
      const key = err.message;
      if (key === "email_exists" || key === "invalid_credentials" || key === "invalid_email") {
        setError(t(`auth.errors.${key}`));
      } else {
        setError(t("error.generic"));
      }
    } finally {
      setLoading(false);
    }
  }

  function handleGuest() {
    continueAsGuest();
    navigate("/");
  }

  const authTabs = [
    { id: "login", label: t("auth.loginTab"), activeColor: "text-teal", icon: <AuthTabIcon mode="login" /> },
    { id: "signup", label: t("auth.signupTab"), activeColor: "text-coral", icon: <AuthTabIcon mode="signup" /> },
  ];

  const features = t("auth.features", { returnObjects: true }) || [];

  return (
    <div className="relative min-h-screen bg-transparent text-ink overflow-x-hidden">
      <MidnightSky />

      <div className="relative z-10 max-w-5xl mx-auto px-4 md:px-8 pt-5 pb-16 flex flex-col gap-10 md:gap-14">
        {/* Header */}
        <header className="uiverse-session-box !min-h-0 !py-2.5 !px-4 sm:!px-5 flex items-center justify-between gap-3 flex-wrap">
          <div className="border-l-4 border-coral pl-3">
            <div className="font-heading font-bold text-xl text-ink">{t("app.name")}</div>
            <p className="text-xs sm:text-sm text-ink/80">{t("app.tagline")}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <ThemeToggle />
            <LanguageSwitch />
          </div>
        </header>

        {/* Hero + Email Auth Card */}
        <section className="lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center flex flex-col gap-8">
          <motion.div
            style={{ y: reducedMotion ? 0 : heroY }}
            className="lg:col-span-6 flex flex-col gap-4"
          >
            <span className="skeuo-btn-coral self-start px-3.5 py-1 rounded-xl text-xs font-heading font-bold text-ink">
              {t("app.tagline")}
            </span>
            <h1 className="text-3xl md:text-4xl font-bold text-ink leading-tight">
              {t("auth.welcomeTitle")}
            </h1>
            <p className="text-base text-ink/85 max-w-[52ch]">
              {t("auth.welcomeSub")}
            </p>
            <div className="skeuo-card skeuo-card-hover rounded-xl p-4 text-sm text-ink/85 max-w-[52ch]">
              {t("app.notTherapist")}
            </div>
          </motion.div>

          <motion.div
            style={{ y: reducedMotion ? 0 : cardY }}
            className="lg:col-span-6"
          >
            <div className="skeuo-card rounded-[24px] p-5 sm:p-7 flex flex-col gap-5">
              <DiscreteTabs
                tabs={authTabs}
                value={mode}
                onTabChange={(next) => {
                  setMode(next);
                  setError("");
                }}
              />

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === "signup" && (
                  <label className="flex flex-col gap-1.5">
                    <span className="text-sm font-medium">{t("auth.nameLabel")}</span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t("auth.namePlaceholder")}
                      maxLength={80}
                      className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
                    />
                  </label>
                )}

                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">{t("auth.emailLabel")}</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("auth.emailPlaceholder")}
                    maxLength={254}
                    className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-sm font-medium">{t("auth.passwordLabel")}</span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("auth.passwordPlaceholder")}
                    maxLength={128}
                    className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
                  />
                </label>

                {error && <p className="text-care text-sm font-medium">{error}</p>}

                <LeafButton
                  type="submit"
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? (
                    <SmoothLoader inline label={t("app.loading")} />
                  ) : mode === "signup" ? (
                    t("auth.signupBtn")
                  ) : (
                    t("auth.loginBtn")
                  )}
                </LeafButton>
              </form>

              <div className="flex items-center gap-3 text-xs text-ink/60">
                <span className="h-px flex-1 bg-rain/30" />
                <span>{t("auth.orDivider")}</span>
                <span className="h-px flex-1 bg-rain/30" />
              </div>

              <button
                type="button"
                onClick={handleGuest}
                className="skeuo-btn-cream min-h-[48px] px-4 rounded-xl text-ink font-medium w-full"
              >
                {t("auth.guestBtn")}
              </button>
            </div>
          </motion.div>
        </section>

        {/* Parallax Feature Cards with Card Hover Effects */}
        <motion.section
          style={{ y: reducedMotion ? 0 : featureY }}
          className="flex flex-col gap-4"
        >
          <h2 className="text-xl md:text-2xl font-heading font-bold">
            {t("auth.featuresTitle")}
          </h2>
          <div className="grid gap-4 md:grid-cols-3">
            {Array.isArray(features) &&
              features.map((item, i) => (
                <AnimatedSessionBox
                  key={i}
                  interactive
                  label={item.title}
                  subtitle={item.desc}
                  trailing=""
                />
              ))}
          </div>
        </motion.section>
      </div>
    </div>
  );
}
