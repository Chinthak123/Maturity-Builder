/*
From Uiverse.io by alexruix - https://uiverse.io/alexruix/splendid-liger-23
MIT License, Copyright (c) alexruix (Alex Ruiz)
*/
import { useEffect, useState } from "react";
import { getTheme, subscribeTheme, toggleTheme } from "../theme";
import "./ThemeToggle.css";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(() => getTheme());

  useEffect(() => {
    return subscribeTheme(() => setTheme(getTheme()));
  }, []);

  const isDark = theme === "dark";

  return (
    <label
      className="uiverse-theme-switch"
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <input
        type="checkbox"
        checked={!isDark}
        onChange={toggleTheme}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      />
      <span className="uiverse-theme-slider" />
    </label>
  );
}
