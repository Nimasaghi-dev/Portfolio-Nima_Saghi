"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { inView, reveal, staggerParent, type RevealFrom } from "@/designs/galaxy/lib/motion";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
  /** Seconds to wait before animating in. */
  delay?: number;
  /** Direction to enter from. Defaults to rising from below. */
  from?: RevealFrom;
  as?: "div" | "li" | "span";
};

/** Single element that fades and moves into view once on scroll. */
export function Reveal({ children, className, delay = 0, from = "up", as = "div" }: RevealProps) {
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={className}
      variants={reveal(from)}
      initial="hidden"
      whileInView="show"
      viewport={inView}
      transition={{ delay }}
    >
      {children}
    </MotionTag>
  );
}

type RevealGroupProps = {
  children: ReactNode;
  className?: string;
  stagger?: number;
  delay?: number;
};

/**
 * Parent that staggers `RevealItem` children into view. Combine:
 *   <RevealGroup><RevealItem from="left"/>…</RevealGroup>
 */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  delay = 0,
}: RevealGroupProps) {
  return (
    <motion.div
      className={className}
      variants={staggerParent(stagger, delay)}
      initial="hidden"
      whileInView="show"
      viewport={inView}
    >
      {children}
    </motion.div>
  );
}

/** Child of RevealGroup. Inherits the parent's stagger timing; `from` sets its own direction. */
export function RevealItem({
  children,
  className,
  from = "up",
}: {
  children: ReactNode;
  className?: string;
  from?: RevealFrom;
}) {
  return (
    <motion.div variants={reveal(from)} className={cn(className)}>
      {children}
    </motion.div>
  );
}
