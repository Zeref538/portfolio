import { shelves } from "../slug.js";
import "./ProjectShelves.css";

const name = (p) => p.title.split(" - ")[0];

// One native <details> row per group: closed it shows the count, the lead
// project and its number; open it lists every project as a small button.
export default function ProjectShelves({ onOpen }) {
  return (
    <div className="ps">
      {shelves.map(({ name: shelf, items, count }) => (
        <details key={shelf} className="ps-shelf">
          <summary>
            <span className="ps-name">{shelf}</span>
            <span className="ps-count">{count || `${items.length} projects`}</span>
            <span className="ps-lead"><b>{name(items[0])}</b> {items[0].metric}</span>
          </summary>
          <ul>
            {items.map((p) => (
              <li key={p.title}>
                <button type="button" aria-haspopup="dialog" onClick={() => onOpen(p)}>
                  <span className="ps-thumb">
                    <img className="ps-dark" src={p.image} alt="" loading="lazy" />
                    <img className="ps-light" src={p.imagesLight?.[0] || p.image} alt="" loading="lazy" />
                  </span>
                  <span className="ps-text">
                    <b>{p.title}</b>
                    <span>{p.metric}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
