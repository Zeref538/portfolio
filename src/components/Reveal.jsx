import { useEffect, useRef } from "react";

// Fades sections in on scroll via IntersectionObserver, and replays when you
// scroll back up past them and down again.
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
        if (entry.isIntersecting) el.classList.add("visible");
        // Reset only once it has dropped back below the screen (scrolling up), so it
        // plays again on the way down. Sections above the screen stay shown: hiding
        // those is what made content blink out while scrolling up before.
        else if (entry.boundingClientRect.top > 0) el.classList.remove("visible");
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
