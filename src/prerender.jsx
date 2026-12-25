import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import SiteRoutes from "./routes.jsx";

// Draws one page to plain HTML at build time (scripts/prerender-meta.mjs).
export function render(url) {
  return (
    renderToString(<StaticRouter location={url}><SiteRoutes /></StaticRouter>)
      // The hero name is an SVG that spells each letter twice (outline, then
      // fill). As text that reads "John AndreiJohn Andrei", so write it once.
      .replace(/(aria-label="([^"]+)"[^>]*>)<svg class="stroke-text__svg".*?<\/svg>/g, "$1$2")
      // Icons carry no text and were a third of the file.
      .replace(/<svg.*?<\/svg>/gs, "")
      // These two start hidden and wait for a script to reveal them on scroll.
      // Nobody without JavaScript would ever see them, so save them as shown.
      .replaceAll('class="reveal ', 'class="reveal visible ')
      .replaceAll('class="word-rise ', 'class="word-rise in ')
  );
}
