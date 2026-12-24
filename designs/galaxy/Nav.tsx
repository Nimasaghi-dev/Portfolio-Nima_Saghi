"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { galaxyNav as nav, socials } from "@/data/portfolio";
import { useActiveSection, useScrolled, useBodyScrollLock } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { Logo } from "@/designs/galaxy/ui/Logo";
import { DesignSwitch } from "@/components/DesignSwitch";
import { SectionRibbon } from "@/designs/galaxy/ui/SectionRibbon";

// "top" (the hero) is observed too, so no link stays lit back at the top.
const navIds = ["top", ...nav.map((n) => n.id)];

export function Nav() {
  const scrolled = useScrolled(24);
  const active = useActiveSection(navIds);
  const [open, setOpen] = useState(false);
  // Portal target exists only on the client; false during SSR + hydration.
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled
          ? "border-b border-line-soft bg-bg/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <nav
        aria-label="Primary"
        className={cn(
          "mx-auto flex max-w-6xl items-center justify-between px-gutter transition-[height] duration-300",
          scrolled ? "h-16" : "h-20",
        )}
      >
        <Logo />

        <ul className="hidden items-center gap-8 lg:flex">
          {nav.map((item) => {
            const isActive = active === item.id;
            return (
              <li key={item.id} className="relative">
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative inline-block py-2 text-sm tracking-wide transition-colors",
                    isActive ? "text-fg" : "text-muted hover:text-fg",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-accent"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 32,
                      }}
                    />
                  )}
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>

        <DesignSwitch
          current="galaxy"
          className="hidden lg:flex items-center gap-1 rounded-full border border-line p-1"
          linkClassName="rounded-full px-3 py-1 text-xs tracking-wide transition-colors"
          activeClassName="bg-accent text-bg"
          inactiveClassName="text-muted hover:text-fg"
        />

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="btn-icon text-fg hover:text-secondary-bright lg:hidden"
        >
          <Menu className="size-5" />
        </button>
      </nav>

      {/* Portaled to <body>: the header's backdrop-filter would otherwise
          clip this fixed overlay to the header box. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-50 lg:hidden"
                initial="closed"
                animate="open"
                exit="closed"
              >
                <motion.button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  variants={{ open: { opacity: 1 }, closed: { opacity: 0 } }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                />
                <motion.div
                  id="mobile-menu"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Menu"
                  variants={{ open: { x: 0 }, closed: { x: "100%" } }}
                  transition={{ type: "spring", stiffness: 320, damping: 34 }}
                  className="absolute right-0 top-0 isolate flex h-full w-[80%] max-w-xs flex-col overflow-hidden border-l border-line bg-surface p-6"
                >
                  {/* Same language as the page: faint grid, soft glow, the ribbon */}
                  <div
                    aria-hidden
                    className="bg-grid pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,#000,transparent_85%)]"
                  />
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-[radial-gradient(closest-side,rgb(169_200_255/0.12),transparent)]"
                  />
                  <SectionRibbon side="right" className="w-full opacity-45" />

                  <div className="flex items-center justify-between">
                    <Logo />
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      aria-label="Close menu"
                      className="btn-icon text-fg hover:text-secondary-bright"
                    >
                      <X className="size-5" />
                    </button>
                  </div>

                  <ul className="mt-10 flex flex-col gap-1">
                    {nav.map((item, i) => (
                      <motion.li
                        key={item.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.08 + i * 0.05 }}
                      >
                        <a
                          href={`#${item.id}`}
                          onClick={() => setOpen(false)}
                          aria-current={active === item.id ? "true" : undefined}
                          className={cn(
                            "group relative flex items-center overflow-hidden px-5 py-3.5 text-lg tracking-wide transition-[color,transform] duration-300 hover:translate-x-1 focus-visible:translate-x-1 active:translate-x-1",
                            active === item.id
                              ? "text-fg"
                              : "text-muted hover:text-fg focus-visible:text-fg active:text-fg",
                          )}
                        >
                          {item.label}
                        </a>
                      </motion.li>
                    ))}
                  </ul>

                  <DesignSwitch
                    current="galaxy"
                    className="mt-auto flex self-start items-center gap-1 rounded-full border border-line p-1"
                    linkClassName="rounded-full px-3 py-1 text-xs tracking-wide transition-colors"
                    activeClassName="bg-accent text-bg"
                    inactiveClassName="text-muted hover:text-fg"
                  />

                  <div className="flex gap-2 pt-6">
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}
                        className="btn-icon"
                      >
                        <s.icon className="size-4" style={{ color: s.color }} />
                      </a>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </header>
  );
}
