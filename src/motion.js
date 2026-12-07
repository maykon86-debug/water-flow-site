import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

// Time-based reveals finish even when the visitor stops scrolling.
// Call inside the component's GSAP context so pause/unmount restores visibility.
export function revealOnScroll(
  elements,
  { distance = 18, duration = 0.9 } = {},
) {
  gsap.utils.toArray(elements).forEach((element) => {
    gsap.fromTo(
      element,
      { opacity: 0, y: distance },
      {
        opacity: 1,
        y: 0,
        duration,
        ease: "power2.out",
        scrollTrigger: {
          trigger: element,
          start: "top 92%",
          toggleActions: "play none play reverse",
        },
      },
    );
  });
}

// Identical path topology makes interpolation deterministic without a morph library.
export const waterShapes = [
  "M .52 .10 C .73 -.02 .97 -.03 .98 .20 C 1 .48 .88 .89 .60 .98 C .34 1.05 .03 .85 .02 .58 C .00 .33 .30 .24 .52 .10 Z",
  "M .42 .03 C .68 -.02 .96 .12 .98 .35 C 1 .62 .83 .95 .56 .99 C .26 1.02 .03 .81 .02 .54 C .00 .29 .15 .08 .42 .03 Z",
  "M .56 .02 C .82 -.01 .99 .20 .98 .44 C .97 .69 .78 .98 .48 .98 C .20 .98 .01 .80 .02 .51 C .03 .26 .30 .04 .56 .02 Z",
];
