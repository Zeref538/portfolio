import { useState } from "react";
import { projects, skills } from "../data.js";
import { SkillIcon } from "../skillIcons.jsx";
import "./SkillExplorer.css";

// A project's tags rarely spell a skill the way the skills list does ("MySQL"
// is SQL, "Java 21" is Java), so these say what else counts as proof.
const ALSO = {
  SQL: (p) => p.tags.some((t) => /mysql|postgresql|duckdb|sqlite/i.test(t)),
  Azure: (p) => p.tags.includes("Azure OpenAI"),
  Java: (p) => p.tags.includes("Java 21"),
  CNNs: (p) => p.tags.includes("YOLOv8"),
  LSTM: (p) => /\bLSTM\b/.test([p.description, ...p.highlights].join(" ")),
  Git: (p) => !!p.link,
  GitHub: (p) => !!p.link,
  Netlify: (p) => /netlify\.app/.test(p.live || ""),
  Vercel: (p) => /vercel\.app/.test(p.live || ""),
  Render: (p) => /onrender\.com/.test(p.live || ""),
};
const proof = (s) =>
  projects.filter((p) => p.tags.some((t) => t.toLowerCase() === s.toLowerCase()) || ALSO[s]?.(p));

const GROUPS = skills.map((g) => ({
  name: g.group,
  rows: g.items.map((s) => [s, proof(s)]).sort((a, b) => b[1].length - a[1].length),
}));

export default function SkillExplorer({ onOpen }) {
  const [group, setGroup] = useState(GROUPS[0]);
  const [[skill, hits], setPick] = useState(GROUPS[0].rows[0]);
  return (
    <div className="sx">
      <div className="sx-tabs" role="group" aria-label="Skill groups">
        {GROUPS.map((g) => (
          <button key={g.name} type="button" aria-pressed={g === group} onClick={() => { setGroup(g); setPick(g.rows[0]); }}>
            {g.name}
          </button>
        ))}
      </div>
      <div className="sx-body">
        {/* the key makes each group's list start scrolled to the top */}
        <ul className="sx-list" key={group.name} aria-label={group.name}>
          {group.rows.map((r) => (
            <li key={r[0]}>
              <button type="button" aria-pressed={r[0] === skill} onClick={() => setPick(r)}>
                <SkillIcon name={r[0]} /><span>{r[0]}</span>{r[1].length > 0 && <em>{r[1].length}</em>}
              </button>
            </li>
          ))}
        </ul>
        <div className="sx-detail" aria-live="polite">
          <h3><SkillIcon name={skill} />{skill}</h3>
          <p>{hits.length ? `used in ${hits.length} project${hits.length > 1 ? "s" : ""}` : "not in a listed project yet"}</p>
          <ul>
            {hits.map((p) => (
              <li key={p.title}>
                <button type="button" aria-haspopup="dialog" onClick={() => onOpen(p)}>
                  {p.title.split(/ [-–:] /)[0]}<span>{p.date}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
