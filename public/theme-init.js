// Pre-paint theme bootstrap for the docs site. Runs synchronously from <head>
// before the app bundle, so the first painted frame already has the right
// palette (no flash of light on a dark load, and vice versa).
//
// Ported from the BI Migrations dashboard (public/theme-init.js) and kept in
// lockstep with src/lib/theme.ts: an explicit "light"/"dark" wins, an
// explicit "system" follows the OS, and nothing stored defaults to system.
// The storage key is the product-wide shared "bi-migrations-theme" key, so a
// choice made on the dashboard uses the same convention here.
(function () {
  try {
    var stored = localStorage.getItem("bi-migrations-theme");
    if (stored !== "light" && stored !== "dark") stored = null; // "system" or unset -> OS
    var dark =
      stored === "dark" ||
      (stored !== "light" &&
        window.matchMedia &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    // Keep the browser chrome (mobile address bar) on the resolved theme.
    var meta = document.querySelector('meta[name="theme-color"]:not([media])');
    if (meta) meta.setAttribute("content", dark ? "#05070A" : "#F4F2EC");
  } catch (e) {
    /* storage unavailable — the CSS default (light) applies */
  }
})();
