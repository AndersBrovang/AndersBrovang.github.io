// ---------------------------------------------------------------
// Shared by every page: language, theme, navigation, print, footer.
// Page content lives in content.js, models in their own files.
// ---------------------------------------------------------------

// The date the site last actually changed. Set by hand when publishing:
// a computed date would read the visitor's own clock.
const LAST_UPDATED = "22/12/2026";

// Two languages. both() writes each text in English and Danish and lets
// CSS show one, so switching never rebuilds the page. say() picks the
// current one, for text that cannot hold markup.
function both(en, da) {
  return `<span class="en" lang="en">${en}</span><span class="da" lang="da">${da}</span>`;
}
function isDanish() {
  return document.documentElement.dataset.lang === "da";
}
function say(en, da) {
  return isDanish() ? da : en;
}
function formatNumber(value, options) {
  return new Intl.NumberFormat(isDanish() ? "da-DK" : "en-GB", options || { maximumFractionDigits: 0 }).format(value);
}

// ---------------------------------------------------------------
// Theme toggle (persists via localStorage)
// ---------------------------------------------------------------

// The theme itself is applied by the inline script in <head> so there
// is no flash of the wrong theme on load. This only wires the button.
function initTheme() {
  const root = document.documentElement;
  const toggle = document.getElementById("theme-toggle");
  if (!toggle) return;

  const syncLabel = (theme) => {
    toggle.setAttribute("aria-pressed", String(theme === "dark"));
    toggle.setAttribute(
      "aria-label",
      theme === "dark" ? say("Switch to light mode", "Skift til lyst tema") : say("Switch to dark mode", "Skift til mørkt tema")
    );
  };

  syncLabel(root.getAttribute("data-theme"));
  document.addEventListener("langchange", () => syncLabel(root.getAttribute("data-theme")));

  toggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {}
    syncLabel(next);
  });
}

// ---------------------------------------------------------------
// Collapsible nav rail
//
// The collapsed state is applied by the inline script in <head> so the
// layout does not jump on load. This only wires the button.
// ---------------------------------------------------------------

function initNavToggle() {
  const toggle = document.getElementById("nav-toggle");
  if (!toggle) return;
  const root = document.documentElement;

  const sync = () => {
    const collapsed = root.classList.contains("nav-collapsed");
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.setAttribute(
      "aria-label",
      collapsed ? say("Expand navigation", "Fold menuen ud") : say("Collapse navigation", "Fold menuen sammen")
    );
  };

  sync();
  document.addEventListener("langchange", sync);

  toggle.addEventListener("click", () => {
    const collapsed = root.classList.toggle("nav-collapsed");
    try {
      localStorage.setItem("nav", collapsed ? "collapsed" : "open");
    } catch (e) {}
    sync();
  });
}

// ---------------------------------------------------------------
// Print / save as PDF
// ---------------------------------------------------------------

function initPrint() {
  const button = document.getElementById("print-cv");
  if (!button) return;
  button.addEventListener("click", () => window.print());
}

// ---------------------------------------------------------------
// Language toggle. The language itself is set in <head>. Pages that
// draw their own text listen for "langchange".
// ---------------------------------------------------------------

function initLanguage() {
  const toggle = document.getElementById("lang-toggle"), title = document.querySelector("title"), english = title.textContent;
  const sync = () => {
    title.textContent = isDanish() && title.dataset.da ? title.dataset.da : english;
    const print = document.getElementById("print-cv");
    if (print) print.setAttribute("aria-label", say("Print or save this page as PDF", "Print eller gem siden som PDF"));
  };
  sync();
  if (!toggle) return;
  toggle.addEventListener("click", () => {
    const next = isDanish() ? "en" : "da", root = document.documentElement;
    root.dataset.lang = next;
    root.lang = next;
    try {
      localStorage.setItem("lang", next);
    } catch (e) {}
    sync();
    document.dispatchEvent(new Event("langchange"));
  });
}

// ---------------------------------------------------------------
// Footer date
// ---------------------------------------------------------------

function initFooterDate() {
  const el = document.getElementById("last-updated");
  if (!el) return;
  el.textContent = LAST_UPDATED;
}

// ---------------------------------------------------------------

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavToggle();
  initPrint();
  initLanguage();
  initFooterDate();
});
