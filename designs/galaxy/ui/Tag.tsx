import type { ReactNode } from "react";
import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { techColor } from "@/designs/galaxy/lib/tech-colors";

/** Small tech-tag chip. */
export function Tag({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const brand = typeof children === "string" ? techColor(children) : undefined;
  return (
    <span
      style={
        brand
          ? ({
              color: brand,
              borderColor: `color-mix(in oklab, ${brand} 30%, var(--color-line))`,
            } as CSSProperties)
          : undefined
      }
      className={cn(
        "inline-flex items-center rounded-[4px] border border-line bg-elevated px-2.5 py-1 text-xs text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
