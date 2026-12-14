import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";

// Page frame: navigation, content and footer. Scrolls to the element named by
// the URL's #hash (e.g. /#latest) if there is one, and otherwise back to the
// top when the route changes, since client-side navigation keeps the old
// scroll position.
export default function Layout({ children }) {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1));
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
