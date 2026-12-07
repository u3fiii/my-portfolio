import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";
import { LENIS_OPTIONS, useLenis } from "../../hooks/useLenis.jsx";
import { resetScrollAfterPaint } from "../../utils/resetScroll.js";

/** Resets scroll on route change; hash anchors are handled by ScrollToHash. */
export default function ScrollRestoration() {
  const { pathname, hash } = useLocation();
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;
    const isArticle = pathname.startsWith("/case-studies/") || pathname.startsWith("/work/");
    lenis.options.duration = isArticle ? 0.55 : LENIS_OPTIONS.duration;
    lenis.options.easing = LENIS_OPTIONS.easing;
  }, [pathname, lenis]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useLayoutEffect(() => {
    if (hash) return;

    const timeoutId = resetScrollAfterPaint(lenis);
    return () => window.clearTimeout(timeoutId);
  }, [pathname, hash, lenis]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.hash) return;
      resetScrollAfterPaint(lenis);
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, [lenis]);

  return null;
}
