import { useEffect, useRef } from "react";

// Fades sections in on scroll via IntersectionObserver, once. Replaying the
// entrance on every pass made content blink out and pop back while scrolling up.
export default function Reveal({ children, as: Tag = "div", className = "", ...rest }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    // Never gate on intersectionRatio - it is the fraction of THE ELEMENT that
    // is visible, so a section taller than the viewport can never reach 15% and
    // stays invisible forever. Projects on a phone is ~10x the screen height:
    // it was permanently stuck at opacity 0 while still taking up its full
    // height, which reads as "the page won't scroll".
    // Any overlap (past the bottom 8%) reveals.
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        el.classList.add("visible");
        io.disconnect();
      },
      { threshold: 0, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
