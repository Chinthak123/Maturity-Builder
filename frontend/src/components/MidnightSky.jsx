/*
From Uiverse.io by kiranmayee-abbireddy - https://uiverse.io/kiranmayee-abbireddy/average-insect-70
MIT License, Copyright (c) kiranmayee-abbireddy (Kiranmayee Abbireddy)
*/
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import "./MidnightSky.css";

export default function MidnightSky() {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const moonY = useTransform(scrollY, [0, 800], [0, -45]);
  const starsY = useTransform(scrollY, [0, 800], [0, -20]);

  return (
    <div className="uiverse-midnight-sky" aria-hidden="true">
      <div className="uiverse-sky-canvas">
        <motion.div
          style={{ y: reducedMotion ? 0 : starsY }}
          className="uiverse-stars uiverse-stars-1"
        />
        <motion.div
          style={{ y: reducedMotion ? 0 : starsY }}
          className="uiverse-stars uiverse-stars-2"
        />
        <div className="uiverse-stars uiverse-stars-3" />

        <div className="uiverse-meteor uiverse-m1" />
        <div className="uiverse-meteor uiverse-m2" />
        <div className="uiverse-meteor uiverse-m3" />

        <motion.div
          style={{ y: reducedMotion ? 0 : moonY }}
          className="uiverse-moon"
        />
      </div>
    </div>
  );
}
