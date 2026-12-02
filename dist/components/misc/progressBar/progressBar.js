import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useUIBase } from "../../base/uiBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function useProgressBar(params) {
  const struct = {
    props: {
      id: useProgressBar.name,
      value: void 0,
      percentage: false,
      color: "primary.main"
    },
    View: () => {
      const indeterminate = model.value == null;
      const clamped = indeterminate ? 0 : Math.min(100, Math.max(0, model.value));
      const colorClass = resolvePaletteColor(model.color);
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className: "ueca-progressbar",
          style: { "--ueca-progressbar-color": colorClass },
          children: [
            /* @__PURE__ */ jsx(
              "div",
              {
                className: `ueca-progressbar-track${indeterminate ? " ueca-indeterminate" : ""}`,
                role: "progressbar",
                "aria-valuemin": 0,
                "aria-valuemax": 100,
                "aria-valuenow": indeterminate ? void 0 : Math.round(clamped),
                children: /* @__PURE__ */ jsx(
                  "div",
                  {
                    className: "ueca-progressbar-fill",
                    style: indeterminate ? void 0 : { width: `${clamped}%` }
                  }
                )
              }
            ),
            model.percentage && !indeterminate && /* @__PURE__ */ jsxs("span", { className: "ueca-progressbar-label", children: [
              Math.round(clamped),
              "%"
            ] })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const ProgressBar = UECA.getFC(useProgressBar);
export {
  ProgressBar,
  useProgressBar
};
//# sourceMappingURL=progressBar.js.map
