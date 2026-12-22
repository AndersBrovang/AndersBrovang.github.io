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
      theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
  };

  syncLabel(root.getAttribute("data-theme"));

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
      collapsed ? "Expand navigation" : "Collapse navigation"
    );
  };

  sync();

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
// Scroll-triggered reveals (timeline, projects, skill rows)
// ---------------------------------------------------------------

function initReveals() {
  const items = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.2 }
  );
  items.forEach((item) => observer.observe(item));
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

// Runs after the page's own scripts have rendered, so that everything
// they added is there to be observed.
document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  initNavToggle();
  initPrint();
  initReveals();
  initFooterDate();
});
