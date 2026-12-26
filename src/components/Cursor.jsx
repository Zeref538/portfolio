import { useEffect, useRef } from "react";

// Custom cursor: dot and ring both sit exactly on the mouse (no trailing ring,
// which looked stuck behind buttons).
// Only active on fine pointers (mouse) and when reduced motion is off.
export default function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    document.body.classList.add("custom-cursor");
    const dot = dotRef.current;
    const ring = ringRef.current;
    let mx = -100, my = -100;   // mouse position

    const onMove = (e) => {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = `translate(${mx - 3}px, ${my - 3}px)`;
      // `translate`, not `transform`: the browser applies the hover `scale` on top of
      // `transform`, which multiplied the position and threw the ring across the screen.
      ring.style.translate = `${mx}px ${my}px`;
    };

    const onOver = (e) => {
      const link = e.target.closest("a");
      const interactive = !link && e.target.closest("button, .card, [role=\"button\"], label, select, summary");
      const text =
        !link && !interactive &&
        e.target.closest("p, h1, h2, h3, h4, li, blockquote, code, pre, td, label, input, textarea");
      ring.classList.toggle("linking", !!link);
      ring.classList.toggle("hovering", !!interactive);
      ring.classList.toggle("texting", !!text);
      dot.classList.toggle("on-target", !!(link || interactive));
    };


    // hide both when the mouse leaves the window, so no ring is left stranded on screen
    const onLeave = () => document.body.classList.add("cursor-out");
    const onEnter = () => document.body.classList.remove("cursor-out");
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.addEventListener("mouseenter", onEnter);
    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });

    return () => {
      document.body.classList.remove("custom-cursor");
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.removeEventListener("mouseenter", onEnter);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
