import { useTheme } from "../lib/ThemeContext";
import type { ThemePreference } from "../lib/theme";

// The header theme switcher, ported from the BI Migrations dashboard
// (src/components/ThemeToggle.tsx): a single icon button that cycles through
// the three states — auto (follow the OS) -> light -> dark -> auto. The
// active state is shown by the icon itself: a sun (light), a moon (dark), or
// the auto glyph (a sun circle with a bold letter A inside it). The choice is
// persisted to the shared "bi-migrations-theme" key by ThemeContext.
//
// Icons are inline SVGs drawn to the dashboard's spec: 24x24 viewBox,
// stroke-only, round caps/joins, currentColor, rendered at 16px.

const STROKE = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// Auto glyph: the sun's circle + rays with a bold letter "A" filling the
// circle's interior (the dashboard's AutoIcon).
function AutoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 .5v2M12 21.5v2M.5 12h2M21.5 12h2M3.87 3.87l1.41 1.41M20.13 3.87l-1.41 1.41M3.87 20.13l1.41-1.41M20.13 20.13l-1.41-1.41" />
      <path d="M8.6 16 12 8l3.4 8" strokeWidth={2.2} />
      <path d="M10.9 13.4h2.2" strokeWidth={2.2} />
    </svg>
  );
}

// Sun (light): circle + eight rays.
function SunIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

// Moon (dark): crescent.
function MoonIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" {...STROKE} aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  );
}

const ICONS: Record<ThemePreference, React.ReactNode> = {
  system: <AutoIcon />,
  light: <SunIcon />,
  dark: <MoonIcon />,
};

const LABELS: Record<ThemePreference, string> = {
  system: "auto (follows system)",
  light: "light",
  dark: "dark",
};

// Full three-state cycle: auto -> light -> dark -> auto -> ...
const NEXT: Record<ThemePreference, ThemePreference> = {
  system: "light",
  light: "dark",
  dark: "system",
};

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const next = NEXT[preference];
  const label = `Theme: ${LABELS[preference]}. Switch to ${LABELS[next]}`;

  return (
    <button
      className="icon-btn theme-toggle"
      aria-label={label}
      title={label}
      data-testid="theme-toggle"
      onClick={() => setPreference(next)}
    >
      {ICONS[preference]}
    </button>
  );
}
