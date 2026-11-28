import { useTranslation } from "react-i18next";

// Takes over the whole screen. Big call buttons. No extra text, no AI words.
export default function SafetyScreen({ data, onBack }) {
  const { t } = useTranslation();
  const { message, helplines } = data;
  return (
    <main className="min-h-screen max-w-lg mx-auto p-6 flex flex-col justify-center gap-4 bg-paper text-ink">
      <h1 className="text-2xl md:text-3xl font-bold text-care">{message}</h1>

      {/* tel: links open the phone dialer on tap */}
      <a
        className="min-h-[56px] grid place-items-center rounded-xl bg-teal text-white text-lg px-4 text-center font-medium"
        href={`tel:${helplines.emergency.number}`}
      >
        {helplines.emergency.name}: {helplines.emergency.number}
      </a>

      {helplines.list.map((h) => (
        <a
          key={h.number}
          href={`tel:${h.number}`}
          className="min-h-[56px] grid place-items-center rounded-xl bg-mist text-ink text-lg px-4 py-2 text-center"
        >
          <span>
            {h.name}: <strong>{h.number}</strong>
          </span>
          {h.alt && <span className="text-sm mt-0.5">{t("help.alt", { alt: h.alt })}</span>}
        </a>
      ))}

      <button
        type="button"
        onClick={onBack}
        className="mt-4 underline min-h-[48px] text-ink self-start px-2"
      >
        {t("app.back")}
      </button>
    </main>
  );
}
