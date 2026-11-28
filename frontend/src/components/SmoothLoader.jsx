import { motion, useReducedMotion } from "motion/react";

export default function SmoothLoader({ label = "Loading...", inline = false }) {
  const reducedMotion = useReducedMotion();

  if (inline) {
    return (
      <span className="inline-flex items-center gap-2.5" role="status" aria-live="polite">
        <span className="relative flex h-4 w-4 items-center justify-center">
          <motion.span
            animate={reducedMotion ? undefined : { rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1.05, ease: "linear" }}
            className="h-4 w-4 rounded-full border-2 border-current border-t-transparent opacity-90"
          />
        </span>
        <span>{label}</span>
      </span>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="skeuo-card inline-flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-ink self-start"
    >
      <div className="relative flex h-7 w-7 items-center justify-center rounded-full">
        <motion.span
          animate={reducedMotion ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="h-6 w-6 rounded-full border-2 border-teal border-t-coral"
        />
        <motion.span
          animate={reducedMotion ? undefined : { scale: [0.8, 1.15, 0.8], opacity: [0.7, 1, 0.7] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: "easeInOut" }}
          className="absolute h-2 w-2 rounded-full bg-coral"
        />
      </div>
      <span>{label}</span>
    </div>
  );
}

export function LessonSkeleton() {
  return (
    <div className="lg:grid lg:grid-cols-12 lg:gap-8 flex flex-col gap-5" aria-busy="true">
      <div className="lg:col-span-7 skeuo-card rounded-xl p-5 flex flex-col gap-3">
        <div className="skeuo-shimmer h-4 w-20 rounded-lg" />
        <div className="skeuo-shimmer h-7 w-2/3 rounded-xl" />
        <div className="skeuo-shimmer h-4 w-full rounded-lg" />
        <div className="skeuo-shimmer h-4 w-5/6 rounded-lg" />
        <div className="grid gap-3 sm:grid-cols-2 mt-2">
          <div className="skeuo-shimmer h-20 rounded-xl" />
          <div className="skeuo-shimmer h-20 rounded-xl" />
        </div>
      </div>
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="skeuo-shimmer h-24 rounded-xl" />
        <div className="skeuo-shimmer h-12 rounded-xl" />
        <div className="grid grid-cols-3 gap-2">
          <div className="skeuo-shimmer h-12 rounded-xl" />
          <div className="skeuo-shimmer h-12 rounded-xl" />
          <div className="skeuo-shimmer h-12 rounded-xl" />
        </div>
      </div>
    </div>
  );
}
