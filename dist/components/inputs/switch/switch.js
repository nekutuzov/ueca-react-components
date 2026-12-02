import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css           */
import { useEditBase } from "../../base/editBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useSwitch(params) {
  const struct = {
    props: {
      id: useSwitch.name,
      checked: false,
      labelView: void 0,
      ariaLabel: void 0,
      disabled: false,
      readOnly: false,
      color: "primary.main",
      size: "medium",
      helperTextView: void 0
    },
    View: () => {
      const colorClass = resolvePaletteColor(model.color);
      const className = `ueca-switch ueca-switch-${model.size}${model.disabled ? " ueca-switch-disabled" : ""}${model.readOnly ? " ueca-switch-readonly" : ""}`;
      return /* @__PURE__ */ jsxs("div", { id: model.htmlId(), children: [
        /* @__PURE__ */ jsxs(
          "label",
          {
            className,
            style: {
              "--ueca-switch-color": colorClass
            },
            children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  type: "checkbox",
                  role: "switch",
                  className: "ueca-switch-input",
                  checked: !!model.checked,
                  disabled: model.disabled,
                  "aria-readonly": model.readOnly || void 0,
                  "aria-label": model.labelView ? void 0 : model.ariaLabel,
                  onChange: _handleChange
                }
              ),
              /* @__PURE__ */ jsx("span", { className: "ueca-switch-track", children: /* @__PURE__ */ jsx("span", { className: "ueca-switch-thumb" }) }),
              model.labelView && /* @__PURE__ */ jsx("span", { className: "ueca-switch-label", children: model.labelView })
            ]
          }
        ),
        model.helperTextView && /* @__PURE__ */ jsx("div", { className: "ueca-switch-helper-text", children: model.helperTextView })
      ] });
    }
  };
  const model = useEditBase(struct, params);
  return model;
  function _handleChange(e) {
    if (model.readOnly) {
      return;
    }
    model.checked = e.target.checked;
    if (model.onChange) {
      asyncSafe(() => model.onChange(model.checked, model));
    }
  }
}
const Switch = UECA.getFC(useSwitch);
export {
  Switch,
  useSwitch
};
//# sourceMappingURL=switch.js.map
