import { runAsync } from "./utils.js";
const SECTION_INSET = 12;
function _scrollerFor(element) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY;
    const scrollable = overflowY === "auto" || overflowY === "scroll";
    if (scrollable && node.scrollHeight > node.clientHeight) {
      return node;
    }
  }
  return void 0;
}
function _scroll(rootId, section, onlyIfAdrift) {
  const root = document.getElementById(rootId);
  if (!root) {
    return;
  }
  if (!section) {
    if (!onlyIfAdrift) {
      _scrollerFor(root)?.scrollTo({ top: 0 });
    }
    return;
  }
  const target = document.getElementById(section);
  const scroller = target ? _scrollerFor(target) : void 0;
  if (!target || !scroller) {
    return;
  }
  const delta = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - SECTION_INSET;
  if (onlyIfAdrift && Math.abs(delta) <= 1) {
    return;
  }
  scroller.scrollTo({ top: scroller.scrollTop + delta });
}
function showSection(rootId, section) {
  _scroll(rootId, section, false);
  runAsync(() => _scroll(rootId, section, true));
}
export {
  SECTION_INSET,
  showSection
};
//# sourceMappingURL=sectionScroll.js.map
