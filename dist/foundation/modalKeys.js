const TABBABLE = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "iframe",
  "[contenteditable='true']",
  "[tabindex]"
].join(", ");
function tabbableIn(panel) {
  return Array.from(panel.querySelectorAll(TABBABLE)).filter((element) => element.tabIndex >= 0 && !element.closest("[hidden], [inert]"));
}
function isModalEscape(e) {
  return e.key === "Escape" && !e.defaultPrevented && !e.isComposing;
}
function keepTabInside(e, panel) {
  if (e.key !== "Tab" || e.defaultPrevented) {
    return;
  }
  const tabbable = tabbableIn(panel);
  const active = document.activeElement;
  if (!tabbable.length) {
    e.preventDefault();
    panel.focus();
    return;
  }
  const first = tabbable[0];
  const last = tabbable[tabbable.length - 1];
  if (!panel.contains(active)) {
    e.preventDefault();
    (e.shiftKey ? last : first).focus();
    return;
  }
  if (e.shiftKey && (active === first || active === panel)) {
    e.preventDefault();
    last.focus();
    return;
  }
  if (!e.shiftKey && active === last) {
    e.preventDefault();
    first.focus();
  }
}
export {
  isModalEscape,
  keepTabInside,
  tabbableIn
};
//# sourceMappingURL=modalKeys.js.map
