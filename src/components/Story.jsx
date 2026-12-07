import { useLayoutEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, waterShapes } from "../motion";
import { chapters } from "../content";
import EnvironmentScene from "./EnvironmentScene";
import "../story-motion.css";

const KINDS = ["beach", "trail", "remote"];
const REVEAL_CLOSED = "M -.1 1.1 C .13 .95 .33 1.2 .52 1.08 C .74 .96 .89 1.15 1.1 1.05 L 1.1 1.3 L -.1 1.3 Z";
const REVEAL_OPEN = "M -.1 -.16 C .13 -.31 .33 -.06 .52 -.18 C .74 -.30 .89 -.11 1.1 -.21 L 1.1 1.3 L -.1 1.3 Z";
const STOPS = [.12, .50, .87];

function ChapterText({ chapter, index, active }) {
  return (
    <article className="chapter-copy" data-active={active} aria-hidden={!active}>
      <p className="chapter-label"><span aria-hidden="true">0{index + 1}</span> {chapter.name}</p>
      <h2>
        {chapter.title.map(line => <span className="line" key={line}><span className="word">{line}</span></span>)}
        <span className="line"><em className="word">{chapter.emphasis}</em></span>
      </h2>
      <p className="chapter-description">{chapter.description}</p>
    </article>
  );
}

