// Theme preference model for the docs site, ported from the BI Migrations
// dashboard (src/lib/theme.ts): "light", "dark", or "system".
//
// "system" (the default) follows the OS via the prefers-color-scheme media
// query and updates live when the OS theme changes. A manual choice is
// persisted in localStorage and survives reloads and sessions.
//
// The visual switch itself is the [data-theme="dark"] attribute on <html> —
// styles.css defines the full dark palette under it, so every component
// styled with tokens adapts automatically. No attribute = light.
//
// public/theme-init.js applies the same rule before first paint to avoid a
// flash of the wrong theme on load; this module keeps it in sync afterwards.

export type ThemePreference = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

// The product-wide shared key (the dashboard's ThemeMenu writes the same key),
// so the convention matches across the BI Migrations surfaces.
const STORAGE_KEY = "bi-migrations-theme";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/** Read the persisted preference. Anything unknown/absent means "system". */
export function loadThemePreference(): ThemePreference {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === "light" || v === "dark" || v === "system") return v;
    return "system";
  } catch {
    // Storage can throw (privacy mode, disabled cookies) — fall back to system.
    return "system";
  }
}

/** Persist the preference. Failures are swallowed: theming must never break the site. */
export function saveThemePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Ignore — the in-session choice still applies.
  }
}

/** What the OS currently prefers. */
export function systemPrefersDark(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia(DARK_QUERY).matches
  );
}

/** Collapse a preference to the concrete theme that should be on screen. */
export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === "system") return systemPrefersDark() ? "dark" : "light";
  return preference;
}

/** Apply the resolved theme to <html>. Idempotent; returns what was applied. */
export function applyTheme(preference: ThemePreference): ResolvedTheme {
  const resolved = resolveTheme(preference);
  const root = document.documentElement;
  if (resolved === "dark") root.setAttribute("data-theme", "dark");
  else root.removeAttribute("data-theme");
  // Browser chrome (mobile address bar) follows the resolved theme — same
  // colours as index.html's meta tags (--bg: paper-200 / ink-950).
  const meta = document.querySelector('meta[name="theme-color"]:not([media])');
  if (meta) meta.setAttribute("content", resolved === "dark" ? "#05070A" : "#F4F2EC");
  return resolved;
}

/**
 * Subscribe to OS theme changes. In "system" mode the site must follow the
 * OS live (e.g. an auto dark-mode schedule flipping at sunset). Returns an
 * unsubscribe function. Uses the modern event API with the legacy
 * addListener fallback for older Safari.
 */
export function subscribeToSystemTheme(onChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }
  const mq = window.matchMedia(DARK_QUERY);
  const handler = () => onChange();
  if (typeof mq.addEventListener === "function") {
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }
  // Legacy API (Safari < 14).
  mq.addListener(handler);
  return () => mq.removeListener(handler);
}
