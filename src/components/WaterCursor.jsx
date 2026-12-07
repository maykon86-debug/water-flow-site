import { useEffect, useRef } from "react";

export default function WaterCursor({ enabled }) {
  const canvas = useRef(null);
  useEffect(() => {
    if (!enabled) return;
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    const element = canvas.current;
    const ctx = element.getContext("2d");
    if (!ctx) return;
    let droplets = [],
      frame = 0,
      last = 0,
      alive = true;
    const resize = () => {
      const scale = Math.min(devicePixelRatio || 1, 2);
      element.width = innerWidth * scale;
      element.height = innerHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
    };
    const render = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      droplets = droplets.filter((drop) => drop.life > 0);
      for (const drop of droplets) {
        drop.life -= 0.035;
        drop.y += 0.65;
        drop.x += drop.dx;
        ctx.beginPath();
        ctx.ellipse(
          drop.x,
          drop.y,
          drop.size,
          drop.size * 1.35,
          -0.4,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = `rgba(112,205,226,${Math.max(0, drop.life) * 0.6})`;
        ctx.fill();
      }
      frame = alive && droplets.length ? requestAnimationFrame(render) : 0;
    };
    const move = (event) => {
      if (
        !media.matches ||
        event.pointerType === "touch" ||
        document.hidden ||
        event.timeStamp - last < 40
      )
        return;
      last = event.timeStamp;
      if (droplets.length < 24)
        droplets.push({
          x: event.clientX,
          y: event.clientY,
          life: 1,
          dx: (Math.random() - 0.5) * 0.7,
          size: 1.2 + Math.random() * 1.8,
        });
      if (!frame) frame = requestAnimationFrame(render);
    };
    const clear = () => {
      droplets = [];
      cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("visibilitychange", clear);
    return () => {
      alive = false;
      clear();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", clear);
    };
  }, [enabled]);
  return <canvas className="water-cursor" ref={canvas} aria-hidden="true" />;
}
