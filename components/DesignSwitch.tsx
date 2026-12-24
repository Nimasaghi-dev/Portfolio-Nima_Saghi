import { designs, type DesignId } from "@/data/portfolio";
import { cn } from "@/lib/utils";

/**
 * Links between the designs of this site. Each design has its own root
 * layout (fonts, tokens, global CSS), so switching is a full page load by
 * design: nothing from one can leak into the other.
 *
 * It carries no look of its own. Each design passes the classes that make
 * it belong there.
 */
export function DesignSwitch({
  current,
  className,
  linkClassName,
  activeClassName,
  inactiveClassName,
}: {
  current: DesignId;
  className?: string;
  linkClassName?: string;
  activeClassName?: string;
  inactiveClassName?: string;
}) {
  return (
    <nav aria-label="Design" className={className}>
      {designs.map((design) => {
        const active = design.id === current;
        return (
          // A plain anchor: the two designs live under different root layouts.
          <a
            key={design.id}
            href={design.href}
            aria-current={active ? "page" : undefined}
            title={active ? `${design.label} design (current)` : `Switch to the ${design.label} design`}
            className={cn(linkClassName, active ? activeClassName : inactiveClassName)}
          >
            {design.label}
          </a>
        );
      })}
    </nav>
  );
}
