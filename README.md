# John Andrei Martinez - Portfolio

**Live site: [johnandrei.vercel.app](https://johnandrei.vercel.app)**

**Case study: [johnandrei.vercel.app/case-study/](https://johnandrei.vercel.app/case-study/)** (how the chatbot and the site work, with the limits written down)

AI/ML portfolio with an "ML terminal" personality - boot log, CRT scanlines, tmux-style status bar - and **zeref-bot**, a **RAG** chatbot (Azure OpenAI gpt-5-mini) that answers recruiter questions about me by retrieving over an embedded index of the whole site - projects, READMEs, and a recruiter FAQ - served through a rate-limited Vercel serverless function.

React 18 + Vite, no UI libraries.

## Featured projects

The site shows five full cards and groups everything else into short rows.

| Project | What it is | Headline result |
|---|---|---|
| Fix First | Ranks which web pages to refresh first, against a five-line rule written before any model | P@50 0.853 vs 0.764 for the rule, better in 25 of 30 folds |
| Count Once | Usage metering and billing backend where a retried request is never billed twice | 10 simultaneous retries, 1 billed event, 30 tests |
| Fox, Not Wolf | Matches images to blog posts by meaning, and refuses a wrong match | 13/13 first suggestions right, 3/3 posts with no match refused |
| TAB | Reads receipts into a ledger and flags the ones whose numbers don't add up | 89 of 100 totals right on CORD receipts, 1% wrong without a warning ([demo](https://tab-receipts.vercel.app/demo)) |
| [LLM Observability](https://github.com/Zeref538/llm-observability) | Dashboard of what my own AI coding costs and how long it waits ([demo](https://zeref538.github.io/llm-observability/)) | $99.15 at list price vs $641.79 without caching, 1,619 replies |

Full details, screenshots, and demos on the [live site](https://johnandrei.vercel.app).

## Stack & features

- **Frontend:** React 18 + Vite, GSAP, custom canvas effects (cursor, particle grid) - rAF-driven, paused on hidden tabs, disabled on touch / reduced-motion
- **zeref-bot (RAG):** `scripts/build-index.mjs` embeds the whole site (data.js + `knowledge/*.md` + project READMEs) into a static vector index; `api/chat.js` embeds the question, cosine-retrieves the top chunks, and grounds Azure OpenAI on them - per-IP rate limited, graceful fallback to full context
- **Perf:** vendor chunk splitting, rAF-throttled scroll effects, static film grain, offscreen-paused card cross-fades, fonts as the only third-party request

## Run locally

```bash
npm install
npm run dev    # http://localhost:5173
npm run build  # production build into dist/
npm run index  # refresh the project READMEs from GitHub, then rebuild zeref-bot's index (api/_index.json)
```

`npm run index` needs the Azure env vars (`.env.local`) and an embeddings deployment
(`text-embedding-3-small`, or set `AZURE_OPENAI_EMBED_DEPLOYMENT`). Commit the regenerated
`api/_index.json`. If the index is missing, the bot falls back to full-context grounding.

## Edit content - no code knowledge needed

**Everything on the site lives in [`src/data.js`](src/data.js)** - profile, experience, projects, skills, certifications, education.

- **Add a project:** copy one `{ ... }` block in the `projects` array, edit, save.
- **Add a certification:** add a `{ name, issuer, year, url, image }` line to `certifications` (badge PNGs go in `public/certs/`).
- Same pattern for `skills`, `education`, `profile`.

The dev server hot-reloads instantly.

## Deploy

```bash
npm run build
```

Push to GitHub and import in Vercel (auto-detects Vite; the chatbot needs the Azure OpenAI env vars from `.env.local` set in Vercel), or drop `dist/` on Netlify for a static-only build.
