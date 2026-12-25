import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { LuArrowLeft } from "react-icons/lu";
import "./project-page.css";

export default function NotFound() {
  const { pathname } = useLocation();
  // A mistyped address gets this page as 404.html, with its own title and a real
  // 404 status. This covers a bad link followed inside the site.
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "Page not found - John Andrei Martinez";
    return () => { document.title = prevTitle; };
  }, []);

  return (
    <div className="pp-wrap">
      <div className="pp-container pp-missing">
        <div className="section-label">$ cat {pathname}</div>
        <h1>404 - no such page</h1>
        <p>That URL does not exist here. It may have been renamed or never existed.</p>
        <Link className="btn btn-ghost" to="/">
          <LuArrowLeft /> back to the homepage
        </Link>
      </div>
    </div>
  );
}
