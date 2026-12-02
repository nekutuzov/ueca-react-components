import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css             */
import { useEditBase } from "../../base/editBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useCheckbox(params) {
  const struct = {
    props: {
      id: useCheckbox.name,
      checked: false,
      labelView: void 0,
      ariaLabel: void 0,
      disabled: false,
      readOnly: false,
      indeterminate: false,
      required: false,
      color: "primary.main",
      size: "medium",
      helperTextView: void 0,
      __inputRef: { current: null }
    },
    events: {
      onInternalValidate: async () => {
        if (model.required && !model.checked) {
          const fieldName = fieldLabelText(model.labelView) ?? "This field";
          return `${fieldName} must be checked`;
        }
      },
      // On `checked`, the box's state, by click or by binding. The other inputs reset on
      // onChangeValue, and a Checkbox has no `value`: wired to that, the reset never ran and
      // "must be checked" stayed on a box the user had just checked.
      onChangeChecked: () => model.resetValidationErrors()
    },
    // The mixed state is a DOM property with no attribute, so it is set here, after each draw.
    // Only the glyph used to change: a screen reader announced a mixed box as plain "not checked".
    draw: () => {
      const input = model.__inputRef.current;
      if (input) {
        input.indeterminate = _showsMixed();
      }
    },
    View: () => {
      const colorClass = resolvePaletteColor(model.color);
      const hasValidationError = !model.isValid();
      const className = `ueca-checkbox ueca-checkbox-${model.size}${hasValidationError ? " ueca-checkbox-error" : ""}${model.disabled ? " ueca-checkbox-disabled" : ""}${model.readOnly ? " ueca-checkbox-readonly" : ""}${model.indeterminate ? " ueca-checkbox-indeterminate" : ""}`.trim();
      return /* @__PURE__ */ jsxs("div", { id: model.htmlId(), children: [
        /* @__PURE__ */ jsxs(
          "label",
          {
            className,
            style: {
              "--ueca-checkbox-color": colorClass
            },
            children: [
              /* @__PURE__ */ jsx(
                "input",
                {
                  ref: model.__inputRef,
                  type: "checkbox",
                  className: "ueca-checkbox-input",
                  checked: !!model.checked,
                  disabled: model.disabled,
                  "aria-readonly": model.readOnly || void 0,
                  "aria-label": model.labelView ? void 0 : model.ariaLabel,
                  onChange: _handleChange
                }
              ),
              /* @__PURE__ */ jsxs("span", { className: "ueca-checkbox-custom", children: [
                model.checked && /* @__PURE__ */ jsx("svg", { className: "ueca-checkbox-icon ueca-checkbox-icon-check", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" }) }),
                _showsMixed() && /* @__PURE__ */ jsx("svg", { className: "ueca-checkbox-icon ueca-checkbox-icon-indeterminate", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx("path", { d: "M19 13H5v-2h14v2z" }) })
              ] }),
              model.labelView && /* @__PURE__ */ jsx("span", { className: "ueca-checkbox-label", children: model.labelView })
            ]
          }
        ),
        (hasValidationError || model.helperTextView) && /* @__PURE__ */ jsx("div", { className: `ueca-checkbox-helper-text${hasValidationError ? " ueca-checkbox-helper-text-error" : ""}`, children: hasValidationError ? model.getValidationError() : model.helperTextView })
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
  function _showsMixed() {
    return !!model.indeterminate && !model.checked;
  }
}
const Checkbox = UECA.getFC(useCheckbox);
export {
  Checkbox,
  useCheckbox
};
//# sourceMappingURL=checkbox.js.map
