import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css            */
import { useUIBase } from "../../base/uiBase.js";
import { positionOverlay } from "../../../foundation/overlayPosition.js";
import { asyncSafe } from "../../../foundation/utils.js";
function usePopover(params) {
  const struct = {
    props: {
      id: usePopover.name,
      open: false,
      anchor: void 0,
      contentView: void 0,
      placement: "bottom",
      align: "center",
      closeOnOutsideClick: true,
      closeOnEscape: true,
      closeOnScroll: true,
      className: void 0,
      _pos: void 0,
      _measured: false,
      __ref: { current: null }
    },
    methods: {
      close: () => {
        if (!model.open) {
          return;
        }
        model.open = false;
        if (model.onClose) {
          asyncSafe(() => model.onClose(model));
        }
      },
      _measureAndPlace: () => {
        const el = model.__ref.current;
        if (!model.open || !el || !model.anchor) {
          return;
        }
        const rect = el.getBoundingClientRect();
        const pos = positionOverlay({
          anchor: model.anchor,
          overlay: { width: rect.width, height: rect.height },
          viewport: { width: window.innerWidth, height: window.innerHeight },
          placement: model.placement,
          align: model.align,
          gap: 6
        });
        if (!model._measured || model._pos?.top !== pos.top || model._pos?.left !== pos.left) {
          model._pos = pos;
          model._measured = true;
        }
      }
    },
    events: {
      // Re-measure from scratch each time it opens: the anchor will have moved.
      onChangeOpen: () => {
        model._measured = false;
        model._pos = void 0;
      }
    },
    draw: () => {
      model._measureAndPlace();
    },
    mount: () => {
      window.addEventListener("mousedown", _onOutsideMouseDown, true);
      window.addEventListener("keydown", _onKeyDown, true);
      window.addEventListener("scroll", _onAnyScroll, true);
      window.addEventListener("resize", _onWindowResize);
    },
    unmount: () => {
      window.removeEventListener("mousedown", _onOutsideMouseDown, true);
      window.removeEventListener("keydown", _onKeyDown, true);
      window.removeEventListener("scroll", _onAnyScroll, true);
      window.removeEventListener("resize", _onWindowResize);
    },
    View: () => {
      if (!model.open) {
        return null;
      }
      return /* @__PURE__ */ jsx(
        "div",
        {
          id: model.htmlId(),
          ref: model.__ref,
          className: "ueca-popover" + (model.className ? " " + model.className : ""),
          role: "dialog",
          style: {
            top: model._pos?.top ?? 0,
            left: model._pos?.left ?? 0,
            visibility: model._measured ? "visible" : "hidden"
          },
          children: model.contentView
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _onOutsideMouseDown(e) {
    if (!model.open || !model.closeOnOutsideClick) {
      return;
    }
    if (model.__ref.current?.contains(e.target)) {
      return;
    }
    const trigger = model.onGetTrigger?.();
    if (trigger && e.target instanceof Node && trigger.contains(e.target)) {
      return;
    }
    model.close();
  }
  function _onKeyDown(e) {
    if (model.open && model.closeOnEscape && e.key === "Escape") {
      e.preventDefault();
      model.close();
    }
  }
  function _onAnyScroll(e) {
    if (!model.open || !model.closeOnScroll) {
      return;
    }
    if (e.target instanceof Node && model.__ref.current?.contains(e.target)) {
      return;
    }
    model.close();
  }
  function _onWindowResize() {
    if (model.open && model.closeOnScroll) {
      model.close();
    }
  }
}
const Popover = UECA.getFC(usePopover);
export {
  Popover,
  usePopover
};
//# sourceMappingURL=popover.js.map
