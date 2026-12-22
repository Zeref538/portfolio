import { useState } from "react";
import { skills } from "../data.js";
import { proof } from "../skillProof.js";
import { SkillIcon } from "../skillIcons.jsx";
import "./SkillExplorer.css";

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
                <SkillIcon name={r[0]} /><span>{r[0]}</span><em>{r[1].length}</em>
              </button>
            </li>
          ))}
        </ul>
        <div className="sx-detail" aria-live="polite">
          <h3><SkillIcon name={skill} />{skill}</h3>
          <p>used in {hits.length} project{hits.length > 1 ? "s" : ""}</p>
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
