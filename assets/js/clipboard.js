// One handler for every copy button: code blocks (data-copy-target="<selector>")
// and BibTeX entries (data-copy-text="…" or a target element).
(function () {
  function textFor(button) {
    if (button.hasAttribute("data-copy-text"))
      return button.getAttribute("data-copy-text");
    var target = document.querySelector(
      button.getAttribute("data-copy-target"),
    );
    return target ? target.innerText : "";
  }

  function flash(button, key) {
    var original =
      button.getAttribute("data-label-original") || button.textContent;
    button.setAttribute("data-label-original", original);
    button.textContent = button.getAttribute(key) || original;
    window.setTimeout(function () {
      button.textContent = original;
    }, 1600);
  }

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-copy-target], [data-copy-text]");
    if (!button) return;
    var text = textFor(button);
    if (!text || !navigator.clipboard) {
      flash(button, "data-label-failed");
      return;
    }
    navigator.clipboard.writeText(text).then(
      function () {
        flash(button, "data-label-copied");
      },
      function () {
        flash(button, "data-label-failed");
      },
    );
  });
})();
