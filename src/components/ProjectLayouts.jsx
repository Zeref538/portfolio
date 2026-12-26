import { useState } from "react";
import { projectImages } from "../theme.js";
import "./ProjectLayouts.css";

// Local preview only: ?layout=1..10 swaps the projects grid for one of these.
const LAYOUTS = [
  "index list", "featured + grid", "bento", "case-study rows", "ledger table",
  "rail", "sticky preview", "by year", "ls -la", "alternating showcase",
];

const year = (p) => (String(p.date).match(/\d{4}/) || ["—"])[0];
const img = (p) => projectImages(p, "dark")[0];

function Cover({ p, className = "" }) {
  const src = img(p);
  return (
    <div className={`pl-cover ${className}`}>
      {src ? <img src={src} alt={`${p.title} preview`} loading="lazy" /> : <span>{p.title.split(" ")[0]}</span>}
    </div>
  );
}

function Tags({ p, n = 4 }) {
  return <div className="pl-tags">{p.tags.slice(0, n).map((t) => <span key={t}>{t}</span>)}</div>;
}

function Row({ p, onOpen, children, className }) {
  return (
    <button type="button" className={className} onClick={() => onOpen(p)}>
      {children}
    </button>
  );
}

export default function ProjectLayouts(props) {
  return (
    <>
      <div className="pl-switch" role="navigation" aria-label="Layout preview">
        <a href="?layout=0#projects">current</a>
        {LAYOUTS.map((name, i) => (
          <a key={name} href={`?layout=${i + 1}#projects`} className={props.layout === i + 1 ? "on" : ""}>{i + 1} {name}</a>
        ))}
      </div>
      <Layout {...props} />
    </>
  );
}

function Layout({ layout, projects, onOpen }) {
  const [hover, setHover] = useState(projects[0]);
  const ps = projects;

  switch (layout) {
    case 1: // editorial index with floating preview
      return (
        <div className="pl1">
          <div className="pl1-list">
            {ps.map((p, i) => (
              <Row key={p.title} p={p} onOpen={onOpen} className="pl1-row">
                <span className="pl-num">{String(i + 1).padStart(2, "0")}</span>
                <span className="pl1-title" onMouseEnter={() => setHover(p)}>{p.title}</span>
                <span className="pl-muted">{p.category}</span>
                <span className="pl-muted">{year(p)}</span>
              </Row>
            ))}
          </div>
          {hover && <Cover p={hover} className="pl1-peek" />}
        </div>
      );
    case 2: { // one featured, rest in grid
      const [f, ...rest] = ps;
      return (
        <div className="pl2">
          <Row p={f} onOpen={onOpen} className="pl2-feat">
            <Cover p={f} />
            <div>
              <span className="pl-kicker">featured · {f.category}</span>
              <h3>{f.title}</h3>
              <p>{f.description}</p>
              {f.metric && <span className="pl-metric">▸ {f.metric}</span>}
            </div>
          </Row>
          <div className="pl2-grid">
            {rest.map((p) => (
              <Row key={p.title} p={p} onOpen={onOpen} className="pl-card">
                <Cover p={p} />
                <h4>{p.title}</h4>
                <span className="pl-muted">{p.category}</span>
              </Row>
            ))}
          </div>
        </div>
      );
    }
    case 3: // bento
      return (
        <div className="pl3">
          {ps.map((p, i) => (
            <Row key={p.title} p={p} onOpen={onOpen} className={`pl-card pl3-${i % 7}`}>
              <Cover p={p} />
              <h4>{p.title}</h4>
              {p.metric && <span className="pl-metric">▸ {p.metric}</span>}
            </Row>
          ))}
        </div>
      );
    case 4: // case-study rows, metric first
      return (
        <div className="pl4">
          {ps.map((p) => (
            <Row key={p.title} p={p} onOpen={onOpen} className="pl4-row">
              <div className="pl4-metric">{p.metric || p.category}</div>
              <div>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <Tags p={p} />
              </div>
              <Cover p={p} />
            </Row>
          ))}
        </div>
      );
    case 5: // ledger table
      return (
        <div className="pl5">
          <div className="pl5-head"><span>project</span><span>type</span><span>result</span><span>stack</span><span>year</span></div>
          {ps.map((p) => (
            <Row key={p.title} p={p} onOpen={onOpen} className="pl5-row">
              <span className="pl5-t">{p.title}</span>
              <span className="pl-muted">{p.category}</span>
              <span className="pl-signal">{p.metric || "·"}</span>
              <span className="pl-muted">{p.tags.slice(0, 3).join(", ")}</span>
              <span className="pl-muted">{year(p)}</span>
            </Row>
          ))}
        </div>
      );
    case 6: // horizontal rail
      return (
        <div className="pl6">
          {ps.map((p) => (
            <Row key={p.title} p={p} onOpen={onOpen} className="pl-card pl6-card">
              <Cover p={p} />
              <h4>{p.title}</h4>
              <p>{p.description}</p>
            </Row>
          ))}
        </div>
      );
    case 7: // split: list left, sticky detail right
      return (
        <div className="pl7">
          <div className="pl7-list">
            {ps.map((p) => (
              <Row key={p.title} p={p} onOpen={onOpen} className={`pl7-item ${hover === p ? "on" : ""}`}>
                <span onMouseEnter={() => setHover(p)} onFocus={() => setHover(p)}>{p.title}</span>
              </Row>
            ))}
          </div>
          {hover && (
            <div className="pl7-detail">
              <Cover p={hover} />
              <span className="pl-kicker">{hover.category} · {hover.date}</span>
              <h3>{hover.title}</h3>
              <p>{hover.description}</p>
              {hover.metric && <span className="pl-metric">▸ {hover.metric}</span>}
              <Tags p={hover} n={6} />
            </div>
          )}
        </div>
      );
    case 8: { // grouped by year
      const years = [...new Set(ps.map(year))].sort().reverse();
      return (
        <div className="pl8">
          {years.map((y) => (
            <section key={y} className="pl8-year">
              <h3>{y}</h3>
              <div>
                {ps.filter((p) => year(p) === y).map((p) => (
                  <Row key={p.title} p={p} onOpen={onOpen} className="pl8-item">
                    <strong>{p.title}</strong>
                    <span className="pl-muted">{p.description}</span>
                  </Row>
                ))}
              </div>
            </section>
          ))}
        </div>
      );
    }
    case 9: // terminal ls -la
      return (
        <div className="pl9">
          <div className="pl-muted">total {ps.length}</div>
          {ps.map((p) => (
            <Row key={p.title} p={p} onOpen={onOpen} className="pl9-row">
              <span className="pl-muted">{p.demo ? "drwxr-xr-x" : "-rw-r--r--"}</span>
              <span className="pl-muted">{year(p)}</span>
              <span className="pl-signal">{(p.metric || "").slice(0, 28)}</span>
              <span className="pl9-name">{p.title.toLowerCase().replace(/\s+/g, "-")}/</span>
            </Row>
          ))}
        </div>
      );
    default: // 10: large alternating showcase
      return (
        <div className="pl10">
          {ps.map((p, i) => (
            <Row key={p.title} p={p} onOpen={onOpen} className={`pl10-row ${i % 2 ? "flip" : ""}`}>
              <Cover p={p} />
              <div>
                <span className="pl-kicker">{p.category} · {year(p)}</span>
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                {p.metric && <span className="pl-metric">▸ {p.metric}</span>}
                <Tags p={p} n={5} />
              </div>
            </Row>
          ))}
        </div>
      );
  }
}
