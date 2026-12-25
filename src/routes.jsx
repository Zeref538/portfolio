import { Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import ProjectPage from "./ProjectPage.jsx";
import NotFound from "./NotFound.jsx";
import Privacy from "./Privacy.jsx";

// The browser (main.jsx) and the build (prerender.jsx) both draw the site from
// this one list, so the HTML a search engine reads can't differ from the page.
export default function SiteRoutes() {
  return (
    <Routes>
      <Route path="/" element={<App />} />
      <Route path="/projects/:slug" element={<ProjectPage />} />
      <Route path="/privacy" element={<Privacy />} />
      {/* Anything else. The build saves this one as 404.html, which the host
          sends, with a real 404 status, for any address that doesn't exist. */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
