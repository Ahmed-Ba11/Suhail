"use client";
/**
 * Motion root: Motion's `m` components with features loaded lazily (off the first-load bundle),
 * reduced motion from the user's setting, and the system spring as the default transition.
 */
import { LazyMotion, MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { motion } from "./index";

const features = () => import("./features").then((r) => r.default);

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={features} strict>
      <MotionConfig reducedMotion="user" transition={motion.springs.ui}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
