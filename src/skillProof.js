import { projects, skills } from "./data.js";

// A project's tags rarely spell a skill the way the skills list does ("MySQL"
// is SQL, "Java 21" is Java), so these say what else counts as proof.
const ALSO = {
  SQL: (p) => p.tags.some((t) => /mysql|postgresql|duckdb|sqlite/i.test(t)),
  // the fine-tuning repos load and train with Hugging Face libraries
  "Hugging Face": (p) => p.tags.includes("LoRA") || p.tags.includes("QLoRA"),
  MongoDB: (p) => /MongoDB/.test(p.description),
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
export const proof = (s) =>
  projects.filter((p) => p.tags.some((t) => t.toLowerCase() === s.toLowerCase()) || ALSO[s]?.(p));

/** Skills no project backs up. The build stops if there are any. */
export const unproven = () => skills.flatMap((g) => g.items).filter((s) => !proof(s).length);
