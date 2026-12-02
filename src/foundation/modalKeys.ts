// The two keys a modal overlay (a Dialog, a temporary Drawer) answers while it is the one on top:
// Escape dismisses it, as its × does, and Tab keeps focus inside it. aria-modal tells assistive
// technology to stay inside the panel, so focus must not wander out behind the backdrop either.
//
// Both listen on window in the BUBBLE phase. A Popover inside the panel takes Escape first, in the
// capture phase, and marks it handled (preventDefault), so the first Escape closes the open list and
// only the second the overlay. A field that clears itself on Escape (SearchField, a table's filter
// box) stops the key from propagating at all.

const TABBABLE = [
    "a[href]", "area[href]", "button:not([disabled])", "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])", "textarea:not([disabled])", "iframe", "[contenteditable='true']",
    "[tabindex]"
].join(", ");

// In document order. Only what is actually in the tab sequence: a tabindex of -1 (the panel itself,
// a roving item) is not, and neither is anything under a hidden or inert ancestor.
function tabbableIn(panel: HTMLElement): HTMLElement[] {
    return Array.from(panel.querySelectorAll<HTMLElement>(TABBABLE))
        .filter((element) => element.tabIndex >= 0 && !element.closest("[hidden], [inert]"));
}

// An Escape nothing inside the overlay has already taken, and not one that ends an IME composition.
function isModalEscape(e: KeyboardEvent): boolean {
    return e.key === "Escape" && !e.defaultPrevented && !e.isComposing;
}

// Wraps Tab from the last tabbable element to the first and Shift+Tab the other way, and brings focus
// that has got outside the panel back in. Between those edges the browser moves focus itself.
function keepTabInside(e: KeyboardEvent, panel: HTMLElement): void {
    if (e.key !== "Tab" || e.defaultPrevented) {
        return;
    }
    const tabbable = tabbableIn(panel);
    const active = document.activeElement as HTMLElement;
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

export { isModalEscape, keepTabInside, tabbableIn };
