/*
 * From Uiverse.io by Praashoo7 - https://uiverse.io/Praashoo7/fat-horse-65
 * MIT License, Copyright (c) Praashoo7 (Prashant)
 * Adapted as a React component (TV only, no 404 background text).
 */
import "./RetroTvCard.css";

export default function RetroTvCard({ className = "" }) {
  const screenText = (
    <span className="uiverse-retro-tv-label">
      Breathe First.<wbr />Type Later
    </span>
  );

  return (
    <div
      className={`uiverse-retro-tv-wrapper ${className}`}
      aria-label="Breathe First.Type Later"
    >
      <div className="uiverse-retro-tv-main">
        <div className="uiverse-retro-tv-antenna">
          <div className="uiverse-retro-tv-antenna-shadow" />
          <div className="uiverse-retro-tv-a1" />
          <div className="uiverse-retro-tv-a1d" />
          <div className="uiverse-retro-tv-a2" />
          <div className="uiverse-retro-tv-a2d" />
        </div>

        <div className="uiverse-retro-tv-body">
          <div>
            <svg
              className="uiverse-retro-tv-curve-svg"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 189.929 189.929"
            >
              <path d="M70.343,70.343c-30.554,30.553-44.806,72.7-39.102,115.635l-29.738,3.951C-5.442,137.659,11.917,86.34,49.129,49.13 C86.34,11.918,137.664-5.445,189.928,1.502l-3.95,29.738C143.041,25.54,100.895,39.789,70.343,70.343z" />
            </svg>
          </div>

          <div className="uiverse-retro-tv-display">
            <div className="uiverse-retro-tv-screen-out">
              <div className="uiverse-retro-tv-screen-out1">
                <div className="uiverse-retro-tv-screen">{screenText}</div>
                <div className="uiverse-retro-tv-screenM">{screenText}</div>
              </div>
            </div>
          </div>

          <div className="uiverse-retro-tv-lines">
            <div className="uiverse-retro-tv-line1" />
            <div className="uiverse-retro-tv-line2" />
            <div className="uiverse-retro-tv-line3" />
          </div>

          <div className="uiverse-retro-tv-controls">
            <div className="uiverse-retro-tv-b1">
              <div />
            </div>
            <div className="uiverse-retro-tv-b2" />
            <div className="uiverse-retro-tv-speakers">
              <div className="uiverse-retro-tv-g1">
                <div className="uiverse-retro-tv-g11" />
                <div className="uiverse-retro-tv-g12" />
                <div className="uiverse-retro-tv-g13" />
              </div>
              <div className="uiverse-retro-tv-g" />
              <div className="uiverse-retro-tv-g" />
            </div>
          </div>
        </div>

        <div className="uiverse-retro-tv-bottom">
          <div className="uiverse-retro-tv-base1" />
          <div className="uiverse-retro-tv-base2" />
          <div className="uiverse-retro-tv-base3" />
        </div>
      </div>
    </div>
  );
}
