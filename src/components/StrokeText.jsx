import { useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { gsap } from 'gsap';

import './StrokeText.css';

// Draws each letter's outline, then wipes the fill in. Trimmed from the pasted
// version: only the mount trigger, solid stroke and wipe fill are used here.
const getWipeFrames = box => {
  const end = { x: box.x, y: box.y, width: box.width, height: box.height };
  return { start: { ...end, width: 0 }, end };
};

const StrokeText = ({
  text,
  strokeColor = '#A78BFA',
  fillColor = 'currentColor',
  strokeWidth = 1.2,
  drawDuration = 0.8,
  fillDelay = 0,
  stagger = 0.025,
  delay = 0,
  fontSize = 128,
  fontWeight = 700,
  letterSpacing = -2.56,
  className = '',
  onDone
}) => {
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;
  const rootRef = useRef(null);
  const strokeTextRef = useRef(null);
  const wipeRectRef = useRef(null);
  const [box, setBox] = useState(null);

  const wipeId = `stroke-text-wipe-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const characters = useMemo(() => Array.from(String(text ?? '')), [text]);
  const dash = Math.max(fontSize * 7, 200);

  const fontStyle = useMemo(
    () => ({ fontFamily: 'inherit', fontSize: `${fontSize}px`, fontWeight, letterSpacing: `${letterSpacing}px` }),
    [fontSize, fontWeight, letterSpacing]
  );

  // Measure the drawn text so the SVG box fits it exactly (again once web fonts load).
  useLayoutEffect(() => {
    let cancelled = false;
    const measure = () => {
      if (cancelled || !strokeTextRef.current) return;
      let b;
      try { b = strokeTextRef.current.getBBox(); } catch { return; }
      if (!b || !b.width) return;
      const pad = Math.max(strokeWidth, fontSize * 0.1);
      const next = { x: b.x - pad, y: b.y - pad, width: b.width + pad * 2, height: b.height + pad * 2 };
      setBox(prev => (prev && Math.abs(prev.width - next.width) < 0.5 && Math.abs(prev.height - next.height) < 0.5 ? prev : next));
    };
    measure();
    document.fonts?.ready?.then(measure).catch(() => {});
    return () => { cancelled = true; };
  }, [characters, fontStyle, strokeWidth, fontSize]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || !box) return undefined;
    const strokes = gsap.utils.toArray(root.querySelectorAll('[data-stroke-char]'));
    const wipe = wipeRectRef.current;
    const frames = getWipeFrames(box);

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(strokes, { strokeDasharray: dash, strokeDashoffset: 0, strokeOpacity: 0 });
      gsap.set(wipe, { attr: frames.end });
      onDoneRef.current?.();
      return undefined;
    }

    gsap.set(strokes, { strokeDasharray: dash, strokeDashoffset: dash });
    gsap.set(wipe, { attr: frames.start });
    const tl = gsap.timeline({ delay, paused: true, onComplete: () => onDoneRef.current?.() });
    // index.html's boot screen covers the hero until it drops these classes from <html>.
    const html = document.documentElement;
    const booting = () => html.classList.contains('pre-intro') || html.classList.contains('loading');
    const mo = new MutationObserver(() => { if (!booting()) { mo.disconnect(); tl.play(); } });
    if (booting()) mo.observe(html, { attributes: true, attributeFilter: ['class'] });
    else tl.play();
    // Outline draws, the fill wipes in while the last letters finish, then the
    // outline fades so no hairline is left around the solid letters.
    const fillAt = drawDuration * 0.55 + fillDelay;
    tl.to(strokes, { strokeDashoffset: 0, duration: drawDuration, ease: 'power3.inOut', stagger }, 0);
    tl.to(wipe, { attr: frames.end, duration: 0.6, ease: 'power3.inOut' }, fillAt);
    tl.to(strokes, { strokeOpacity: 0, duration: 0.35, ease: 'power1.out' }, fillAt + 0.45);
    return () => { mo.disconnect(); tl.kill(); };
  }, [box, dash, drawDuration, fillDelay, stagger, delay]);

  const viewBox = box ? `${box.x} ${box.y} ${box.width} ${box.height}` : `0 ${-fontSize} 600 ${fontSize * 1.3}`;
  const wipeStart = box ? getWipeFrames(box).start : null;

  return (
    <span
      ref={rootRef}
      className={`stroke-text ${className}`.trim()}
      style={{ '--stroke-text-width': box ? box.width : 600, '--stroke-text-below': box ? box.y + box.height : 0 }}
      role="img"
      aria-label={text}
    >
      <svg className="stroke-text__svg" viewBox={viewBox} aria-hidden="true" style={box ? undefined : { visibility: 'hidden' }}>
        {wipeStart && (
          <defs>
            <clipPath id={wipeId} clipPathUnits="userSpaceOnUse">
              <rect ref={wipeRectRef} {...wipeStart} />
            </clipPath>
          </defs>
        )}
        <text ref={strokeTextRef} x="0" y="0" fill="none" stroke={strokeColor} strokeWidth={strokeWidth}
          strokeLinejoin="round" strokeLinecap="round" style={fontStyle}>
          {characters.map((c, i) => <tspan data-stroke-char key={i}>{c}</tspan>)}
        </text>
        <text x="0" y="0" fill={fillColor} stroke="none" style={fontStyle} clipPath={wipeStart ? `url(#${wipeId})` : undefined}>
          {characters.map((c, i) => <tspan key={i}>{c}</tspan>)}
        </text>
      </svg>
    </span>
  );
};

export default StrokeText;
