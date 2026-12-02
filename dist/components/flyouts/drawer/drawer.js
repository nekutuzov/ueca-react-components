import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css           */
import { useUIBase } from "../../base/uiBase.js";
import { Col } from "../../layout/col.js";
import { Row } from "../../layout/row.js";
import { Block } from "../../layout/block.js";
import { CloseIconButton } from "../../buttons/iconButton/iconButton.js";
import { asyncSafe } from "../../../foundation/utils.js";
import { isTopOverlayZ, releaseOverlayZ, acquireOverlayZ } from "../../../foundation/overlayStack.js";
import { isModalEscape, keepTabInside } from "../../../foundation/modalKeys.js";
function useDrawer(params) {
  const struct = {
    props: {
      id: useDrawer.name,
      open: false,
      titleView: void 0,
      contentView: void 0,
      actionView: void 0,
      anchor: "left",
      variant: "temporary",
      width: void 0,
      _z: 0,
      __returnFocus: void 0,
      __focusPending: false
    },
    events: {
      onChangeOpen: (v) => {
        if (v) {
          _takeStackBand();
          _focusOnDraw();
          asyncSafe(() => model.onOpen?.(model));
        } else {
          _releaseStackBand();
          _returnFocus();
          asyncSafe(() => model.onClose?.(model));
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
    // A modal drawer takes focus once its panel is on screen, as Dialog does: aria-modal tells a
    // screen reader to stay inside it, so focus must not be left on the page behind the backdrop.
    draw: () => {
      if (!model.__focusPending || !model.open || !_isModal()) {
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
    // A drawer unmounted while open comes back open on its cached model (a screen switched away
    // and back, a host that re-renders it), with the band unmount gave up: it takes one again, and
    // the focus with it, or it would sit under every overlay opened since. On the first mount
    // constr has already taken both.
    //
    // Escape and Tab, for as long as a modal drawer is on top (foundation/modalKeys.ts).
    mount: () => {
      window.addEventListener("keydown", _onKeyDown);
      if (model.open && !model._z) {
        _takeStackBand();
        _focusOnDraw();
      }
    },
    // A drawer torn down while still open would otherwise hold its band for the session, and
    // leave focus on the page it no longer covers.
    unmount: () => {
      window.removeEventListener("keydown", _onKeyDown);
      _releaseStackBand();
      if (model.open) {
        _returnFocus();
      }
    },
    View: () => {
      const showBackdrop = model.variant === "temporary";
      const isVertical = model.anchor === "top" || model.anchor === "bottom";
      const anchorClass = `ueca-drawer-anchor-${model.anchor}`;
      const openClass = model.open ? "ueca-drawer-open" : "ueca-drawer-closed";
      return /* @__PURE__ */ jsxs(UECA.IF, { condition: model.open || model.variant === "permanent", children: [
        showBackdrop && model.open && /* @__PURE__ */ jsx(
          "div",
          {
            className: "ueca-drawer-backdrop",
            onClick: _close,
            style: model._z ? { "--ueca-overlay-z": model._z } : void 0
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            id: model.htmlId(),
            className: `ueca-drawer ${anchorClass} ${openClass}`,
            role: _isModal() ? "dialog" : void 0,
            "aria-modal": _isModal() ? "true" : void 0,
            "aria-labelledby": _isModal() && model.titleView ? _titleId() : void 0,
            tabIndex: _isModal() ? -1 : void 0,
            style: {
              ...model.width && !isVertical ? { width: _cssLength(model.width) } : {},
              ...isVertical ? { height: _cssLength(model.width || 600), maxHeight: "60vh" } : {},
              // The panel sits one step above its own backdrop, inside the band.
              ...model._z ? { "--ueca-overlay-z": model._z + 1 } : {}
            },
            children: /* @__PURE__ */ jsxs(Col, { fill: true, overflow: "hidden", spacing: "none", children: [
              /* @__PURE__ */ jsxs(Row, { verticalAlign: "center", horizontalAlign: "spaceBetween", className: "ueca-drawer-title", spacing: "default", children: [
                /* @__PURE__ */ jsx("div", { id: _titleId(), children: model.titleView }),
                /* @__PURE__ */ jsx(Block, { render: model.variant !== "permanent", children: /* @__PURE__ */ jsx(CloseIconButton, { onClick: _close }) })
              ] }),
              /* @__PURE__ */ jsx(Col, { fill: true, overflow: "auto", spacing: "default", children: /* @__PURE__ */ jsx("div", { className: "ueca-drawer-content", children: model.contentView }) }),
              model.actionView && /* @__PURE__ */ jsx("div", { className: "ueca-drawer-actions", children: model.actionView })
            ] })
          }
        )
      ] });
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _close() {
    model.open = false;
  }
  function _isModal() {
    return model.variant === "temporary";
  }
  function _onKeyDown(e) {
    if (!model.open || !_isModal() || !isTopOverlayZ(model._z)) {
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
    if (!_isModal()) {
      return;
    }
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
  function _cssLength(value) {
    if (typeof value === "number") {
      return `${value}px`;
    }
    return value;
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
const Drawer = UECA.getFC(useDrawer);
export {
  Drawer,
  useDrawer
};
//# sourceMappingURL=drawer.js.map
