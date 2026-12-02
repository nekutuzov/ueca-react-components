import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css             */
import { useUIBase } from "../../base/uiBase.js";
import { asyncSafe } from "../../../foundation/utils.js";
const AUTO_HIDE_MS = 4e3;
const DEFAULT_ANCHOR_ORIGIN = { vertical: "top", horizontal: "right" };
const REVEAL_DELAY_MS = 100;
function useSnackbar(params) {
  const struct = {
    props: {
      id: useSnackbar.name,
      open: false,
      contentView: void 0,
      messageView: void 0,
      actionView: void 0,
      anchorOrigin: DEFAULT_ANCHOR_ORIGIN,
      transition: true,
      simple: false,
      closeReasons: void 0,
      disablePortal: false,
      role: "status",
      __hideTimer: void 0,
      __openRaised: false,
      _shown: false,
      __revealTimer: void 0
    },
    events: {
      onChangeOpen: () => {
        if (model.open) {
          _opened();
        } else {
          _closed();
        }
      }
    },
    // A snackbar created open never hears onChangeOpen for that first value, and one brought
    // back open from the model cache had its auto-hide cancelled when it unmounted.
    init: () => {
      if (model.open) {
        _opened();
      }
    },
    // Paired with unmount. The listeners used to be added here and never removed, so every
    // mount leaked a pair, and a snackbar removed while open still answered Escape and clicks.
    mount: () => {
      document.addEventListener("keydown", _handleKeyDown);
      document.addEventListener("mousedown", _handleClickAway);
    },
    // The region goes with the element, so a snackbar brought back open from the model cache
    // waits for its new one.
    unmount: () => {
      document.removeEventListener("keydown", _handleKeyDown);
      document.removeEventListener("mousedown", _handleClickAway);
      _cancelHide();
      _cancelReveal();
      model._shown = false;
    },
    View: () => {
      if (!model.open || !model._shown) {
        return model.disablePortal ? null : /* @__PURE__ */ jsx("div", { id: model.htmlId(), className: "ueca-snackbar", role: model.role });
      }
      const { vertical, horizontal } = model.anchorOrigin ?? DEFAULT_ANCHOR_ORIGIN;
      const positionClass = model.disablePortal ? "" : `ueca-snackbar-${vertical}-${horizontal}`;
      const transitionClass = model.transition ? "ueca-snackbar-transition" : "";
      const portalClass = model.disablePortal ? "ueca-snackbar-relative" : "";
      return /* @__PURE__ */ jsx(
        "div",
        {
          id: model.htmlId(),
          className: `ueca-snackbar ${positionClass} ${transitionClass} ${portalClass}`,
          role: model.role,
          children: model.contentView || /* @__PURE__ */ jsxs("div", { className: "ueca-snackbar-content", children: [
            /* @__PURE__ */ jsx("div", { className: "ueca-snackbar-message", children: model.messageView }),
            model.actionView && /* @__PURE__ */ jsx("div", { className: "ueca-snackbar-action", children: model.actionView })
          ] })
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _opened() {
    if (!model.__openRaised) {
      model.__openRaised = true;
      asyncSafe(() => model.onOpen?.(model));
    }
    _reveal();
    _scheduleHide();
  }
  function _closed() {
    _cancelHide();
    _cancelReveal();
    model._shown = false;
    model.__openRaised = false;
    asyncSafe(() => model.onClose?.(model));
  }
  function _scheduleHide() {
    _cancelHide();
    if (model.open && model.closeReasons?.timeout) {
      model.__hideTimer = window.setTimeout(() => {
        model.__hideTimer = void 0;
        model.open = false;
      }, AUTO_HIDE_MS);
    }
  }
  function _cancelHide() {
    window.clearTimeout(model.__hideTimer);
    model.__hideTimer = void 0;
  }
  function _reveal() {
    _cancelReveal();
    if (model.disablePortal || document.getElementById(model.htmlId())) {
      model._shown = true;
      return;
    }
    model.__revealTimer = window.setTimeout(() => {
      model.__revealTimer = void 0;
      model._shown = true;
    }, REVEAL_DELAY_MS);
  }
  function _cancelReveal() {
    window.clearTimeout(model.__revealTimer);
    model.__revealTimer = void 0;
  }
  function _handleKeyDown(e) {
    if (e.key === "Escape" && model.open && model.closeReasons?.escapeKeyDown) {
      model.open = false;
    }
  }
  function _handleClickAway(e) {
    if (!model.open || !model.closeReasons?.clickaway) {
      return;
    }
    const snackbarElement = document.getElementById(model.htmlId());
    if (snackbarElement && !snackbarElement.contains(e.target)) {
      model.open = false;
    }
  }
}
const Snackbar = UECA.getFC(useSnackbar);
export {
  Snackbar,
  useSnackbar
};
//# sourceMappingURL=snackbar.js.map
