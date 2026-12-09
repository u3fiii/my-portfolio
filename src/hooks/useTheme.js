import { useSyncExternalStore } from "react";

/**
 * Light/dark theme stored as a `.dark` class on <html>.
 * On first visit, index.html follows the system preference before first paint;
 * an explicit visitor choice is saved and restored on later visits.
 */
const STORAGE_KEY = "theme";
let transitionTimeout;

function apply(theme, animate = true) {
  const root = document.documentElement;
  const nextIsDark = theme === "dark";
  if (root.classList.contains("dark") === nextIsDark) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion && animate) {
    root.classList.add("theme-transitioning");
    window.clearTimeout(transitionTimeout);
    transitionTimeout = window.setTimeout(() => {
      root.classList.remove("theme-transitioning");
    }, 320);
  }
  root.classList.toggle("dark", nextIsDark);
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribe(onChange) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });
  return () => observer.disconnect();
}

export function setTheme(theme, options = {}) {
  apply(theme, options.animate !== false);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage blocked (private mode etc.) — the theme still applies for this visit.
  }
}

export default function useTheme() {
  const theme = useSyncExternalStore(subscribe, getSnapshot, () => "light");
  const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");
  return { theme, isDark: theme === "dark", setTheme, toggleTheme };
}
