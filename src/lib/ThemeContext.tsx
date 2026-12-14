import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyTheme,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
  subscribeToSystemTheme,
  type ResolvedTheme,
  type ThemePreference,
} from "./theme";

// React side of the theme system (the storage/apply logic lives in theme.ts).
// Ported from the BI Migrations dashboard: ThemeProvider mounts once in
// main.tsx above the router, so every screen reads the same preference. The
// initial state is read from localStorage synchronously, and
// public/theme-init.js has already set [data-theme] before first paint, so
// there is no flash of the wrong theme and no light-frame on dark loads.

type ThemeContextValue = {
  /** What the user picked: "light" | "dark" | "system". */
  preference: ThemePreference;
  /** The theme actually on screen (system collapsed to light/dark). */
  resolved: ResolvedTheme;
  /** Change the preference; persists it and applies it immediately. */
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(() =>
    loadThemePreference(),
  );
  const [resolved, setResolved] = useState<ResolvedTheme>(() =>
    resolveTheme(loadThemePreference()),
  );

  // Apply whenever the preference changes (and once on mount — idempotent,
  // it only re-asserts what theme-init.js already set).
  useEffect(() => {
    setResolved(applyTheme(preference));
  }, [preference]);

  // In "system" mode, follow OS theme changes live (auto dark schedules,
  // the OS toggle, emulator switches). Other modes ignore the media query.
  useEffect(() => {
    if (preference !== "system") return;
    return subscribeToSystemTheme(() => {
      setResolved(applyTheme("system"));
    });
  }, [preference]);

  const setPreference = useCallback((next: ThemePreference) => {
    saveThemePreference(next);
    setPreferenceState(next);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");
  return ctx;
}
