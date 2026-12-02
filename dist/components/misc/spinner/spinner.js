import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css            */
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function useSpinner(params) {
  const struct = {
    props: {
      id: useSpinner.name,
      visible: false,
      size: 40,
      thickness: 3.6,
      value: 0,
      variant: "indeterminate",
      color: "primary.main",
      delayTime: void 0,
      _visible: false,
      __delayTimer: void 0
    },
    events: {
      onChangeVisible: () => _updateState()
    },
    // onChangeVisible never fires for the value a spinner is created with, so a spinner
    // created visible stayed hidden until `visible` changed.
    init: () => _updateState(),
    View: () => {
      if (!model._visible) {
        return null;
      }
      const sizeValue = typeof model.size === "number" ? `${model.size}px` : model.size;
      const strokeWidth = model.thickness;
      const radius = 20 - strokeWidth / 2;
      const circumference = 2 * Math.PI * radius;
      const strokeDashoffset = model.variant === "determinate" ? circumference - model.value / 100 * circumference : 0;
      return /* @__PURE__ */ jsx(
        Block,
        {
          id: model.htmlId(),
          className: "ueca-spinner",
          sx: {
            position: "absolute",
            // Above the toast layer by default: the busy overlay must cover everything,
            // including a dialog that triggered the work.
            zIndex: model.zIndex || "calc(var(--ueca-z-toast) + 10)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            top: 0,
            right: 0,
            width: "100%",
            height: "100%",
            // The shared modal scrim rather than a hardcoded black — it was the last
            // literal colour in a codebase whose rule is that colour comes from tokens.
            backgroundColor: "var(--ueca-scrim)"
          },
          children: /* @__PURE__ */ jsx(
            "svg",
            {
              width: sizeValue,
              height: sizeValue,
              viewBox: "0 0 44 44",
              className: `ueca-spinner-svg ueca-${model.variant}`,
              children: /* @__PURE__ */ jsx(
                "circle",
                {
                  cx: "22",
                  cy: "22",
                  r: radius,
                  fill: "none",
                  stroke: resolvePaletteColor(model.color),
                  strokeWidth,
                  strokeDasharray: circumference,
                  strokeDashoffset: model.variant === "indeterminate" ? void 0 : strokeDashoffset,
                  strokeLinecap: "round",
                  className: `ueca-spinner-track ueca-${model.variant}`
                }
              )
            }
          )
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _updateState() {
    if (model.__delayTimer || model._visible === model.visible) {
      return;
    }
    setTimeout(() => {
      if (model.delayTime) {
        model.__delayTimer = setTimeout(() => {
          model._visible = model.visible;
          model.__delayTimer = void 0;
        }, model.delayTime);
      } else {
        model._visible = model.visible;
      }
    });
  }
}
const Spinner = UECA.getFC(useSpinner);
export {
  Spinner,
  useSpinner
};
//# sourceMappingURL=spinner.js.map
