import { useEffect, useRef } from "react";

// Sparse dot grid that brightens and drifts toward the cursor. The grid is drawn
// once and left alone: a frame only wipes and redraws the few dots near the mouse,
// and no frames run at all while the mouse is still.
export default function ParticleField() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const GAP = 30;          // px between grid dots (was 42; ~2x the dots)
    const RADIUS = 150;      // cursor influence radius
    let dots = [];
    let mouse = { x: -9999, y: -9999 };
    let raf = null;
    // colours come from the theme (--dot-rgb, --dot-hot-rgb as "r, g, b"),
    // re-read when data-theme on <html> changes
    let base = "139, 152, 169", hot = "139, 92, 246";
    const readColours = () => {
      const cs = getComputedStyle(document.documentElement);
      base = cs.getPropertyValue("--dot-rgb").trim() || base;
      hot = cs.getPropertyValue("--dot-hot-rgb").trim() || hot;
    };
    readColours();

    const build = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let x = GAP / 2; x < window.innerWidth; x += GAP) {
        for (let y = GAP / 2; y < window.innerHeight; y += GAP) {
          dots.push({ ox: x, oy: y, x, y, hot: false });
        }
      }
    };

    const drawStatic = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.fillStyle = `rgba(${base}, 0.32)`;
      for (const d of dots) {
        d.x = d.ox; d.y = d.oy; d.hot = false;
        ctx.fillRect(d.ox - 1.1, d.oy - 1.1, 2.2, 2.2);
      }
    };

    const frame = () => {
      raf = null;
      let moving = false;
      for (const d of dots) {
        const dx = mouse.x - d.ox;
        const dy = mouse.y - d.oy;
        const dist2 = dx * dx + dy * dy;
        const near = dist2 < RADIUS * RADIUS;
        if (!near && !d.hot) continue; // already drawn, nothing changed
        // the biggest dot is 4px, and neighbours are 30px away
        ctx.clearRect(d.x - 4, d.y - 4, 8, 8);
        const t = near ? 1 - Math.sqrt(dist2) / RADIUS : 0; // 0..1 proximity
        // slight pull toward cursor
        const mx = d.ox + dx * 0.08 * t - d.x;
        const my = d.oy + dy * 0.08 * t - d.y;
        d.x += mx * 0.2;
        d.y += my * 0.2;
        d.hot = near;
        if (Math.abs(mx) + Math.abs(my) > 0.02) { moving = true; d.hot = true; }
        else if (!near) { d.x = d.ox; d.y = d.oy; }
        const size = 2.2 + t * 1.8;
        ctx.fillStyle = `rgba(${near ? hot : base}, ${0.32 + t * 0.68})`;
        ctx.fillRect(d.x - size / 2, d.y - size / 2, size, size);
      }
      if (moving) wake();
    };
    const wake = () => { if (raf === null) raf = requestAnimationFrame(frame); };

    build();
    drawStatic();
    const themeWatch = new MutationObserver(() => { readColours(); drawStatic(); if (!reducedMotion) wake(); });
    themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    if (reducedMotion) {
      const onResizeStatic = () => { build(); drawStatic(); };
      window.addEventListener("resize", onResizeStatic);
      return () => { window.removeEventListener("resize", onResizeStatic); themeWatch.disconnect(); };
    }

    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      wake();
    };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; wake(); };
    const onResize = () => { build(); drawStatic(); wake(); };

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("resize", onResize);

    return () => {
      themeWatch.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />;
}
