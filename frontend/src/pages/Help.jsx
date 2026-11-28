import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import PageShell from "../components/PageShell";
import LeafButton from "../components/LeafButton";
import AnimatedSessionBox from "../components/AnimatedSessionBox";
import { get } from "../api";
import {
  addComfortPerson,
  deleteComfortPerson,
  loadComfortPeople,
} from "../comfortPeopleStorage";

const FALLBACK_HELPLINES = {
  emergency: { name: "Emergency", number: "112" },
  list: [
    { name: "Tele-MANAS (free, 24x7, many languages)", number: "14416", alt: "1-800-891-4416" },
    { name: "DISHA (Kerala health helpline)", number: "1056" },
  ],
  last_checked: "2026-11-28",
};

export default function Help() {
  const { t, i18n } = useTranslation();
  const [info, setInfo] = useState({ message: "", helplines: FALLBACK_HELPLINES });

  // Comfort people state (stored privately in localStorage)
  const [people, setPeople] = useState(() => loadComfortPeople());
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [insta, setInsta] = useState("");
  const [email, setEmail] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;
    get("/helplines")
      .then((data) => {
        if (active && data?.helplines) setInfo(data);
      })
      .catch(() => {
        // Fallback static numbers remain visible even offline
      });
    return () => {
      active = false;
    };
  }, [i18n.language]);

  function handleAddPerson(e) {
    e.preventDefault();
    if (!name.trim() || (!phone.trim() && !insta.trim() && !email.trim())) {
      setFormError(t("help.comfortError"));
      return;
    }
    setFormError("");
    setPeople(addComfortPerson({ name, phone, insta, email }));
    setName("");
    setPhone("");
    setInsta("");
    setEmail("");
  }

  function handleRemovePerson(id) {
    setPeople(deleteComfortPerson(id));
  }

  const { helplines, message } = info;

  return (
    <PageShell title={t("help.now")}>
      <p className="text-base max-w-[65ch]">{message || t("help.intro")}</p>

      <div className="grid gap-3 md:grid-cols-2">
        <AnimatedSessionBox
          href={`tel:${helplines.emergency.number}`}
          variant="cobalt"
          className="md:col-span-2"
          label={`${helplines.emergency.name}: ${helplines.emergency.number}`}
          trailing="📞"
        />

        {helplines.list.map((h) => (
          <AnimatedSessionBox
            key={h.number}
            href={`tel:${h.number}`}
            label={`${h.name}: ${h.number}`}
            subtitle={h.alt ? t("help.alt", { alt: h.alt }) : undefined}
            trailing="📞"
          />
        ))}
      </div>

      {helplines.last_checked && (
        <p className="text-xs text-ink/70">
          {t("help.lastChecked", { date: helplines.last_checked })}
        </p>
      )}

      {/* Comfort people section */}
      <section className="flex flex-col gap-4 mt-2">
        <div>
          <h2 className="font-heading font-bold text-xl">{t("help.comfortTitle")}</h2>
          <p className="text-sm text-ink/80">{t("help.comfortSubtitle")}</p>
        </div>

        <div className="lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start flex flex-col gap-4">
          <form
            onSubmit={handleAddPerson}
            className="lg:col-span-5 skeuo-card rounded-xl p-5 flex flex-col gap-3"
          >
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">{t("help.comfortName")}</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("help.comfortNamePlaceholder")}
                maxLength={80}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">{t("help.comfortPhone")}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={t("help.comfortPhonePlaceholder")}
                maxLength={30}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">{t("help.comfortInsta")}</span>
              <input
                type="text"
                value={insta}
                onChange={(e) => setInsta(e.target.value)}
                placeholder={t("help.comfortInstaPlaceholder")}
                maxLength={60}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium">{t("help.comfortEmail")}</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("help.comfortEmailPlaceholder")}
                maxLength={120}
                className="skeuo-inset min-h-[48px] w-full rounded-xl px-4 text-ink placeholder:text-ink/50"
              />
            </label>

            {formError && <p className="text-care text-sm font-medium">{formError}</p>}

            <LeafButton
              type="submit"
              className="self-start mt-1"
            >
              {t("help.comfortAdd")}
            </LeafButton>
          </form>

          <div className="lg:col-span-7 flex flex-col gap-3">
            {people.length === 0 ? (
              <p className="skeuo-card rounded-xl p-4 text-sm text-ink/75">
                {t("help.comfortEmpty")}
              </p>
            ) : (
              people.map((person) => (
                <article
                  key={person.id}
                  className="skeuo-card skeuo-card-hover rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading font-bold text-lg text-ink">{person.name}</h3>
                    <button
                      type="button"
                      onClick={() => handleRemovePerson(person.id)}
                      className="skeuo-btn-cream min-h-[40px] px-3 rounded-xl text-xs font-medium text-care"
                    >
                      {t("help.comfortRemove")}
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {person.phone && (
                      <a
                        href={`tel:${person.phone}`}
                        className="skeuo-btn-navy min-h-[44px] px-4 rounded-xl text-white text-sm font-medium inline-flex items-center gap-1.5"
                      >
                        <span>{t("help.comfortCall")}:</span>
                        <span>{person.phone}</span>
                      </a>
                    )}
                    {person.insta && (
                      <a
                        href={`https://instagram.com/${encodeURIComponent(person.insta)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="skeuo-btn-coral min-h-[44px] px-4 rounded-xl text-sm font-medium inline-flex items-center gap-1.5"
                      >
                        <span>{t("help.comfortInstaBtn")}:</span>
                        <span>@{person.insta}</span>
                      </a>
                    )}
                    {person.email && (
                      <a
                        href={`mailto:${person.email}`}
                        className="skeuo-btn-cream min-h-[44px] px-4 rounded-xl text-ink text-sm font-medium inline-flex items-center gap-1.5"
                      >
                        <span>{t("help.comfortMailBtn")}:</span>
                        <span>{person.email}</span>
                      </a>
                    )}
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 mt-2">
        <section className="skeuo-card skeuo-card-hover rounded-xl p-4 flex flex-col gap-2">
          <h2 className="font-heading font-bold text-base">{t("app.notTherapistTitle")}</h2>
          <p className="text-sm">{t("app.notTherapist")}</p>
        </section>

        <section className="skeuo-card skeuo-card-hover rounded-xl p-4 flex flex-col gap-2">
          <h2 className="font-heading font-bold text-base">{t("help.privacyTitle")}</h2>
          <p className="text-sm">{t("help.privacyBody")}</p>
          <p className="text-sm text-ink/80">{t("app.aiPrivacy")}</p>
        </section>
      </div>
    </PageShell>
  );
}
