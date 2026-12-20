"""Draw the case-study figures from files committed in this repo.

    python scripts/make_figures.py  ->  public/case-study/img/{keyword,index,parts}.png

Inputs: api/_index.json (the chat index), public/case-study/data/keyword-eval.json
(written by `node scripts/eval-search.mjs --offline`), and the source files whose
lines are counted in parts.png.
"""
import json
from collections import Counter
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib import font_manager

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "public" / "case-study"
OUT = PAGE / "img"

PROJ, GREY = "#3f6b00", "#808080"   # terminal lime (light shade) and the neutral
PAPER, INK, MUTED, GRID = "#ffffff", "#1c1917", "#6b645f", "#e7e5e4"
TINT = "#e3efcc"

for f in (PAGE / "fonts").glob("*.ttf"):
    font_manager.fontManager.addfont(str(f))
plt.rcParams.update({
    "font.family": "Instrument Sans", "font.size": 11, "text.color": INK,
    "axes.facecolor": PAPER, "figure.facecolor": PAPER, "savefig.facecolor": PAPER,
    "axes.edgecolor": GRID, "axes.labelcolor": MUTED, "axes.spines.top": False,
    "axes.spines.right": False, "axes.spines.left": False, "axes.grid": True,
    "axes.grid.axis": "y", "grid.color": GRID, "grid.linewidth": 0.8,
    "xtick.color": MUTED, "ytick.color": MUTED, "axes.axisbelow": True,
})

index = json.loads((ROOT / "api" / "_index.json").read_text(encoding="utf-8"))
records = index["records"]
ev = json.loads((PAGE / "data" / "keyword-eval.json").read_text(encoding="utf-8"))


def head(ax, title, sub):
    ax.set_title(title, loc="left", fontsize=14, fontweight="bold", pad=26)
    ax.text(0, 1.03, sub, transform=ax.transAxes, fontsize=9.5, color=MUTED)


def keyword():
    ranks = Counter(q["rank"] for q in ev["questions"])
    labels = ["1st", "2nd", "3rd", "4th", "5th", "6th", "missed"]
    vals = [ranks.get(i, 0) for i in range(1, 7)] + [ranks.get(None, 0)]
    n = len(ev["questions"])
    fig, ax = plt.subplots(figsize=(10, 4.6))
    ax.bar(labels, vals, 0.6, color=[PROJ] + [GREY] * 6, edgecolor=PAPER, linewidth=2)
    for i, v in enumerate(vals):
        ax.text(i, v + 0.4, str(v), ha="center", fontsize=11, fontweight="bold")
    ax.set_ylim(0, max(vals) + 4)
    ax.set_xlabel("position of the first chunk from the right source")
    ax.set_ylabel("questions")
    ax.tick_params(axis="x", length=0)
    head(ax, "Where the right chunk landed, keyword search only",
         f"{n} questions against {ev['chunks']} chunks. Meaning and hybrid modes need an Azure key and were not run here.")
    fig.subplots_adjust(top=0.78, bottom=0.17, left=0.08, right=0.97)
    fig.savefig(OUT / "keyword.png", dpi=150)
    plt.close(fig)


def index_fig():
    kind = lambda r: r["source"].split("/")[0]
    chunks, chars = Counter(), Counter()
    for r in records:
        chunks[kind(r)] += 1
        chars[kind(r)] += len(r["text"])
    order = [k for k, _ in chunks.most_common()]
    total = sum(chars.values())
    noemb = sum(1 for r in records if not r.get("embedding"))
    fig, (a, b) = plt.subplots(1, 2, figsize=(12, 4.6), gridspec_kw={"wspace": 0.35})
    cols = [PROJ if k == "readme" else GREY for k in order]
    a.barh(order[::-1], [chunks[k] for k in order][::-1], 0.6, color=cols[::-1], edgecolor=PAPER, linewidth=2)
    for i, k in enumerate(order[::-1]):
        a.text(chunks[k] + 3, i, str(chunks[k]), va="center", fontsize=10)
    a.grid(axis="y", visible=False); a.set_xlim(0, max(chunks.values()) * 1.15)
    head(a, "Chunks by source", f"{len(records)} chunks in api/_index.json")
    b.barh(order[::-1], [100 * chars[k] / total for k in order][::-1], 0.6, color=cols[::-1], edgecolor=PAPER, linewidth=2)
    for i, k in enumerate(order[::-1]):
        b.text(100 * chars[k] / total + 1.2, i, f"{100 * chars[k] / total:.1f}%", va="center", fontsize=10)
    b.grid(axis="y", visible=False); b.set_xlim(0, 80)
    head(b, "Share of the text", f"{noemb} of {len(records)} chunks have no vector yet (keyword search only)")
    fig.subplots_adjust(top=0.78, bottom=0.08, left=0.1, right=0.97)
    fig.savefig(OUT / "index.png", dpi=150)
    plt.close(fig)


def parts():
    files = [
        ("api/chat.js", "The serverless function: rate limit, retrieval, Azure call, streaming"),
        ("api/_search.js", "Hybrid search: BM25, cosine, reciprocal rank fusion"),
        ("scripts/build-index.mjs", "Reads the site, chunks it, embeds it, writes the index"),
        ("scripts/eval-search.mjs", "Asks 40 fixed questions and counts where the answer lands"),
        ("scripts/prerender-meta.mjs", "One HTML page per project with its own tags, plus the sitemap"),
        ("src/components/ChatWidget.jsx", "The chat box in the browser"),
        ("vercel.json", "Rewrites, redirect and the response headers"),
    ]
    cells = []
    for f, what in files:
        n = len((ROOT / f).read_text(encoding="utf-8").splitlines())
        cells.append([f, f"{n:,}", what])
    fig, ax = plt.subplots(figsize=(11, 3.9)); ax.axis("off")
    fig.suptitle("The files that make up the chatbot and the site's delivery", fontsize=16, fontweight="bold", y=0.97)
    t = ax.table(cellText=cells, colLabels=["File", "Lines", "What it does"], loc="center",
                 cellLoc="left", colWidths=[0.34, 0.07, 0.59])
    t.auto_set_font_size(False); t.set_fontsize(11); t.scale(1, 2.0)
    for (i, j), cell in t.get_celld().items():
        cell.set_edgecolor(GRID)
        cell._loc = "right" if j == 1 else "left"
        cell.PAD = 0.04
        if i == 0:
            cell.set_facecolor(INK); cell.set_text_props(color="white", fontweight="bold")
        else:
            cell.set_facecolor(TINT if j == 1 else "white")
    fig.text(0.5, 0.02, "Lines counted with splitlines() on the committed files.", ha="center", fontsize=9.5, color=MUTED)
    fig.savefig(OUT / "parts.png", dpi=150, bbox_inches="tight")
    plt.close(fig)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    keyword(); index_fig(); parts()
    print(f"wrote keyword.png, index.png, parts.png to {OUT}")
