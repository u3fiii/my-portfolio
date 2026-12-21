import { useLayoutEffect, useSyncExternalStore } from "react";

/**
 * Light/dark theme stored as a `.dark` class on <html>.
 * Before first paint, index.html applies the page or system default;
 * an explicit visitor choice is saved and restored on later visits.
 */
const STORAGE_KEY = "theme";
let transitionTimeout;
let sessionChoice;

function hasThemeChoice() {
  if (sessionChoice) return true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "light" || saved === "dark";
  } catch {
    return false;
  }
}

// Client-side navigation skips the initial theme script in index.html.
export function usePageDefaultTheme(theme) {
  useLayoutEffect(() => {
    if (hasThemeChoice()) return;
    apply(theme, false);
    return () => {
      if (!hasThemeChoice()) {
        apply(window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light", false);
      }
    };
  }, [theme]);
}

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
  sessionChoice = theme;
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
