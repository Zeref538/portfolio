// Runs after `vite build`. The site is a single-page app, so every URL would get
// the same index.html: the homepage's title, description and canonical link, and
// an empty <body>. Search engines and AI crawlers that don't run JavaScript saw
// 0 words and no links on every page (measured 2026-12-25).
//
// This writes one real file per page - the homepage, each project, /privacy and
// 404.html - with that page's own head tags and its text (src/prerender.jsx).
// vercel.json's cleanUrls serves dist/projects/<slug>.html at /projects/<slug>.
// sitemap.xml comes from the same list, so the two can't drift apart.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "vite";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIST = path.join(ROOT, "dist");
const SITE = "https://johnandrei.vercel.app";

const { projects } = await import(pathToFileURL(path.join(ROOT, "src", "data.js")).href);
const { slugify } = await import(pathToFileURL(path.join(ROOT, "src", "slug.js")).href);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Google shows about 155 characters of a description; cut at a word, not mid-word.
function clip(text, max = 155) {
  if (text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max - 1)).replace(/[\s,;:-]+$/, "") + "...";
}

// Replace one attribute value on the single tag matched by `tag`. Throws if the
// tag is missing, so a renamed tag in index.html fails the build loudly instead
// of shipping 20 pages that silently kept the homepage's value.
function set(html, tag, attr, value) {
  const re = new RegExp(`(<${tag}[^>]*?\\s${attr}=")[^"]*(")`);
  if (!re.test(html)) throw new Error(`prerender-meta: no <${tag} ${attr}=...> in dist/index.html`);
  return html.replace(re, `$1${esc(value)}$2`);
}

// Vite's own loader reads the .jsx, so the text needs no second build.
// "module-sync" picks the router's ES module copy; its CommonJS one hides its exports.
process.env.NODE_ENV = "production"; // or React's development copy fills the log with warnings
const vite = await createServer({
  root: ROOT,
  appType: "custom",
  logLevel: "error",
  server: { middlewareMode: true },
  ssr: { resolve: { externalConditions: ["module-sync", "node"] } },
});
const { render } = await vite.ssrLoadModule("/src/prerender.jsx");

// Every page has an <h1> and some text, so a page without them means the drawing
// broke. Stop the build: an empty page looks fine in a browser and nobody notices.
function write(file, html, route) {
  const text = render(route);
  const words = text.replace(/<[^>]*>/g, " ").split(/\s+/).length;
  if (!text.includes("<h1") || words < 15) throw new Error(`prerender-meta: ${route} came out empty (${words} words)`);
  if (!html.includes('<div id="root"></div>')) throw new Error("prerender-meta: no empty #root in dist/index.html");
  fs.writeFileSync(path.join(DIST, file), html.replace('<div id="root"></div>', () => `<div id="root">${text}</div>`));
}

// Swap the homepage's structured data for this page's own. "<" is escaped so no
// project text can close the script tag.
function setData(html, graph) {
  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return html.replace(/(<script type="application\/ld\+json">)[\s\S]*?(<\/script>)/, (_, open, close) => open + json + close);
}

function head(html, { title, desc, url }) {
  html = html.replace(/<title>[^<]*<\/title>/, () => `<title>${esc(title)}</title>`);
  html = set(html, 'meta name="description"', "content", desc);
  html = set(html, 'link rel="canonical"', "href", url);
  html = set(html, 'meta property="og:url"', "content", url);
  html = set(html, 'meta property="og:title"', "content", title);
  html = set(html, 'meta property="og:description"', "content", desc);
  html = set(html, 'meta name="twitter:title"', "content", title);
  return set(html, 'meta name="twitter:description"', "content", desc);
}

const base = fs.readFileSync(path.join(DIST, "index.html"), "utf8");
fs.mkdirSync(path.join(DIST, "projects"), { recursive: true });

const urls = [`${SITE}/`, `${SITE}/case-study/`];
for (const p of projects) {
  const slug = slugify(p.title);
  const url = `${SITE}/projects/${slug}`;
  const title = `${p.title} - John Andrei Martinez`;
  const desc = clip(p.description);
  const cover = p.images?.[0] || p.image;
  let html = head(base, { title, desc, url });
  html = set(html, 'meta property="og:type"', "content", "article");
  if (cover) {
    // a screenshot's size isn't known here, so drop the homepage card's 1200x630
    html = html.replace(/\s*<meta property="og:image:(width|height)"[^>]*>/g, "");
    html = set(html, 'meta property="og:image"', "content", SITE + cover);
    html = set(html, 'meta property="og:image:alt"', "content", `${p.title} preview`);
    html = set(html, 'meta name="twitter:image"', "content", SITE + cover);
  }
  const code = /^https:\/\/github\.com\//.test(p.link || "") ? p.link : undefined;
  html = setData(html, [
    {
      "@type": code ? "SoftwareSourceCode" : "CreativeWork",
      "@id": `${url}#project`,
      name: p.title,
      description: p.description,
      url,
      image: cover && SITE + cover,
      codeRepository: code,
      keywords: p.tags,
      author: { "@type": "Person", "@id": `${SITE}/#john`, name: "John Andrei Martinez", url: `${SITE}/` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "John Andrei Martinez", item: `${SITE}/` },
        { "@type": "ListItem", position: 2, name: p.title, item: url },
      ],
    },
  ]);
  write(`projects/${slug}.html`, html, `/projects/${slug}`);
  urls.push(url);
}

write(
  "privacy.html",
  head(setData(base, [{ "@type": "WebPage", name: "Privacy", url: `${SITE}/privacy`, isPartOf: { "@id": `${SITE}/#website` } }]), {
    title: "Privacy - John Andrei Martinez",
    desc: "What this portfolio does with the contact form, the chatbot and visit counts. No accounts, no tracking cookies, nothing sold.",
    url: `${SITE}/privacy`,
  }),
  "/privacy"
);
urls.push(`${SITE}/privacy`);

// The host sends 404.html, with a 404 status, for any address that has no file.
write(
  "404.html",
  set(base, 'meta name="robots"', "content", "noindex")
    .replace(/<title>[^<]*<\/title>/, "<title>Page not found - John Andrei Martinez</title>")
    .replace(/\s*<link rel="canonical"[^>]*>/, "")
    .replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/, ""),
  "/404"
);

// Last, because every page above starts from the empty copy.
write("index.html", base, "/");
await vite.close();

fs.writeFileSync(
  path.join(DIST, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n") +
    `\n</urlset>\n`
);
console.log(`prerender-meta: homepage, ${projects.length} project pages, privacy, 404 + sitemap (${urls.length} URLs)`);
