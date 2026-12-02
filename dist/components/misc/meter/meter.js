import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css          */
import { useUIBase } from "../../base/uiBase.js";
function useMeter(params) {
  const struct = {
    props: {
      id: useMeter.name,
      value: 0,
      intent: "info",
      ariaLabel: void 0
    },
    View: () => {
      const value = Math.min(Math.max(model.value ?? 0, 0), 100);
      return /* @__PURE__ */ jsx(
        "div",
        {
          id: model.htmlId(),
          className: `ueca-meter ueca-meter-${model.intent}`,
          role: "meter",
          "aria-valuemin": 0,
          "aria-valuemax": 100,
          "aria-valuenow": Math.round(value),
          "aria-label": model.ariaLabel,
          children: /* @__PURE__ */ jsx("div", { className: "ueca-meter-fill", style: { width: `${value}%` } })
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const Meter = UECA.getFC(useMeter);
export {
  Meter,
  useMeter
};
//# sourceMappingURL=meter.js.map
