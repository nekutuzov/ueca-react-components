import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                      */
import { useUIBase } from "../../components/base/uiBase.js";
import { positionOverlay } from "../../foundation/overlayPosition.js";
const DEFAULT_DELAY_MS = 250;
const ARROW_INSET = 12;
function useAppTooltipManager(params) {
  const struct = {
    props: {
      id: useAppTooltipManager.name,
      _open: false,
      _contentView: void 0,
      _anchor: void 0,
      _placement: "top",
      _token: void 0,
      _pos: void 0,
      _arrowOffset: 0,
      _measured: false,
      __ref: { current: null },
      __timers: { open: void 0 }
    },
    methods: {
      show: (p) => {
        clearTimeout(model.__timers.open);
        const delay = p.delay ?? DEFAULT_DELAY_MS;
        const open = () => {
          model._token = p.token;
          model._anchor = p.anchor;
          model._contentView = p.contentView;
          model._placement = p.placement ?? "top";
          model._measured = false;
          model._pos = void 0;
          model._open = true;
        };
        if (delay > 0) {
          model.__timers.open = setTimeout(open, delay);
        } else {
          open();
        }
      },
      hide: (token) => {
        if (token && model._token && token !== model._token) {
          return;
        }
        clearTimeout(model.__timers.open);
        model._open = false;
        model._token = void 0;
        model._measured = false;
        model._pos = void 0;
      },
      _measureAndPlace: () => {
        const el = model.__ref.current;
        if (!model._open || !el || !model._anchor) {
          return;
        }
        const rect = el.getBoundingClientRect();
        const pos = positionOverlay({
          anchor: model._anchor,
          overlay: { width: rect.width, height: rect.height },
          viewport: { width: window.innerWidth, height: window.innerHeight },
          placement: model._placement
        });
        const arrow = _arrowOffsetFor(pos, rect);
        if (!model._measured || model._pos?.top !== pos.top || model._pos?.left !== pos.left || model._arrowOffset !== arrow) {
          model._pos = pos;
          model._arrowOffset = arrow;
          model._measured = true;
        }
      }
    },
    messages: {
      "App.Tooltip.Show": async (p) => model.show(p),
      "App.Tooltip.Hide": async (p) => model.hide(p?.token),
      // Any navigation drops the tooltip: its anchor is about to stop existing. This is a
      // navigation GUARD, so it must return true - the tooltip never blocks a route change.
      "App.Router.BeforeRouteChange": async () => {
        model.hide();
        return true;
      }
    },
    draw: () => {
      model._measureAndPlace();
    },
    mount: () => {
      window.addEventListener("scroll", _hideNow, true);
      window.addEventListener("resize", _hideNow);
      window.addEventListener("keydown", _hideOnEscape);
      window.addEventListener("blur", _hideNow);
      document.addEventListener("visibilitychange", _hideOnHidden);
    },
    unmount: () => {
      clearTimeout(model.__timers.open);
      window.removeEventListener("scroll", _hideNow, true);
      window.removeEventListener("resize", _hideNow);
      window.removeEventListener("keydown", _hideOnEscape);
      window.removeEventListener("blur", _hideNow);
      document.removeEventListener("visibilitychange", _hideOnHidden);
    },
    View: () => {
      if (!model._open) {
        return null;
      }
      const placement = model._pos?.placement ?? model._placement;
      const horizontal = placement === "top" || placement === "bottom";
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          ref: model.__ref,
          className: `ueca-tooltip ueca-tooltip-${placement}`,
          role: "tooltip",
          style: {
            top: model._pos?.top ?? 0,
            left: model._pos?.left ?? 0,
            // Hidden until measured, so it never flashes at the wrong place first.
            visibility: model._measured ? "visible" : "hidden",
            [horizontal ? "--ueca-tooltip-arrow-left" : "--ueca-tooltip-arrow-top"]: `${model._arrowOffset}px`
          },
          children: [
            /* @__PURE__ */ jsx("span", { className: "ueca-tooltip-body", children: model._contentView }),
            /* @__PURE__ */ jsx("span", { className: "ueca-tooltip-arrow", "aria-hidden": "true" })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _arrowOffsetFor(pos, rect) {
    const anchor = model._anchor;
    if (pos.placement === "top" || pos.placement === "bottom") {
      const centre2 = anchor.left + anchor.width / 2 - pos.left;
      return Math.round(_clamp(centre2, ARROW_INSET, Math.max(ARROW_INSET, rect.width - ARROW_INSET)));
    }
    const centre = anchor.top + anchor.height / 2 - pos.top;
    return Math.round(_clamp(centre, ARROW_INSET, Math.max(ARROW_INSET, rect.height - ARROW_INSET)));
  }
  function _clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }
  function _hideNow() {
    model.hide();
  }
  function _hideOnHidden() {
    if (document.hidden) {
      model.hide();
    }
  }
  function _hideOnEscape(e) {
    if (e.key === "Escape") {
      model.hide();
    }
  }
}
const AppTooltipManager = UECA.getFC(useAppTooltipManager);
export {
  AppTooltipManager,
  useAppTooltipManager
};
//# sourceMappingURL=appTooltipManager.js.map
