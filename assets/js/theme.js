(function () {
  "use strict";

  var STORAGE_KEY = "academic-theme";
  var root = document.documentElement;
  var mediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function getStoredTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "dark" || saved === "light" ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function getPreferredTheme() {
    var stored = getStoredTheme();
    if (stored) return stored;
    return mediaQuery && mediaQuery.matches ? "dark" : "light";
  }

  function updateToggleButtons(theme) {
    var buttons = document.querySelectorAll("[data-theme-toggle]");
    var isDark = theme === "dark";
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
    });
  }

  function applyTheme(theme, notify) {
    root.setAttribute("data-theme", theme);
    updateToggleButtons(theme);
    if (notify) {
      window.dispatchEvent(new CustomEvent("themechange", { detail: { theme: theme } }));
    }
  }

  function toggleTheme() {
    var current = root.getAttribute("data-theme") || getPreferredTheme();
    var next = current === "dark" ? "light" : "dark";
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      /* localStorage may be restricted in private contexts */
    }
    applyTheme(next, true);
  }

  applyTheme(getPreferredTheme(), false);

  document.addEventListener("DOMContentLoaded", function () {
    updateToggleButtons(root.getAttribute("data-theme") || getPreferredTheme());
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggleTheme);
    });
  });

  if (mediaQuery && mediaQuery.addEventListener) {
    mediaQuery.addEventListener("change", function (event) {
      if (!getStoredTheme()) {
        applyTheme(event.matches ? "dark" : "light", true);
      }
    });
  }
})();
