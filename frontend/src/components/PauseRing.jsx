import { useEffect, useState } from "react";

// Clean flat coral ring that fills while the user waits.
// Used for: Wait 10 minutes, Angry Text Cooler, Urge timer, Recovery step 1.
export default function PauseRing({ seconds = 600, onDone, label = "Wait timer" }) {
  const [endAt] = useState(() => Date.now() + seconds * 1000);
  const [left, setLeft] = useState(seconds);

  useEffect(() => {
    const id = setInterval(() => {
      const l = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      setLeft(l);
      if (l === 0) {
        clearInterval(id);
        onDone?.();
      }
    }, 500);
    return () => clearInterval(id);
  }, [endAt, onDone]);

  const R = 90;
  const C = 2 * Math.PI * R;
  const offset = seconds > 0 ? C * (left / seconds) : 0;

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");

  return (
    <div
      className="skeuo-dial relative w-64 h-64 mx-auto rounded-full p-2"
      role="timer"
      aria-label={label}
    >
      <svg viewBox="0 0 200 200" className="-rotate-90 w-full h-full">
        <circle cx="100" cy="100" r={R} fill="none" stroke="var(--mist)" strokeWidth="12" />
        <circle
          cx="100"
          cy="100"
          r={R}
          fill="none"
          stroke="var(--manjal)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={offset}
          className="ring-move"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-4xl font-heading font-bold text-ink">
        {mm}:{ss}
      </div>
    </div>
  );
}
