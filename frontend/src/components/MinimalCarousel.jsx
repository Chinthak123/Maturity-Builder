import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

function CopyIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
    </svg>
  );
}

function MoreIcon({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
      <circle cx="5" cy="12" r="1" />
    </svg>
  );
}

export default function MinimalCarousel({
  cards = [],
  copyLabel = "Copy",
  copiedLabel = "Copied",
  editLabel = "Edit",
  onCopyClick,
  onCustomizeClick,
}) {
  const [activeId, setActiveId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const reducedMotion = useReducedMotion();

  const activeCard = cards.find((c) => c.id === activeId);
  const secondaryCards = cards.filter((c) => c.id !== activeId);

  function handleBackgroundClick(e) {
    if (e.target === e.currentTarget) setActiveId(null);
  }

  function handleCopy(e, card) {
    e.stopPropagation();
    onCopyClick?.(card);
    setCopiedId(card.id);
    setTimeout(() => setCopiedId(null), 1600);
  }

  const transition = reducedMotion
    ? { duration: 0 }
    : { type: "spring", bounce: 0.2, duration: 0.6 };

  return (
    <div
      className="w-full flex flex-col items-center justify-center select-none"
      onClick={handleBackgroundClick}
    >
      <div className="w-full max-w-[440px]">
        <motion.div layout={!reducedMotion} className="flex flex-col gap-3">
          {/* Expanded Card */}
          <AnimatePresence mode="popLayout">
            {activeCard && (
              <motion.div
                key={activeCard.id}
                layoutId={reducedMotion ? undefined : activeCard.id}
                className={`relative flex w-full flex-col justify-between rounded-[28px] p-5 text-white border border-white/15 shadow-lg ${activeCard.color} min-h-[180px]`}
                transition={transition}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white/15 shrink-0">
                    {activeCard.icon?.(26)}
                  </div>

                  <motion.button
                    initial={reducedMotion ? false : { opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    type="button"
                    onClick={(e) => handleCopy(e, activeCard)}
                    className="flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 font-bold text-xs sm:text-sm whitespace-nowrap hover:bg-white/25 transition-colors min-h-[44px]"
                  >
                    <span>{copiedId === activeCard.id ? copiedLabel : copyLabel}</span>
                    <CopyIcon size={16} />
                  </motion.button>
                </div>

                <div className="flex items-end justify-between gap-3 mt-4">
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-heading font-bold opacity-95 leading-tight">
                      {activeCard.title}
                    </h3>
                    <p className="text-sm sm:text-base font-medium text-white/85 mt-1">
                      {activeCard.value}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onCustomizeClick?.(activeCard);
                    }}
                    className="rounded-full bg-white/25 px-4 py-2 text-sm font-bold hover:bg-white/35 transition-colors shrink-0 min-h-[44px]"
                  >
                    {editLabel}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Grid Layout */}
          <motion.div
            layout={!reducedMotion}
            className={`grid gap-2.5 sm:gap-3 transition-all duration-300 ${
              activeId ? "grid-cols-3" : "grid-cols-2"
            }`}
          >
            {(activeId ? secondaryCards : cards).map((card) => (
              <motion.button
                key={card.id}
                type="button"
                layoutId={reducedMotion ? undefined : card.id}
                whileHover={reducedMotion ? undefined : { y: -3, scale: 1.015 }}
                whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveId(card.id);
                }}
                transition={transition}
                className={`relative flex flex-col justify-between text-left cursor-pointer rounded-[22px] p-3.5 sm:p-4 text-white border border-white/15 shadow-md hover:shadow-xl ${
                  card.color
                } ${activeId ? "h-24 sm:h-28" : "h-32 sm:h-36"}`}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="shrink-0 opacity-95">
                    {card.icon?.(activeId ? 20 : 26)}
                  </span>
                  <span className="rounded-full bg-white/15 p-1">
                    <MoreIcon size={14} />
                  </span>
                </div>

                <div className="mt-1 overflow-hidden w-full">
                  <h4
                    className={`${
                      activeId ? "text-[11px] sm:text-xs" : "text-sm sm:text-base"
                    } font-heading font-bold opacity-95 truncate leading-tight`}
                  >
                    {card.title}
                  </h4>
                  <p
                    className={`${
                      activeId ? "text-[10px] sm:text-xs" : "text-xs sm:text-sm"
                    } font-medium text-white/80 truncate mt-0.5`}
                  >
                    {card.value}
                  </p>
                </div>
              </motion.button>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
