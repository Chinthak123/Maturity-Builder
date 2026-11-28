/*
From Uiverse.io by Nawsome - https://uiverse.io/Nawsome/wet-mayfly-23
MIT License, Copyright (c) Nawsome
*/
import "./HamsterLoader.css";

export default function HamsterLoader({ label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div
        aria-label="Orange and tan hamster running in a metal wheel"
        role="img"
        className="uiverse-wheel-and-hamster"
      >
        <div className="uiverse-wheel" />
        <div className="uiverse-hamster">
          <div className="uiverse-hamster__body">
            <div className="uiverse-hamster__head">
              <div className="uiverse-hamster__ear" />
              <div className="uiverse-hamster__eye" />
              <div className="uiverse-hamster__nose" />
            </div>
            <div className="uiverse-hamster__limb uiverse-hamster__limb--fr" />
            <div className="uiverse-hamster__limb uiverse-hamster__limb--fl" />
            <div className="uiverse-hamster__limb uiverse-hamster__limb--br" />
            <div className="uiverse-hamster__limb uiverse-hamster__limb--bl" />
            <div className="uiverse-hamster__tail" />
          </div>
        </div>
        <div className="uiverse-spoke" />
      </div>
      {label && (
        <p className="font-heading font-bold text-sm text-ink/80">{label}</p>
      )}
    </div>
  );
}
