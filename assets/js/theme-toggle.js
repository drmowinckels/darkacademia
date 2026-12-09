// Inlined in <head> so the stored theme is applied before first paint.
(function () {
  function stored() {
    try {
      return localStorage.getItem("theme");
    } catch (e) {
      return null;
    }
  }

  function apply(theme) {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-theme", theme);
  }

  function preferred() {
    return (
      stored() ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light")
    );
  }

  apply(preferred());

  /*
   * Palette preview (opt-in via params.palettePreview). A chosen palette is applied
   * before first paint, so browsing the site in it does not flash the site default.
   */
  var root = document.documentElement;
  if (root.getAttribute("data-palette-preview") === "true") {
    try {
      var saved = localStorage.getItem("palette");
      if (saved) root.setAttribute("data-palette", saved);
    } catch (e) {
      /* private mode: the site default stands */
    }

    document.addEventListener("click", function (event) {
      var button = event.target.closest("[data-palette-apply]");
      if (!button) return;
      var next = button.getAttribute("data-palette-apply");
      try {
        next
          ? localStorage.setItem("palette", next)
          : localStorage.removeItem("palette");
      } catch (e) {
        /* the change still applies for this page view */
      }
      root.setAttribute(
        "data-palette",
        next || root.getAttribute("data-palette-default"),
      );
    });
  }

  window.toggleTheme = function () {
    var next = document.documentElement.classList.contains("dark")
      ? "light"
      : "dark";
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      /* private mode: the toggle still works for this page view */
    }
    apply(next);
    window.dispatchEvent(
      new CustomEvent("themechange", { detail: { theme: next } }),
    );
  };

  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", function (e) {
      if (!stored()) apply(e.matches ? "dark" : "light");
    });
})();
