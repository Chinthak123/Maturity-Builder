import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import en from "./en.json";
import ml from "./ml.json";
import mlLatn from "./ml-Latn.json";

// 1) the language the user picked before, 2) else guess from the phone's language, 3) else English
const saved = localStorage.getItem("lang");
const guess = navigator.language?.startsWith("ml") ? "ml" : "en";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ml: { translation: ml },
    "ml-Latn": { translation: mlLatn },
  },
  lng: saved || guess,
  // IMPORTANT: if a Manglish text is missing, fall back to English, NOT to Malayalam script.
  fallbackLng: { "ml-Latn": ["en"], default: ["en"] },
  load: "currentOnly",
  interpolation: { escapeValue: false },
});

// Keep <html lang> correct (browser uses it to pick the right Malayalam font shaping)
// and remember the choice.
i18n.on("languageChanged", (lng) => {
  document.documentElement.lang = lng;
  localStorage.setItem("lang", lng);
});
document.documentElement.lang = i18n.language;

export default i18n;
