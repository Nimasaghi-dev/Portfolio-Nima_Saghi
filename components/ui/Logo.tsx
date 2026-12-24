import { site } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/** Monogram in a ring, plus the name set in the wide techno face. */
export function Logo({ className }: { className?: string }) {
  return (
    <a
      href="#top"
      aria-label={`${site.name}, back to top`}
      className={cn("inline-flex items-center gap-3 text-fg", className)}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="square"
        className="size-6 flex-none"
      >
        <circle cx="12" cy="12" r="10.3" />
        <path d="M8.4 16.2V7.8l7.2 8.4V7.8" />
      </svg>
      <span className="font-display text-[0.95rem] font-medium uppercase leading-none tracking-[0.04em]">
        {site.name}
      </span>
    </a>
  );
}
