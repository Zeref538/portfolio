import { useEffect, useRef } from "react";

// Words rise out of a blur one after another when the line scrolls into view,
// and reset once it drops back below the screen. Words from `accentFrom` on are purple.
// The motion itself is CSS (.word-rise in theme-enchant.css).
export default function WordRise({ text, as: Tag = "h2", className = "", accentFrom = Infinity }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) el.classList.add("in");
      else if (e.boundingClientRect.top > 0) el.classList.remove("in");
    }, { rootMargin: "0px 0px -12% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`word-rise ${className}`} aria-label={text}>
      {text.split(" ").map((w, i) => (
        <span key={i} aria-hidden="true" className={i >= accentFrom ? "wr-accent" : undefined} style={{ "--i": i }}>
          {w}{" "}
        </span>
      ))}
    </Tag>
  );
}
