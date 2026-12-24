import { Parallax } from "@/designs/galaxy/ui/Parallax";
import { SectionRibbon } from "@/designs/galaxy/ui/SectionRibbon";

/**
 * Contact backdrop, the finale: the hero's treatment come back around. Same
 * faint grid and soft glow, with the ribbon at its boldest on the right.
 */
export function ContactBackdrop() {
  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,transparent,#000_25%,#000_75%,transparent)]"
      >
        <Parallax depth={130} className="bg-grid absolute inset-x-0 -inset-y-36" />
      </div>
      <Parallax
        depth={210}
        className="pointer-events-none absolute top-[15%] left-[-12%] -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(169_200_255/0.1),transparent)]"
      />
      <SectionRibbon side="right" className="w-[56%] opacity-50 lg:w-[42%]" />
    </>
  );
}
