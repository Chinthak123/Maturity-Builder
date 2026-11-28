import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export default function DiscreteTabs({
  tabs = [],
  value,
  defaultTab,
  onTabChange,
  compact = false,
  wrap = false,
  className = "",
}) {
  const [internalTab, setInternalTab] = useState(defaultTab || tabs[0]?.id);
  const [shine, setShine] = useState(false);
  const reducedMotion = useReducedMotion();

  const activeTab = value !== undefined ? value : internalTab;

  function handleTabClick(tabId) {
    if (value === undefined) setInternalTab(tabId);
    onTabChange?.(tabId);
  }

  useEffect(() => {
    if (reducedMotion) return;
    setShine(false);
    const timer = setTimeout(() => setShine(true), 450);
    return () => {
      clearTimeout(timer);
      setShine(false);
    };
  }, [activeTab, reducedMotion]);

  return (
    <motion.div
      layout={!reducedMotion}
      className={`skeuo-inset mx-auto flex w-fit max-w-full items-center justify-center gap-1.5 p-1.5 overflow-hidden ${
        wrap ? "flex-wrap rounded-2xl" : "flex-nowrap rounded-full"
      } ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => handleTabClick(tab.id)}
            aria-label={tab.label}
            aria-pressed={isActive}
            className="relative focus-visible:outline-none shrink-0"
          >
            <motion.div
              layout={reducedMotion ? false : "position"}
              transition={
                reducedMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 210, damping: 18, mass: 1 }
              }
              className="flex items-center justify-center"
            >
              <div
                className={`flex items-center justify-center rounded-full transition-all ${
                  compact ? "h-11 px-2.5" : "h-12 px-3"
                } ${
                  isActive
                    ? "skeuo-card border-coral/50 px-3.5"
                    : "skeuo-btn-cream"
                }`}
              >
                <motion.div
                  className={`flex items-center justify-center transition-colors duration-300 ${
                    isActive ? tab.activeColor || "text-teal" : "text-ink/80"
                  }`}
                >
                  {tab.icon}
                </motion.div>

                <motion.span
                  initial={false}
                  animate={{
                    width: isActive ? "auto" : 0,
                    opacity: isActive ? 1 : 0,
                    marginLeft: isActive ? 8 : 0,
                  }}
                  transition={reducedMotion ? { duration: 0 } : { duration: 0.25 }}
                  className={`relative overflow-hidden whitespace-nowrap font-heading font-bold transition-colors duration-300 ${
                    compact ? "text-xs sm:text-sm" : "text-sm sm:text-base"
                  } ${isActive ? tab.activeColor || "text-teal" : "text-ink"}`}
                >
                  {tab.label}

                  <AnimatePresence>
                    {isActive && shine && !reducedMotion && (
                      <motion.span
                        initial={{ left: "-120%" }}
                        animate={{ left: "120%" }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.5, ease: "linear" }}
                        className="pointer-events-none absolute top-0 bottom-0 w-16 bg-gradient-to-r from-transparent via-white/80 to-transparent"
                      />
                    )}
                  </AnimatePresence>
                </motion.span>
              </div>
            </motion.div>
          </button>
        );
      })}
    </motion.div>
  );
}
