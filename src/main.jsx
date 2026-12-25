import React from "react";
import ReactDOM from "react-dom/client";
import SiteRoutes from "./routes.jsx";
import { BrowserRouter } from "react-router-dom";
// Fonts ship with the site instead of loading from fonts.googleapis.com. A
// Google-hosted font sends every visitor's IP address to Google on every page
// view, which is a disclosure nobody agreed to, and it is one more network
// round trip before any text can paint.
import "@fontsource/sora/600.css";
import "@fontsource/sora/700.css";
import "@fontsource/sora/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource-variable/jetbrains-mono";
import "./index.css";
// The site's look sits on top of index.css: case-study fonts, then the
// black/white/purple theme with light and dark mode. Order matters, later wins.
import "./theme-fonts.css";
import "./theme-mix.css";
import "./theme-enchant.css";
// Analytics is a count of visits, not a tracker: no cookies, no cross-site
// profile, so no consent banner is needed. SpeedInsights reports the load speed
// real visitors get, which is the only speed number that matters -- my machine on
// my connection is not a measurement of anything.
// Both stay silent until Analytics and Speed Insights are switched on for this
// project in the Vercel dashboard.
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { finishLoader } from "./loader.js";

// #root arrives already filled in, for search engines (src/prerender.jsx). It is
// redrawn here rather than hydrated: the hero animations start from other values
// in a browser, and the loader hides the swap.
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <SiteRoutes />
    </BrowserRouter>
    <Analytics />
    <SpeedInsights />
  </React.StrictMode>
);

finishLoader();
