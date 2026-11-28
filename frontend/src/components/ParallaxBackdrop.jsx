import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";

export default function ParallaxBackdrop({ subtle = false }) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const smoothY = useSpring(scrollY, { stiffness: 120, damping: 24, mass: 0.4 });

  const yOrb1 = useTransform(smoothY, [0, 800], [0, subtle ? -60 : -110]);
  const yOrb2 = useTransform(smoothY, [0, 800], [0, subtle ? 70 : 120]);
  const yOrb3 = useTransform(smoothY, [0, 800], [0, subtle ? -35 : -75]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Top-right soft Coral ambient orb */}
      <motion.div
        style={{ y: reducedMotion ? 0 : yOrb1 }}
        className="absolute -top-24 -right-20 h-80 w-80 rounded-full bg-coral/15 blur-3xl"
      />
      {/* Mid-left soft Navy ambient orb */}
      <motion.div
        style={{ y: reducedMotion ? 0 : yOrb2 }}
        className="absolute top-1/3 -left-24 h-96 w-96 rounded-full bg-teal/10 blur-3xl"
      />
      {/* Bottom-right warm Cream/Coral accent */}
      <motion.div
        style={{ y: reducedMotion ? 0 : yOrb3 }}
        className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-manjal/15 blur-3xl"
      />
    </div>
  );
}
