import { useEffect, useRef } from "react";

/** One quiet, non-interactive layer shared by the public pages. */
export function AmbientBackground() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let last = 0;
    let width = 0;
    let height = 0;
    const particles = Array.from({ length: 32 }, (_, i) => ({
      x: (i * 0.6180339) % 1, y: (i * 0.381966) % 1, speed: 0.0006 + (i % 4) * 0.0002,
    }));
    const resize = () => {
      width = innerWidth; height = innerHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = width * dpr; canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const draw = (now: number) => {
      if (document.hidden) { frame = 0; return; }
      if (now - last > 40 || media.matches) {
        last = now;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = getComputedStyle(canvas).getPropertyValue("--ambient-particle").trim();
        ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue("--ambient-line").trim();
        const time = media.matches ? 0 : now / 1000;
        for (const p of particles) {
          const x = ((p.x + time * p.speed) % 1) * width;
          const y = ((p.y + time * p.speed * 0.45) % 1) * height;
          ctx.beginPath(); ctx.arc(x, y, 0.8, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = 0; i < 3; i++) {
          const y = height * (0.22 + i * 0.3) + Math.sin(time * 0.045 + i) * 28;
          ctx.beginPath(); ctx.moveTo(width * (0.6 + i * 0.08), y);
          ctx.lineTo(width, y - width * 0.18); ctx.lineWidth = 0.5; ctx.stroke();
        }
      }
      frame = media.matches ? 0 : requestAnimationFrame(draw);
    };
    const sync = () => { cancelAnimationFrame(frame); resize(); if (!document.hidden) frame = requestAnimationFrame(draw); };
    sync();
    window.addEventListener("resize", sync);
    document.addEventListener("visibilitychange", sync);
    media.addEventListener("change", sync);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", sync); document.removeEventListener("visibilitychange", sync); media.removeEventListener("change", sync); };
  }, []);
  return <canvas ref={ref} className="ambient-background" aria-hidden="true" />;
}