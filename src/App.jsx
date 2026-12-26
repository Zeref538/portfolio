// Start-up loader: parked, not deleted. It works in every browser I could
// test (live site, reloads, cache on/off) but skips on John's machine for a
// reason we have not pinned down yet, so it is off until that is diagnosed.
// To bring it back: uncomment this import and the <BootLoader /> below.
// import BootLoader from "./components/BootLoader.jsx";
import Cursor from "./components/Cursor.jsx";
import ParticleField from "./components/ParticleField.jsx";
import Reveal from "./components/Reveal.jsx";
import Magnet from "./components/Magnet.jsx";
import BorderGlow from "./components/BorderGlow.jsx";
import RotatingText from "./components/RotatingText.jsx";
import { lazy, memo, Suspense, useEffect, useRef, useState } from "react";
// GSAP (~29KB) only animates the contact heading at the bottom of the page, so it
// loads after the first paint instead of in front of it.
import { projectImages, smallImage } from "./theme.js";
import { flushSync } from "react-dom";
import { Link } from "react-router-dom";
import { slugify } from "./slug.js";
import { profile, experience, projects, skills, certifications, education } from "./data.js";
import TypeOn from "./components/TypeOn.jsx";
import WordRise from "./components/WordRise.jsx";
import StrokeText from "./components/StrokeText.jsx";
import ProjectModal from "./components/ProjectModal.jsx";
import ContactForm from "./components/ContactForm.jsx";
import GradualBlur from "./components/GradualBlur.jsx";
import StatusBar from "./components/StatusBar.jsx";
import ChatWidget, { ChatDial, askAbout } from "./components/ChatWidget.jsx";
import { IssuerIcon } from "./skillIcons.jsx";
import SkillExplorer from "./components/SkillExplorer.jsx";
import { LuExternalLink, LuBadgeCheck, LuFileText, LuLinkedin, LuMail, LuCheck, LuPhone, LuSun, LuMoon } from "react-icons/lu";
import { LinkIcon } from "./linkIcon.jsx";
import { LuPlay, LuBookOpen } from "react-icons/lu";
import { SiGithub } from "react-icons/si";

// Loaded in their own files, after the page itself has drawn.
const loadAgents = () => import("./components/AgentCursors.jsx");
const AgentCursors = lazy(loadAgents);
const ProjectLayouts = lazy(() => import("./components/ProjectLayouts.jsx"));

const NAV = [
  ["Projects", "#projects"],
  ["About", "#about"],
  ["Experience", "#experience"],
  ["Certifications", "#certifications"],
  ["Skills", "#skills"],
  ["Contact", "#contact"],
];

const GLOW_CARD_PROPS = {
  edgeSensitivity: 20,
  glowColor: "258 90 76",
  backgroundColor: "var(--surface)",
  borderRadius: 12,
  glowRadius: 30,
  glowIntensity: 1.0,
  coneSpread: 25,
  colors: ["var(--accent)", "var(--accent-2)", "var(--accent)"],
};

const ROLES = ["AI Engineer", "Machine Learning Engineer", "Data Analyst"];

function TypedPrompt({ text }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (n >= text.length) return;
    const t = setTimeout(() => setN(n + 1), 55);
    return () => clearTimeout(t);
  }, [n, text]);
  return (
    <div className="typed-prompt" aria-label={text}>
      {text.slice(0, n)}
      {n < text.length && <span className="caret" />}
    </div>
  );
}

// The section in the middle of the screen, as "#id". Only the small parts below use
// it, so passing a section redraws them and not the whole page.
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    NAV.forEach(([, href]) => { const s = document.querySelector(href); if (s) io.observe(s); });
    return () => io.disconnect();
  }, []);
  return active;
}

function CurrentSection() {
  const active = useActiveSection();
  return <span className="nav-menu-cur">{(NAV.find(([, h]) => h === active) || ["Menu"])[0]}</span>;
}

function NavLinks({ onPick }) {
  const active = useActiveSection();
  return NAV.map(([label, href]) => (
    <a key={href} href={href} className={href === active ? "current" : ""} onClick={onPick}>
      {label}
    </a>
  ));
}

function SectionStatus() {
  return <StatusBar section={useActiveSection()} />;
}

// the fill runs from the first dot to the current one, not by page scroll
function SectionRail() {
  const active = useActiveSection();
  const at = NAV.findIndex(([, h]) => h === active);
  return (
    <aside className="section-rail" aria-label="Section progress" style={{ "--rail-progress": Math.max(0, at) / (NAV.length - 1) }}>
      {NAV.map(([label, href], i) => (
        <a key={href} href={href} className={`rail-step ${i === at ? "current" : at > i ? "done" : ""}`}>
          <span className="rail-label">{label}</span>
          <span className="rail-dot" />
        </a>
      ))}
    </aside>
  );
}

