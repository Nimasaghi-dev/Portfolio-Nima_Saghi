"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { nav, site, socials } from "@/data/portfolio";
import { useBodyScrollLock } from "@/lib/hooks";
import { Logo } from "@/designs/signal/ui/Logo";
import { DesignSwitch } from "@/components/DesignSwitch";

type Active = { id: string; index: string; label: string };

/** External profiles shown next to the menu button. */
const quickLinks = socials.filter((s) => s.href.startsWith("http"));

/**
 * Everything that stays put while the page scrolls: header, menu overlay,
 * section indicator, scroll progress, guide lines, grain and the crosshair.
 * It also owns the page theme, switching it to match the section in view.
 */
export function Chrome() {
  const [active, setActive] = useState<Active>({ id: "top", index: "", label: "" });
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);

  useBodyScrollLock(open);

  // Theme + indicator follow whichever section crosses the middle of the viewport.
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("[data-section]");
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          document.documentElement.dataset.theme = el.dataset.theme ?? "dark";
          setActive({
            id: el.id,
            index: el.dataset.index ?? "",
            label: el.dataset.label ?? "",
          });
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    setOpen(false);
    menuButton.current?.focus();
  }

  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });

  return (
    <>
      <div aria-hidden className="guides" />
      <div aria-hidden className="grain" />
      <Crosshair />

      <header className="chrome pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-[clamp(1.25rem,3.4vw,3rem)] py-5 md:py-7">
        <Logo className="pointer-events-auto" />
        <div className="pointer-events-auto flex items-center gap-8">
          <DesignSwitch
            current="signal"
            className="hidden md:flex items-center rounded-full border border-fg/25 p-[3px]"
            linkClassName="tagline rounded-full px-3 py-1.5 font-semibold tracking-[0.06em] transition-colors"
            activeClassName="bg-fg text-bg"
            inactiveClassName="text-fg hover:bg-fg/15"
          />
          <nav aria-label="Profiles" className="hidden items-center gap-8 lg:flex">
            {quickLinks.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noreferrer"
                className="tagline inline-flex items-center gap-1 font-semibold tracking-[0.06em] text-fg transition-opacity hover:opacity-60"
              >
                {s.label}
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            ))}
          </nav>
          <button
            ref={menuButton}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen(true)}
            className="group inline-flex items-center gap-4 rounded-full bg-fg px-5 py-3.5 text-xs font-semibold uppercase leading-none tracking-[0.08em] text-bg"
          >
            Menu
            <span aria-hidden className="grid gap-[3px]">
              <span className="block h-px w-4 bg-current transition-transform duration-300 group-hover:translate-x-0.5" />
              <span className="block h-px w-4 bg-current transition-transform duration-300 group-hover:-translate-x-0.5" />
            </span>
          </button>
        </div>
      </header>

      {/* Section indicator, bottom left. Hidden over the hero, which has its own footer row. */}
      <div
        aria-hidden
        className="label pointer-events-none fixed bottom-5 left-[clamp(1.25rem,2.3vw,2rem)] z-40 hidden items-center gap-4 transition-opacity duration-500 md:flex"
        style={{ opacity: active.index ? 1 : 0 }}
      >
        <span className="size-1 rounded-full bg-accent" />
        <span>
          {active.index} / {active.label}
        </span>
      </div>

      {/* Scroll progress, right edge. */}
      <div
        aria-hidden
        className="pointer-events-none fixed right-[clamp(0.75rem,1.7vw,1.5rem)] top-1/2 z-40 hidden h-[28vh] w-px -translate-y-1/2 bg-fg/10 transition-opacity duration-500 md:block"
        style={{ opacity: active.index ? 1 : 0 }}
      >
        <motion.div className="size-full origin-top bg-accent" style={{ scaleY: progress }} />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            className="fixed inset-0 z-[100] flex flex-col bg-ink/92 text-[#ededed] backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
          >
            <div className="flex items-center justify-between px-[clamp(1.25rem,2.3vw,2rem)] py-4">
              <p className="label !text-[#ededed]/50">Navigate</p>
              <DesignSwitch
                current="signal"
                className="flex items-center rounded-full border border-[#ededed]/25 p-[3px] md:hidden"
                linkClassName="tagline rounded-full px-3 py-1.5 font-semibold tracking-[0.06em] transition-colors"
                activeClassName="bg-[#ededed] text-[#030303]"
                inactiveClassName="text-[#ededed] hover:bg-[#ededed]/15"
              />
              <button
                type="button"
                onClick={close}
                className="tagline inline-flex items-center gap-2 rounded-full border border-[#ededed]/25 px-4 py-2 font-semibold transition-colors hover:border-[#ededed]/70"
              >
                Close
                <X aria-hidden className="size-3.5" />
              </button>
            </div>

            <nav aria-label="Sections" className="flex flex-1 items-center overflow-y-auto px-[clamp(1.5rem,8vw,7.5rem)]">
              <ul className="py-6">
                {nav.map((item, i) => (
                  <li key={item.id} className="overflow-hidden">
                    <motion.a
                      ref={i === 0 ? firstLink : undefined}
                      href={`#${item.id}`}
                      onClick={() => setOpen(false)}
                      className="group flex items-baseline gap-5 py-1 text-[clamp(2.6rem,6.4vw,5.6rem)] font-medium leading-[1.02] tracking-[-0.055em] text-[#ededed]/75 transition-colors duration-300 hover:text-[#1edc5a] focus-visible:text-[#1edc5a]"
                      initial={{ y: "105%" }}
                      animate={{ y: 0 }}
                      transition={{ duration: 0.7, delay: 0.05 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <span className="w-5 text-[0.625rem] font-normal tracking-[0.1em] text-[#ededed]/40">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="transition-transform duration-500 ease-out-expo group-hover:translate-x-3">
                        {item.label}
                      </span>
                    </motion.a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="tagline flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-[clamp(1.25rem,2.3vw,2rem)] py-5 text-[#ededed]/50">
              <span>{site.role}</span>
              <a href={`mailto:${site.email}`} className="transition-colors hover:text-[#ededed]">
                {site.email}
              </a>
              <a
                href={site.resumeUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition-colors hover:text-[#ededed]"
              >
                Download CV
                <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/** Small registration cross that trails the pointer on devices that have one. */
function Crosshair() {
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.5 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.5 });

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
      className="pointer-events-none fixed left-0 top-0 z-[120] hidden size-6 -translate-x-1/2 -translate-y-1/2 text-white mix-blend-difference [@media(pointer:fine)]:block"
      style={{ x: sx, y: sy }}
    >
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current [mask-image:linear-gradient(#000_36%,transparent_36%,transparent_64%,#000_64%)]" />
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current [mask-image:linear-gradient(90deg,#000_36%,transparent_36%,transparent_64%,#000_64%)]" />
    </motion.div>
  );
}
