"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from "motion/react";
import { galaxyNav, site } from "@/data/portfolio";
import { DesignSwitch } from "@/components/DesignSwitch";
import { cn } from "@/lib/utils";

/** Black bar with the wordmark, one direct action, and a drop-down of sections. */
export function Header() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 bg-black py-3 text-white">
      <div className="g-wrap flex items-center justify-between">
        <a
          href="#top"
          aria-label={`${site.name}, back to top`}
          className="font-display text-2xl font-bold uppercase leading-none tracking-[0.02em]"
        >
          {site.name.split(" ")[0]}
          <span className="ml-1.5 font-light">{site.name.split(" ").slice(1).join(" ")}</span>
        </a>

        <div className="flex items-center gap-5 sm:gap-8">
          <a href="#contact" className="hidden text-lg transition-colors hover:text-ember sm:block">
            Let&apos;s talk
          </a>
          <DesignSwitch
            current="galaxy"
            className="flex items-center gap-3 text-base"
            linkClassName="transition-colors"
            activeClassName="text-white underline decoration-ember decoration-2 underline-offset-[6px]"
            inactiveClassName="text-white/55 hover:text-white"
          />
          <div className="relative">
            <button
              ref={button}
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="galaxy-menu"
              onClick={() => setOpen((v) => !v)}
              className="relative z-10 grid size-7 place-items-center"
            >
              {/* White disc that grows behind the burger while the menu is open. */}
              <span
                aria-hidden
                className={cn(
                  "absolute left-1/2 top-1/2 -z-10 size-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-transform duration-500 ease-out",
                  open ? "scale-100" : "scale-0",
                )}
              />
              <span aria-hidden className={cn("grid gap-[5px] transition-colors", open ? "text-black" : "text-white")}>
                <span className="block h-[2.5px] w-5 bg-current" />
                <span className="block h-[2.5px] w-5 bg-current" />
                <span className="block h-[2.5px] w-5 bg-current" />
              </span>
            </button>

            <AnimatePresence>
              {open && (
                <motion.nav
                  id="galaxy-menu"
                  aria-label="Sections"
                  className="absolute right-0 top-full pt-10"
                  initial="closed"
                  animate="open"
                  exit="closed"
                >
                  <ul className="flex flex-col items-end gap-7 text-lg">
                    {[{ id: "top", label: "Home" }, ...galaxyNav].map((item, i) => (
                      <motion.li
                        key={item.id}
                        variants={{ open: { opacity: 1, x: 0 }, closed: { opacity: 0, x: 24 } }}
                        transition={{ duration: 0.35, delay: i * 0.05 }}
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={() => setOpen(false)}
                          className="whitespace-nowrap [text-shadow:0_0_12px_#000] transition-colors hover:text-ember"
                        >
                          {item.label}
                        </a>
                      </motion.li>
                    ))}
                  </ul>
                </motion.nav>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </header>
  );
}

/** Content that rises into place the first time it is scrolled into view. */
export function Rise({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** A sentence that fills in word by word as it crosses the screen. */
export function ScrollSentence({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.9", "end 0.45"] });
  const words = text.split(/\s+/);

  return (
    <p ref={ref} className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {word}
          </Word>
        ))}
      </span>
    </p>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.12, 1]);
  const y = useTransform(progress, range, ["0.35em", "0em"]);
  return (
    <>
      <motion.span className="inline-block" style={{ opacity, y }}>
        {children}
      </motion.span>{" "}
    </>
  );
}

/** Soft disc with a bright centre that trails the pointer. */
export function Cursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 180, damping: 24, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 180, damping: 24, mass: 0.6 });

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [x, y]);

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-50 hidden size-[4.5rem] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/15 [@media(pointer:fine)]:grid"
      style={{ x: sx, y: sy }}
    >
      <span className="size-3.5 rounded-full bg-white" />
    </motion.div>
  );
}