// While the page scrolls, a clear sheet sits between the mouse and the page, so
// cards sliding under a still mouse do not each start their hover effect. Moving
// the mouse lifts it at once; a click that lands on it is passed to what is below.
function ScrollShield() {
  const ref = useRef(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current;
    let t, moved = 0, held = false;
    const off = () => { clearTimeout(t); el.style.pointerEvents = "none"; };
    const onScroll = () => {
      if (held || performance.now() - moved < 100) return;
      el.style.pointerEvents = "auto";
      clearTimeout(t);
      t = setTimeout(off, 120);
    };
    // the browser also sends moves with no distance when the page slides under the mouse
    const onMove = (e) => { if (e.movementX || e.movementY) { moved = performance.now(); off(); } };
    const onDown = (e) => { held = true; if (e.button !== 0) off(); };
    const onUp = () => { held = false; };
    const onClick = (e) => {
      off();
      const target = document.elementFromPoint(e.clientX, e.clientY);
      target?.closest("input, textarea, select")?.focus();
      // dispatched, not .click(): the icons are SVG, which have no click()
      target?.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY, ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey }));
    };
    const opts = { passive: true, capture: true };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onMove, opts);
    window.addEventListener("pointerdown", onDown, opts);
    window.addEventListener("pointerup", onUp, opts);
    window.addEventListener("pointercancel", onUp, opts);
    el.addEventListener("click", onClick);
    return () => {
      off();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onMove, opts);
      window.removeEventListener("pointerdown", onDown, opts);
      window.removeEventListener("pointerup", onUp, opts);
      window.removeEventListener("pointercancel", onUp, opts);
      el.removeEventListener("click", onClick);
    };
  }, []);
  return <div ref={ref} className="scroll-shield" aria-hidden="true" />;
}

// Floating "back to top" button: shows only once the contact section is on screen.
function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    // The browser reports when the section crosses the line. Measuring it on every
    // scroll event forced a full layout each time: the page's biggest scroll cost.
    const io = new IntersectionObserver(
      ([e]) => setShow(e.isIntersecting || e.boundingClientRect.top < 0),
      { rootMargin: "0px 0px -40% 0px" }
    );
    io.observe(document.getElementById("contact"));
    return () => io.disconnect();
  }, []);
  const up = () => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  return (
    <button type="button" className={`ft-top to-top ${show ? "on" : ""}`} onClick={up} tabIndex={show ? 0 : -1} aria-hidden={!show}>
      back to top ↑
    </button>
  );
}

function GlowCard({ className = "", children, ...rest }) {
  return (
    <BorderGlow {...GLOW_CARD_PROPS} className={className} {...rest}>
      {children}
    </BorderGlow>
  );
}

// Kaggle's "K" app-icon mark - not in simple-icons (which only ships the
// old wordmark logotype), so it's hand-built: a rounded bar + two
// round-capped diagonal strokes meeting at a point, like the real mark.
// Official Kaggle "K" glyph, recolored to currentColor so it inherits the
// theme (grey → white on the violet hover fill) like the other nav icons.
function KaggleMark(props) {
  return (
    <svg viewBox="0 0 512 512" role="img" aria-label="Kaggle" xmlns="http://www.w3.org/2000/svg" {...props}>
      <path
        fill="currentColor"
        d="M106,103c-.06,.3-.3,.4-.8,.4h-8c-.5,0-.9-.2-1.3-.6L82.746,86.028l-3.655,3.477v13c0,.6-.3,.9-.9,.9h-6.152c-.6,0-.9-.3-.9-.9V44c0-.6,.3-.9,.9-.9h6.1c.6,0,.9,.3,.9,.9v36l15.692-15.87c.416-.415,.832-.624,1.248-.624h8.204c.356,0,.593,.149,.713,.445c.119,.4,.1,.6-.1,.8L88,81C106,102,106,103,106,103"
        transform="scale(5.5,5.5) translate(-40-30)"
      />
    </svg>
  );
}

