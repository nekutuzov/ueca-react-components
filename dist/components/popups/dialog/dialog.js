import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css           */
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { CloseIconButton } from "../../buttons/iconButton/iconButton.js";
import { asyncSafe } from "../../../foundation/utils.js";
import { isTopOverlayZ, releaseOverlayZ, acquireOverlayZ } from "../../../foundation/overlayStack.js";
import { isModalEscape, keepTabInside } from "../../../foundation/modalKeys.js";
function useDialog(params) {
  const struct = {
    props: {
      id: useDialog.name,
      open: false,
      titleView: void 0,
      contentView: void 0,
      actionView: void 0,
      fullScreen: false,
      fullWidth: false,
      maxWidth: "sm",
      hidden: false,
      backdropClose: true,
      _z: 0,
      __returnFocus: void 0,
      __focusPending: false
    },
    events: {
      onChangeOpen: () => {
        if (model.open) {
          _takeStackBand();
          _focusOnDraw();
          asyncSafe(() => model.onOpen?.(model));
        } else {
          _releaseStackBand();
          _returnFocus();
          asyncSafe(() => model.onClose?.(model));
        }
      },
      // Shown again after something it opened covered it — AlertDialog's details drawer. A
      // browser will not focus an element inside a hidden subtree, so the drawer's attempt to
      // give focus back to "Show details" lands nowhere; the next draw brings it back inside.
      onChangeHidden: () => {
        if (model.open && !model.hidden) {
          model.__focusPending = true;
        }
      }
    },
    constr: () => {
      if (model.open) {
        _takeStackBand();
        _focusOnDraw();
        asyncSafe(() => model.onOpen?.(model));
      }
    },
    // Focus moves into the panel once it is on screen. aria-modal tells a screen reader to stay
    // inside the dialog, so focus left on the trigger behind the backdrop would sit somewhere it
    // has just been told to ignore. Not while the dialog is suspended by `hidden`.
    draw: () => {
      if (!model.__focusPending || !model.open || model.hidden) {
        return;
      }
      const panel = document.getElementById(model.htmlId());
      if (panel) {
        model.__focusPending = false;
        if (!panel.contains(document.activeElement)) {
          panel.focus();
        }
      }
    },
    // A dialog unmounted while open comes back open on its cached model (a screen switched away
    // and back, a host that re-renders it), with the band unmount gave up: it takes one again, and
    // the focus with it, or it would sit under every overlay opened since. On the first mount
    // constr has already taken both.
    //
    // Escape and Tab, for as long as the dialog is on top (foundation/modalKeys.ts).
    mount: () => {
      window.addEventListener("keydown", _onKeyDown);
      if (model.open && !model._z) {
        _takeStackBand();
        _focusOnDraw();
      }
    },
    // A dialog torn down while still open would otherwise hold its band for the session, and
    // leave focus on the page it no longer covers.
    unmount: () => {
      window.removeEventListener("keydown", _onKeyDown);
      _releaseStackBand();
      if (model.open) {
        _returnFocus();
      }
    },
    View: () => {
      if (!model.open) {
        return null;
      }
      const maxWidthClass = model.maxWidth ? `ueca-dialog-max-${model.maxWidth}` : "";
      const fullScreenClass = model.fullScreen ? "ueca-dialog-fullscreen" : "";
      const fullWidthClass = model.fullWidth ? "ueca-dialog-fullwidth" : "";
      return /* @__PURE__ */ jsx(
        "div",
        {
          className: `ueca-dialog-backdrop${model.hidden ? " ueca-dialog-hidden" : ""}`,
          onClick: model.backdropClose ? _close : void 0,
          style: model._z ? { "--ueca-overlay-z": model._z } : void 0,
          children: /* @__PURE__ */ jsxs(
            "div",
            {
              id: model.htmlId(),
              className: `ueca-dialog ${maxWidthClass} ${fullScreenClass} ${fullWidthClass}`,
              role: "dialog",
              "aria-modal": "true",
              "aria-labelledby": model.titleView ? _titleId() : void 0,
              tabIndex: -1,
              onClick: (e) => e.stopPropagation(),
              children: [
                /* @__PURE__ */ jsx("div", { className: "ueca-dialog-title", children: /* @__PURE__ */ jsxs(Row, { verticalAlign: "center", horizontalAlign: "spaceBetween", spacing: "default", children: [
                  /* @__PURE__ */ jsx("div", { id: _titleId(), children: model.titleView }),
                  /* @__PURE__ */ jsx(CloseIconButton, { onClick: _close })
                ] }) }),
                /* @__PURE__ */ jsx("div", { className: "ueca-dialog-content", children: /* @__PURE__ */ jsx("div", { className: "ueca-dialog-content-text", children: model.contentView }) }),
                model.actionView && /* @__PURE__ */ jsx("div", { className: "ueca-dialog-actions", children: model.actionView })
              ]
            }
          )
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _close() {
    model.open = false;
  }
  function _onKeyDown(e) {
    if (!model.open || model.hidden || !isTopOverlayZ(model._z)) {
      return;
    }
    if (isModalEscape(e)) {
      e.preventDefault();
      _close();
      return;
    }
    const panel = document.getElementById(model.htmlId());
    if (panel) {
      keepTabInside(e, panel);
    }
  }
  function _titleId() {
    return `${model.htmlId()}-title`;
  }
  function _focusOnDraw() {
    model.__returnFocus = document.activeElement;
    model.__focusPending = true;
  }
  function _returnFocus() {
    const target = model.__returnFocus;
    model.__returnFocus = void 0;
    model.__focusPending = false;
    const active = document.activeElement;
    const panel = document.getElementById(model.htmlId());
    const focusIsOurs = !active || active === document.body || !!panel?.contains(active);
    if (focusIsOurs && target?.isConnected && target !== document.body) {
      target.focus();
    }
  }
  function _takeStackBand() {
    if (!model._z) {
      model._z = acquireOverlayZ();
    }
  }
  function _releaseStackBand() {
    if (model._z) {
      releaseOverlayZ(model._z);
      model._z = 0;
    }
  }
}
const Dialog = UECA.getFC(useDialog);
export {
  Dialog,
  useDialog
};
//# sourceMappingURL=dialog.js.map
