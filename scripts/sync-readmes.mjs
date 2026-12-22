// Refresh source-assets/<folder>/README.md from each public repo on GitHub, so
// zeref-bot answers from the current README and not an old copy. Runs before
// `npm run index`. A repo that can't be read keeps the copy it has.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "source-assets");
// folder name -> repo name, only where they differ (GitHub ignores upper and lower case)
const REPO = {
  LeanLLm: "Token-Optimization-LLM-Fine_Tuning",
  "Refusal-Calibration": "refusal-calibration-LLM-Fine-Tuning",
};

const folders = fs.readdirSync(DIR).filter((d) => fs.existsSync(path.join(DIR, d, "README.md")));
await Promise.all(folders.map(async (dir) => {
  const file = path.join(DIR, dir, "README.md");
  try {
    const r = await fetch(`https://raw.githubusercontent.com/Zeref538/${REPO[dir] || dir}/HEAD/README.md`);
    const text = r.ok ? await r.text() : "";
    if (!text.trim()) throw new Error(`HTTP ${r.status}`);
    const same = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n") === text.replace(/\r\n/g, "\n");
    if (!same) fs.writeFileSync(file, text);
    console.log(`${same ? "same   " : "updated"} ${dir}`);
  } catch (e) {
    console.warn(`kept    ${dir} (${e.message})`);
  }
}));