// Certification card - enlarges gently on hover (no full-screen preview).
const CertCard = memo(function CertCard({ c }) {
  return (
    <div className="cert-item">
    <GlowCard className="cert-glow">
      <div className="badge-card">
        <div className="badge-art">
          <IssuerIcon issuer={c.issuer} />
          <span className="badge-art-name">{c.name}</span>
          <LuBadgeCheck className="badge-check" />
          <span className="badge-art-label">completion badge</span>
          {c.image && (
            <img
              className="badge-img"
              src={c.image}
              alt={`${c.name} badge`}
              loading="lazy"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          )}
        </div>
        <span className="cert-name">{c.name}</span>
        <div className="badge-meta">
          <span className="badge-issuer">
            <IssuerIcon issuer={c.issuer} />
            {c.issuer}
          </span>
          <span className="cert-meta">{c.year}</span>
        </div>
        {c.url && (
          <a href={c.url} target="_blank" rel="noreferrer" className="badge-verify">
            <LuExternalLink /> Verify
          </a>
        )}
      </div>
    </GlowCard>
    </div>
  );
});

// copies a value (email, phone) to the clipboard and flips the icon + tooltip
// to a confirmation for a couple seconds so the user knows it worked
function CopyButton({ value, className = "", labelIdle = "Copy", icon = <LuMail /> }) {
  const [copied, setCopied] = useState(false);

  const onClick = async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // clipboard API unavailable/blocked - fall back to a temp textarea
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch { /* ignore */ }
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${className} ${copied ? "is-copied" : ""}`}
      aria-label={copied ? "Copied" : labelIdle}
      data-label={copied ? "Copied!" : labelIdle}
    >
      {copied ? <LuCheck /> : icon}
    </button>
  );
}

// cross-fades through a project's screenshots so covers don't sit static
// One FlyRank track: the line that matters, plus a toggle for the rest.
// Four long bullets per track would make the card taller than the screen, and
// the two tracks under ML Engineering were invisible below the fold.
function ExpTrack({ t }) {
  const [open, setOpen] = useState(false);
  const done = t.status === "completed";
  return (
    <div className="exp-track">
      <div className="exp-track-head">
        <span className={`exp-track-dot ${done ? "done" : "wip"}`} />
        <span className="exp-track-name">{t.name}</span>
        {t.verify ? (
          <a className="exp-track-verify" href={t.verify} target="_blank" rel="noreferrer" aria-label={`Verify ${t.name}`}>
            verify
          </a>
        ) : (
          <span className="exp-track-status">{t.status}</span>
        )}
      </div>
      <p className="exp-track-summary">{t.summary}</p>
      {t.more?.length > 0 && (
        <>
          <button
            type="button"
            className="exp-track-toggle"
            onClick={() => setOpen((v) => !v)}
            // aria-expanded tells a screen reader whether the hidden list is
            // currently open; without it the button just announces as "button"
            aria-expanded={open}
          >
            {open ? "hide details" : `+${t.more.length} more`}
          </button>
          {open && (
            <ul className="exp-track-more">
              {t.more.map((m, i) => <li key={i}>{m}</li>)}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

// Both theme sets are on the card from the start and CSS shows the one that
// matches data-theme. Swapping the list on a theme switch mounted pictures the
// browser had never fetched, so the grey placeholder showed for about a second.
// Only the first picture of each set is there until the card has stayed on screen
// for a moment, so a quick scroll past loads nothing. After that, only the picture
// shown, the one before (fading out) and the one after (getting ready) exist.
// loading="lazy" alone did not hold the rest back: the browser starts lazy
// pictures a few screens early, so opening the page fetched all 136 (19 MB).
function CyclingCover({ images, light, alt, host: hostRef }) {
  const [idx, setIdx] = useState(0);
  const [seen, setSeen] = useState(false);
  // only cross-fade while the card is actually on screen - keeps 8 cards from
  // each running a timer + image swap in the background
  useEffect(() => {
    if (!images || Math.max(images.length, light?.length || 0) < 2) return;
    const host = hostRef.current;
    let id = null, dwell;
    // one counter for both sets; each set wraps it by its own length
    const start = () => { if (id == null) id = setInterval(() => setIdx((i) => i + 1), 4600); };
    const stop = () => { clearTimeout(dwell); if (id != null) { clearInterval(id); id = null; } };
    if (!host || typeof IntersectionObserver === "undefined") {
      setSeen(true);
      start();
      return stop;
    }
    const io = new IntersectionObserver(
      ([e]) => { stop(); if (e.isIntersecting) { dwell = setTimeout(() => setSeen(true), 1500); start(); } },
      { threshold: 0.1 }
    );
    io.observe(host);
    return () => { io.disconnect(); stop(); };
  }, [images, light, hostRef]);
  if (!images?.length) return null;
  const set = (list, name) => {
    const n = list.length;
    const keep = seen ? [idx > 0 ? (idx - 1) % n : 0, idx % n, (idx + 1) % n] : [0];
    return list.map((src, i) => keep.includes(i) && (
      <img
        key={name + src}
        src={smallImage(src)}
        alt={alt}
        loading="lazy"
        decoding="async"
        data-set={light?.length ? name : undefined}
        className={`pj3-img ${i === idx % n ? "pj3-img-on" : ""}`}
        onError={(e) => {
          // no small copy yet: use the full file, and hide only if that fails too
          const img = e.currentTarget;
          if (!img.dataset.full) { img.dataset.full = "1"; img.src = src; } else img.style.display = "none";
        }}
      />
    ));
  };
  return light?.length ? [...set(images, "dark"), ...set(light, "light")] : set(images, "dark");
}

// One project card. memo: it redraws only when its own project changes, not when
// something else on the page does.
const ProjectCard = memo(function ProjectCard({ p, i, onOpen }) {
  const cover = useRef(null);
  // A click opens the enlarged card (ProjectModal) on every device. The
  // case-study page is its "Check out" button.
  const open = () => onOpen(p);
  return (
    <Reveal className="pj-item" style={{ "--i": i }}>
      <GlowCard className="pj3-glow" borderRadius={30}>
        <article
          className="pj3"
          role="button"
          tabIndex={0}
          aria-haspopup="dialog"
          onClick={open}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              open();
            }
          }}
          style={{ cursor: "pointer" }}
        >
          {p.badge && <span className="pj-badge">{p.badge}</span>}
          {/* cover: screenshot / gif of the live app */}
          <div className="pj3-cover" ref={cover}>
            <div className="pj3-ph">
              <span className="pj-shot-mono">{p.title.split(" ")[0]}</span>
              {p.metric && <span className="pj-shot-metric">▸ {p.metric}</span>}
            </div>
            <CyclingCover
              images={projectImages(p, "dark")}
              light={p.imagesLight}
              alt={`${p.title} preview`}
              host={cover}
            />
          </div>

          {/* always-visible details under the cover */}
          <div className="pj3-info">
            {/* A real link, so search engines find the project's page
                and ctrl-click opens it. A plain click still opens the
                card; tabIndex -1 because the card itself is the tab stop. */}
            <h3>
              <Link
                to={`/projects/${slugify(p.title)}`}
                tabIndex={-1}
                onClick={(e) => (e.ctrlKey || e.metaKey || e.shiftKey ? e.stopPropagation() : e.preventDefault())}
              >
                {p.title}
              </Link>
            </h3>
            <span className="pj3-meta">{p.category}</span>
            <p className="pj3-desc">{p.description}</p>
            <div className="tags pj3-tags">
              {p.tags.slice(0, 5).map((t) => <span className="tag" key={t}>{t}</span>)}
            </div>
            <div className="pj3-links pj3-words">
              {(() => {
                // fixed slots: study left, demo middle, code right
                const isStudy = p.demo && /case study|paper/i.test(p.demoLabel || "");
                const study = isStudy ? p.demo : null;
                const demo = p.live || (!isStudy && p.demo) || null;
                const stop = (e) => e.stopPropagation();
                return (<>
                  {study ? <a className="slot-l" href={study} target="_blank" rel="noreferrer" onClick={stop} title="case study"><LuBookOpen /><span>study</span></a> : <span className="slot-l" />}
                  {demo ? <a className="slot-m" href={demo} target="_blank" rel="noreferrer" onClick={stop} title="try it"><LuPlay /><span>demo</span></a> : <span className="slot-m" />}
                  {p.link ? <a className="slot-r" href={p.link} target="_blank" rel="noreferrer" onClick={stop} title="source code"><SiGithub /><span>code</span></a> : <span className="slot-r" />}
                </>);
              })()}
            </div>
          </div>

          {/* hover: full details */}
          <div className="pj3-overlay">
            <h3>{p.title}</h3>
            <span className="pj3-meta">{p.category} · {p.date}</span>
            {p.metric && <div className="pj3-stat">▸ {p.metric}</div>}
            <p className="pj3-desc">{p.description}</p>
            <div className="pj3-sec">// impact</div>
            <ul className="pj3-highlights">
              {p.highlights.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <div className="pj3-sec">// full stack</div>
            <div className="tags pj3-tags">
              {p.tags.map((t) => <span className="tag" key={t}>{t}</span>)}
            </div>
            <div className="pj3-links">
              {p.live && (
                <a href={p.live} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  <LinkIcon label="try it" /> try it
                </a>
              )}
              {p.demo && (
                <a href={p.demo} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  <LinkIcon label={p.demoLabel || "try it"} /> {p.demoLabel || "try it"}
                </a>
              )}
              {p.link && (
                <a href={p.link} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                  <SiGithub /> source
                </a>
              )}
            </div>
            <div className="pj3-foot">
              <span>click for full details ↗</span>
              <button type="button" className="pj3-ask" onClick={(e) => { e.stopPropagation(); askAbout(p.title); }}>
                &gt;_ ask about it
              </button>
            </div>
          </div>
        </article>
      </GlowCard>
    </Reveal>
  );
});

// Light or dark. Starts dark; a click is
// remembered in this browser (storage can be blocked, so it is guarded).
// Its own component on purpose: only this button re-renders on a switch, not
// the whole page, which is what made the circle start late.
function ThemeToggle() {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("theme");
      if (saved === "light" || saved === "dark") return saved;
    } catch { /* blocked: use the system setting */ }
    return "dark"; // dark is the default look; light only when chosen
  });
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try { localStorage.setItem("theme", theme); } catch { /* not saved, still works */ }
  }, [theme]);

  // The new theme grows out of the button as a circle. The browser snapshots
  // the old page, we swap the theme, then the new page is revealed through a
  // circle clip that expands from the button to the farthest corner.
  const toggle = (e) => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => {
      root.dataset.theme = next;
      flushSync(() => setTheme(next));
    };
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || calm) return apply(); // older browsers: instant swap
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const end = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.classList.add("theme-switching"); // pauses the background animations meanwhile
    const vt = document.startViewTransition(apply);
    vt.ready.then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
        { duration: 550, easing: "cubic-bezier(0.4, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
    vt.finished.finally(() => root.classList.remove("theme-switching"));
  };
  return (
    <button
      type="button"
      className="nav-icon nav-theme"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      data-label={theme === "dark" ? "Light mode" : "Dark mode"}
    >
      {theme === "dark" ? <LuSun /> : <LuMoon />}
    </button>
  );
}

export default function App() {
  // phone nav: the section menu, closed by Escape or picking a link
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  // the role line waits until the name has finished drawing
  const [nameDone, setNameDone] = useState(false);
  useEffect(() => { loadAgents(); }, []); // fetched while the name draws, so nothing waits
  // Sections start at a guessed height (content-visibility in theme-mix.css) and
  // grow to their real one as you scroll. ScrollTrigger only re-measures on a
  // window resize, so without this the contact heading's animation fired at the
  // guessed position.
  // refresh() resets the scroll position while it measures, which cancelled any
  // smooth scroll in flight (a rail link stopped after ~300px), so it waits
  // until scrolling has been still for 250ms.
  useEffect(() => {
    let t, lastScroll = 0;
    const onScroll = () => { lastScroll = performance.now(); };
    const settle = () => {
      clearTimeout(t);
      t = setTimeout(() => (performance.now() - lastScroll < 250 ? settle() : import("gsap/ScrollTrigger").then((m) => m.ScrollTrigger.refresh())), 250);
    };
    // every section is drawn once at full size first, so its real height is
    // remembered, then off-screen ones start being skipped (theme-mix.css)
    const ready = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add("cv-ready")));
    if (document.readyState === "complete") ready(); else window.addEventListener("load", ready, { once: true });
    const ro = new ResizeObserver(settle);
    ro.observe(document.querySelector("main"));
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { ro.disconnect(); clearTimeout(t); window.removeEventListener("scroll", onScroll); };
  }, []);
  const timelineRef = useRef(null);

  // the career timeline fills as you scroll. Listens only while it is on screen.
  useEffect(() => {
    const el = timelineRef.current;
    let raf = null;
    if (!el) return;
    const update = () => {
      raf = null;
      const rect = el.getBoundingClientRect();
      const anchor = window.innerHeight * 0.55;
      const p = Math.min(1, Math.max(0, (anchor - rect.top) / rect.height));
      el.style.setProperty("--tl-progress", p.toFixed(4));
    };
    const onScroll = () => {
      if (raf == null) raf = requestAnimationFrame(update);
    };
    const io = new IntersectionObserver(([e]) => {
      onScroll(); // also when it leaves, so it rests at exactly empty or full
      const act = e.isIntersecting ? "addEventListener" : "removeEventListener";
      window[act]("scroll", onScroll, { passive: true });
      window[act]("resize", onScroll);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf != null) cancelAnimationFrame(raf);
    };
  }, []);
  const [projFilter, setProjFilter] = useState("All");
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [openProject, setOpenProject] = useState(null);
  // projects are ordered strongest-first, so collapsing the tail hides only the
  // weakest cards (currently CafèSync, Portfolio, CLICKSILOG, Smart Scheduling)
  const PROJ_PREVIEW = projects.length - 4;
  const projGroups = ["Agentic AI", "RAG", "Building LLMs", "Fine-Tuning LLMs", "ML & Forecasting", "Full Stack"];
  const filteredProjects =
    projFilter === "All"
      ? projects
      : projects.filter((p) => p.groups?.includes(projFilter));
  // collapse only applies to the unfiltered "All" view; a category filter shows all its matches
  const collapsing = projFilter === "All" && !showAllProjects && filteredProjects.length > PROJ_PREVIEW;
  const layoutN = typeof window !== "undefined" ? Number(new URLSearchParams(window.location.search).get("layout")) || 0 : 0;
  const visibleProjects = collapsing ? filteredProjects.slice(0, PROJ_PREVIEW) : filteredProjects;

  const [certFilter, setCertFilter] = useState("All");
  const issuers = [...new Set(certifications.map((c) => c.issuer))];
  const visibleCerts =
    certFilter === "All"
      ? certifications
      : certifications.filter((c) => c.issuer === certFilter);

  return (
    <>
      {/* <BootLoader /> */}
      <Cursor />
      <ScrollShield />
      <ParticleField />
      <div className="bokeh" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} />)}</div>
      {/* zIndex -20 (+100 for page target = 80) keeps nav/rail/statusbar sharp above the veil */}
      <GradualBlur
        target="page"
        position="bottom"
        height="5rem"
        strength={1.5}
        divCount={1}
        curve="bezier"
        zIndex={-20}
      />

      <nav>
        <BorderGlow {...GLOW_CARD_PROPS} borderRadius={18} className="nav-glow">
          <div className="nav-bar">
            <a href="#" className="nav-logo">
              zeref<span>.</span>
            </a>
            {/* phone only: a menu button that names the current section */}
            <button
              type="button"
              className={`nav-menu-btn ${menuOpen ? "open" : ""}`}
              aria-expanded={menuOpen}
              aria-controls="nav-menu"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <CurrentSection />
              <span className="nav-menu-bars" aria-hidden="true"><i /><i /></span>
            </button>
            <div className="nav-actions">
              <ThemeToggle />
              <a
                href="https://github.com/Zeref538"
                target="_blank"
                rel="noreferrer"
                className="nav-icon"
                aria-label="GitHub profile"
                data-label="GitHub"
              >
                <SiGithub />
              </a>
              <a
                href="https://linkedin.com/in/john-andrei-martinez-499a0b343"
                target="_blank"
                rel="noreferrer"
                className="nav-icon"
                aria-label="LinkedIn profile"
                data-label="LinkedIn"
              >
                <LuLinkedin />
              </a>
              <a
                href="https://www.kaggle.com/johnandreimartinez"
                target="_blank"
                rel="noreferrer"
                className="nav-icon"
                aria-label="Kaggle profile"
                data-label="Kaggle"
              >
                <KaggleMark />
              </a>
              <a
                href="/cv.pdf"
                className="nav-icon"
                download="John-Andrei-Martinez-CV.pdf"
                aria-label="Download CV"
                data-label="Download CV"
              >
                <LuFileText />
              </a>
            </div>
          </div>
        </BorderGlow>
        <div id="nav-menu" className={`nav-menu ${menuOpen ? "open" : ""}`} hidden={!menuOpen}>
          <NavLinks onPick={() => setMenuOpen(false)} />
        </div>
      </nav>

      <SectionStatus />
      {(() => {
        // Arrow keys walk the whole filtered list, not just the cards visible
        // before "show more", and wrap at both ends.
        const list = filteredProjects.includes(openProject) ? filteredProjects : projects;
        const idx = openProject ? list.indexOf(openProject) : -1;
        const step = (d) => setOpenProject(list[(idx + d + list.length) % list.length]);
        return (
          <ProjectModal
            project={openProject}
            onClose={() => setOpenProject(null)}
            onPrev={() => step(-1)}
            onNext={() => step(1)}
          />
        );
      })()}
      <ChatDial />

      <SectionRail />

      <header className="hero" id="home">
        <div className="container">
          <div className="hero-status">
            <span className="dot" />
            <span className="status-lead">open to </span>AI/ML internships
          </div>
          <div className="boot-log" aria-hidden="true">
            <span><b className="ok">[ ok ]</b> modules loaded - cv · ml · data</span>
            <span><b className="ok">[ ok ]</b> models warm · pipeline ready</span>
          </div>
          <TypedPrompt text="zeref@portfolio:~$ whoami" />
          <h1>
            <StrokeText text={profile.name.split(" ").slice(0, -1).join(" ")} />{" "}
            <StrokeText text={profile.name.split(" ").slice(-1)[0]} delay={0.15} onDone={() => setNameDone(true)} />
            {nameDone && <span className="name-caret" aria-hidden="true" />}
            <br />
            <span className="role-line">
              <span className="rotating-slot">
                <span className="rotating-placeholder" aria-hidden="true">
                  Machine Learning Engineer
                </span>
                {/* The first title is drawn by the same pen as the name: it starts with the
                    first name and ends with the surname (0.15 + 0.44 + 0.8 s = 0.55 x 1.07 + 0.8 s).
                    Then the rotating one takes its place, letter on letter. */}
                {!nameDone && (
                  <span className="rotating-draw">
                    <StrokeText text={ROLES[0]} strokeColor="var(--text)" drawDuration={1.07} strokeWidth={2} letterSpacing={-1.92} />
                  </span>
                )}
                {nameDone && <RotatingText
                texts={ROLES}
                mainClassName="rotating-role"
                staggerFrom="last"
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "-120%" }}
                staggerDuration={0.025}
                splitLevelClassName="rotating-role-split"
                transition={{ type: "spring", damping: 30, stiffness: 400 }}
                  rotationInterval={4200}
                />}
              </span>
            </span>
          </h1>
          <p className="tagline">{profile.tagline}</p>
          <div className="hero-actions">
            <Magnet padding={40} magnetStrength={8}>
              <a href="#contact" className="btn btn-primary">Get in Touch</a>
            </Magnet>
            <a href="/cv.pdf" className="btn btn-ghost btn-cv" download="John-Andrei-Martinez-CV.pdf">
              Download CV
            </a>
          </div>
          {nameDone && <Suspense fallback={null}><AgentCursors /></Suspense>}
        </div>
      </header>

      <main>
        <section id="projects">
          <Reveal className="container">
            <div className="section-label"><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="ls projects" /></div>
            <div className="section-out"># {projects.length} repos · {projects.filter((p) => p.demo).length} live deployments</div>
            <div className="cert-filters">
              <button
                type="button"
                className={`cert-filter ${projFilter === "All" ? "active" : ""}`}
                onClick={() => setProjFilter("All")}
              >
                All
              </button>
              {projGroups.map((g) => (
                <button
                  type="button"
                  key={g}
                  className={`cert-filter ${projFilter === g ? "active" : ""}`}
                  onClick={() => setProjFilter(g)}
                >
                  {g}
                </button>
              ))}
            </div>
            {layoutN > 0 ? (
              <Suspense fallback={null}><ProjectLayouts key={layoutN + projFilter} layout={layoutN} projects={visibleProjects} onOpen={setOpenProject} /></Suspense>
            ) : (
            <div className="projects-grid">
              {visibleProjects.map((p, i) => (
                <ProjectCard key={p.title} p={p} i={i} onOpen={setOpenProject} />
              ))}
            </div>
            )}
            {projFilter === "All" && filteredProjects.length > PROJ_PREVIEW && (
              <button
                type="button"
                className="pj-showmore"
                onClick={() => setShowAllProjects((v) => !v)}
              >
                {showAllProjects
                  ? "show less"
                  : `show ${filteredProjects.length - PROJ_PREVIEW} more`}
              </button>
            )}
          </Reveal>
        </section>

        <section id="about">
          <Reveal className="container">
            <div className="section-label"><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="cat about.md" /></div>
            <div className="section-out"># identity · education · zeref-ai attached</div>
            <div className="about-grid">
              <div className="about-text">
                {/* One card: the photo and name used to float above it, which
                    read as two unrelated blocks next to a single chat panel.
                    Education was also its own section further down, and the bio
                    prose repeated what the card already showed - so all of it
                    collapsed into this. */}
                {education.map((ed) => (
                  <GlowCard key={ed.school} className="edu-glow">
                    <div className="card-body edu-card">
                      <div className="about-id">
                        <img
                          className="about-photo"
                          src={profile.photo}
                          alt={profile.name}
                          width="320"
                          height="320"
                          loading="lazy"
                        />
                        <div>
                          <div className="about-id-name">{profile.name}</div>
                          <div className="about-id-role">{profile.role} · {profile.location}</div>
                        </div>
                      </div>
                      <div className="edu-main">
                        <div className="timeline-period">{ed.period}</div>
                        <h3 className="edu-school-big">{ed.school}</h3>
                        <div className="edu-degree">{ed.degree}</div>
                      </div>
                      {ed.highlights.length > 0 && (
                        <div className="edu-side">
                          <div className="edu-side-label"># honors &amp; awards</div>
                          <div className="edu-highlights">
                            {ed.highlights.map((h) => (
                              <div className="hon" key={h}>- {h}</div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </GlowCard>
                ))}
              </div>
              <div className="about-chat">
                <GlowCard>
                  <ChatWidget />
                </GlowCard>
              </div>
            </div>
          </Reveal>
        </section>

        <section id="experience">
          <Reveal className="container">
            <div className="section-label"><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="git log --career" /></div>
            <div className="section-out"># {experience.length} commits on branch career/main</div>
            <div className="timeline" ref={timelineRef}>
              {experience.map((exp, idx) => (
                <div
                  className={`timeline-item ${idx % 2 === 0 ? "left" : "right"}`}
                  key={exp.role + exp.company}
                >
                  <div className="timeline-marker" />
                  <BorderGlow
                    edgeSensitivity={20}
                    glowColor="258 90 76"
                    backgroundColor="var(--surface)"
                    borderRadius={16}
                    glowRadius={30}
                    glowIntensity={1.0}
                    coneSpread={25}
                    colors={["var(--accent)", "var(--accent-2)", "var(--accent)"]}
                    className="timeline-card"
                  >
                    <div className="timeline-content">
                      <div className="timeline-period">
                        {exp.period} · {exp.location}
                      </div>
                      <h3 className="exp-role">{exp.role}</h3>
                      <div className="exp-company">{exp.company}</div>
                      {exp.tracks ? (
                        <div className="exp-tracks">
                          {exp.tracks.map((t) => <ExpTrack key={t.name} t={t} />)}
                        </div>
                      ) : (
                        <ul className="exp-bullets">
                          {exp.bullets.map((b, i) => <li key={i}>{b}</li>)}
                        </ul>
                      )}
                    </div>
                  </BorderGlow>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        <section id="certifications">
          <Reveal className="container">
            <div className="section-label"><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="ls certs" /></div>
            <div className="section-out"># {certifications.length} credentials · all verified ✓</div>
            <div className="cert-filters">
              <button
                type="button"
                className={`cert-filter ${certFilter === "All" ? "active" : ""}`}
                onClick={() => setCertFilter("All")}
              >
                All
              </button>
              {issuers.map((iss) => (
                <button
                  type="button"
                  key={iss}
                  className={`cert-filter ${certFilter === iss ? "active" : ""}`}
                  onClick={() => setCertFilter(iss)}
                >
                  <IssuerIcon issuer={iss} />
                  {iss}
                </button>
              ))}
            </div>
            <div className="certs-grid">
              {visibleCerts.map((c) => (
                <CertCard key={c.name} c={c} />
              ))}
            </div>
          </Reveal>
        </section>

        <section id="skills">
          <Reveal className="container">
            <div className="section-label"><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="which --all" /></div>
            <div className="section-out"># {skills.reduce((n, g) => n + g.items.length, 0)} packages installed across {skills.length} groups</div>
            <SkillExplorer onOpen={setOpenProject} />
          </Reveal>
        </section>

        <section id="contact" className="contact">
          <Reveal className="container">
            <div className="section-label" style={{ justifyContent: "center" }}><span className="prompt-sym" aria-hidden="true">❯</span> <TypeOn keepCaret text="ssh zeref@contact" /></div>
            <div className="section-out" style={{ textAlign: "center" }}># connection open · awaiting message</div>
            <WordRise className="scroll-float scroll-float-text" text="Let's build something that matters." accentFrom={3} />
            <p>
              Open to <span className="contact-accent">AI / ML engineering</span> and <span className="contact-accent">data analytics</span> roles - internships or
              entry-level. I ship end-to-end and learn fast. Based in {profile.location}.
            </p>
            <ContactForm />
            <div className="contact-links">
              <CopyButton value={profile.email} className="contact-icon" labelIdle="Email" />
              <CopyButton
                value="09934466975"
                className="contact-icon"
                labelIdle="Phone"
                icon={<LuPhone />}
              />
              {profile.links.map((l) => (
                <a
                  key={l.label}
                  href={l.url}
                  target="_blank"
                  rel="noreferrer"
                  className="contact-icon"
                  aria-label={l.label}
                  data-label={l.label}
                >
                  {l.label === "GitHub" ? <SiGithub /> : <LuLinkedin />}
                </a>
              ))}
              <a
                href="https://www.kaggle.com/johnandreimartinez"
                target="_blank"
                rel="noreferrer"
                className="contact-icon"
                aria-label="Kaggle"
                data-label="Kaggle"
              >
                <KaggleMark />
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <BackToTop />
    </>
  );
}
