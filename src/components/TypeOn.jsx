import { useEffect, useRef, useState } from "react";

// Types `text` out once, the first time it scrolls into view. Letters from
// `keepCaret` leaves the blinking caret after typing ends. Letters from
// `accentFrom` on get the purple accent. Screen readers get the full text at once.
export default function TypeOn({ text, as: Tag = "span", className = "", accentFrom = -1, speed = 45, keepCaret = false }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(text.length); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setStarted(true); io.disconnect(); }
    }, { rootMargin: "0px 0px -10% 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [text]);

  useEffect(() => {
    if (!started || n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), speed);
    return () => clearTimeout(t);
  }, [started, n, text, speed]);

  const shown = text.slice(0, n);
  const cut = accentFrom >= 0 ? Math.min(accentFrom, n) : n;
  return (
    <Tag ref={ref} className={`type-on ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {shown.slice(0, cut)}
        {cut < n && <span className="type-on-accent">{shown.slice(cut)}</span>}
        {started && (keepCaret || n < text.length) && <span className="caret" />}
        {/* invisible rest of the text holds the final width, so nothing shifts while typing */}
        <span style={{ visibility: "hidden" }}>{text.slice(n)}</span>
      </span>
    </Tag>
  );
}
