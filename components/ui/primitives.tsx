"use client";

import { motion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type Theme = "hero" | "dark" | "bone" | "green";

/**
 * A page section. The fixed chrome reads `data-theme`, `data-index` and
 * `data-label` off whichever section crosses the middle of the viewport.
 */
export function Section({
  id,
  theme,
  index,
  label,
  className,
  children,
}: {
  id: string;
  theme: Theme;
  /** Two-digit number shown in the corner indicator, e.g. "02". */
  index: string;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-section
      data-theme={theme}
      data-index={index}
      data-label={label}
      className={cn("relative z-10", className)}
    >
      {children}
    </section>
  );
}

/** "(02) Experience" marker that opens a section. */
export function Label({ index, children }: { index: string; children: ReactNode }) {
  return (
    <p className="label">
      <b>({index})</b>
      {children}
    </p>
  );
}

/** One line of a heading, rising out of its own mask when scrolled into view. */
export function Line({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={cn("block overflow-hidden pb-[0.12em] -mb-[0.12em]", className)}>
      <motion.span
        className="block"
        initial={{ y: "108%" }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: "0px 0px -12% 0px" }}
        transition={{ duration: 0.95, delay, ease: [0.16, 1, 0.3, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/** Rounded call-to-action link. */
export function Pill({
  variant = "solid",
  className,
  children,
  ...props
}: ComponentProps<"a"> & { variant?: "solid" | "outline" }) {
  return (
    <a
      {...props}
      className={cn(
        "inline-flex min-w-[12.5rem] items-center justify-center gap-2 rounded-full border px-7 py-4 text-sm font-medium tracking-[-0.01em] transition-[background-color,border-color,color,box-shadow,transform] duration-300 active:scale-[0.98]",
        variant === "solid"
          ? "border-accent bg-accent text-bg shadow-[0_0_34px_-8px_var(--accent)] hover:shadow-[0_0_44px_-2px_var(--accent)]"
          : "border-fg/20 text-fg hover:border-fg/70",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Text set on a circle, turning slowly around a dot. */
export function RotatingBadge({ text, className }: { text: string; className?: string }) {
  return (
    <div aria-hidden className={cn("relative size-32", className)}>
      <svg viewBox="0 0 120 120" className="spin-slow size-full overflow-visible">
        <defs>
          <path id="badge-circle" d="M60 60m-46 0a46 46 0 1 1 92 0a46 46 0 1 1 -92 0" />
        </defs>
        <text
          fill="currentColor"
          fontSize="9.5"
          fontWeight="600"
          letterSpacing="3.1"
          style={{ textTransform: "uppercase" }}
        >
          <textPath href="#badge-circle">{text}</textPath>
        </text>
      </svg>
      <span className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-current" />
    </div>
  );
}