export default function Story({ motion, reduced }) {
  const root = useRef(null);
  const trigger = useRef(null);
  const snapToScene = useRef(null);
  const motionRef = useRef(motion);
  const previousText = useRef(null);
  const [active, setActive] = useState(0);
  motionRef.current = motion;

  useLayoutEffect(() => {
    if (reduced) return;
    let current = -1;
    const context = gsap.context(() => {
      const copy = gsap.utils.toArray(".chapter-copy");
      const images = gsap.utils.toArray(".story-scene");
      gsap.set(copy, { opacity: 0, y: 22, visibility: "visible" });
      gsap.set(copy[0], { opacity: 1, y: 0 });
      const timeline = gsap.timeline({ paused: true, defaults: { ease: "none" }, onUpdate: () => {
        const p = timeline.progress();
        const next = p < .35 ? 0 : p < .68 ? 1 : 2;
        if (current !== next) { current = next; setActive(next); }
      }});
      timeline.fromTo(".story-progress-fill", { scaleX: 0 }, { scaleX: 1, duration: 3.3 }, 0);
      timeline.to("#water-shape", { attr: { d: waterShapes[1] }, duration: 1.65 }, 0)
        .to("#water-shape", { attr: { d: waterShapes[2] }, duration: 1.65 }, 1.65);
      [1, 2].forEach((index) => {
        const at = index === 1 ? .9 : 2;
        timeline.fromTo(`#scene-reveal-${index}`, { attr: { d: REVEAL_CLOSED } }, { attr: { d: REVEAL_OPEN }, duration: .5 }, at);
      });
      // Only images scale, never their sticky container or the product independently.
      images.forEach((image, index) => timeline.fromTo(image, { scale: 1 }, { scale: 1.035, duration: 1.1 }, index * 1.1));
      const goTo = gsap.quickTo(timeline, "progress", { duration: .42, ease: "power2.out" });
      snapToScene.current = progress => {
        goTo.tween.pause();
        const next = progress < .35 ? 0 : progress < .68 ? 1 : 2;
        timeline.progress(STOPS[next]);
      };
      const update = (self, instant = false) => {
        if (!motionRef.current) snapToScene.current(self.progress);
        else if (instant) {
          goTo.tween.pause();
          timeline.progress(self.progress);
        } else goTo(self.progress);
      };
      const scroll = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        invalidateOnRefresh: true,
        onUpdate: self => update(self),
        onRefresh: self => update(self, true),
      });
      trigger.current = scroll;
      update(scroll, true);
    }, root);
    return () => { context.revert(); trigger.current = null; snapToScene.current = null; };
  }, [reduced]);

  useLayoutEffect(() => {
    if (!motion) snapToScene.current?.(trigger.current?.progress ?? 0);
  }, [motion]);

  // Reading must not depend on continuing to scroll. The images scrub, while
  // each chapter's copy finishes its brief entrance on a time-based timeline.
  useLayoutEffect(() => {
    const copy = Array.from(root.current.querySelectorAll(".chapter-copy"));
    const previous = previousText.current;
    previousText.current = active;
    gsap.killTweensOf(copy);
    if (reduced) {
      gsap.set(copy, { opacity: 1, y: 0, visibility: "visible" });
      return;
    }
    const incoming = copy[active];
    const outgoing = copy.filter((_, index) => index !== active);
    if (!motion || previous === null || previous === active) {
      gsap.set(outgoing, { opacity: 0, y: 0 });
      gsap.set(incoming, { opacity: 1, y: 0, visibility: "visible" });
      return;
    }
    const text = gsap.timeline();
    text.set(incoming, { opacity: 0, y: 14, visibility: "visible" })
      .to(outgoing, { opacity: 0, y: -10, duration: .14, ease: "power2.out" })
      .to(incoming, { opacity: 1, y: 0, duration: .30, ease: "power2.out" });
    // Kill without revert: a rapid reverse starts from the visible pose instead
    // of restoring stale styles from the chapter that has just been left.
    return () => { text.kill(); gsap.killTweensOf(copy); };
  }, [active, motion, reduced]);

  const select = index => {
    const scroll = trigger.current;
    if (!scroll) return;
    window.scrollTo({ top: scroll.start + (scroll.end - scroll.start) * STOPS[index], behavior: "instant" });
    ScrollTrigger.update();
  };

  return (
    <section id="jornada" ref={root} className={`story story-motion${reduced ? " is-static" : ""}`} tabIndex="-1" aria-label="Explore com a Waterflow">
      {!reduced ? (
        <div className="story-stage">
          <svg className="clip-definitions" aria-hidden="true"><defs>
            <clipPath id="water-mask" clipPathUnits="objectBoundingBox"><path id="water-shape" d={waterShapes[0]} /></clipPath>
            {[1, 2].map(index => <clipPath id={`scene-mask-${index}`} key={index} clipPathUnits="objectBoundingBox"><path id={`scene-reveal-${index}`} d={REVEAL_CLOSED} /></clipPath>)}
          </defs></svg>
          <div className="story-copy-stack">
            {chapters.map((chapter, index) => <ChapterText key={chapter.name} chapter={chapter} index={index} active={active === index} />)}
          </div>
          <div className="story-main-image">
            {chapters.map((chapter, index) => (
              <div key={chapter.name} className="story-scene" aria-hidden={active !== index} style={{ zIndex: index + 1, clipPath: index ? `url(#scene-mask-${index})` : undefined, pointerEvents: active === index ? "auto" : "none" }}>
                <EnvironmentScene src={chapter.image} alt={chapter.alt} kind={KINDS[index]} motion={motion} active={active === index} />
              </div>
            ))}
          </div>
          <div className="story-footer">
            <span className="story-progress" aria-hidden="true"><i className="story-progress-fill" /></span>
            <div className="chapter-buttons" role="group" aria-label="Escolha um cenário">
              {chapters.map((chapter, index) => <button key={chapter.name} onClick={() => select(index)} aria-pressed={active === index} aria-label={`Ver cenário: ${chapter.name}`}>0{index + 1}</button>)}
            </div>
            <span className="story-caption">A natureza muda. A liberdade fica.</span>
          </div>
        </div>
      ) : (
        <div className="story-static">
          {chapters.map((chapter, index) => <div className="static-chapter" key={chapter.name}>
            <ChapterText chapter={chapter} index={index} active />
            <div className="static-environment"><EnvironmentScene src={chapter.image} alt={chapter.alt} kind={KINDS[index]} motion={false} /></div>
          </div>)}
        </div>
      )}
    </section>
  );
}
