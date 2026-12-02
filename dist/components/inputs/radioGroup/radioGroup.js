import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css               */
import { useEditBase, isEmptyValue } from "../../base/editBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useRadioGroup(params) {
  const struct = {
    props: {
      id: useRadioGroup.name,
      value: void 0,
      labelView: void 0,
      ariaLabel: void 0,
      options: [],
      disabled: false,
      helperTextView: void 0,
      orientation: "column",
      size: "medium",
      required: false,
      fullWidth: false,
      color: "primary.main"
    },
    events: {
      onInternalValidate: async () => {
        if (model.required && isEmptyValue(model.value)) {
          return `${fieldLabelText(model.labelView) ?? "This field"} cannot be empty`;
        }
      },
      onChangeValue: () => model.resetValidationErrors()
    },
    View: () => {
      const colorClass = resolvePaletteColor(model.color);
      const sizeClass = model.size ? `ueca-radio-group-${model.size}` : "";
      const invalid = !model.isValid();
      const helperShown = invalid || !!model.helperTextView;
      const className = `ueca-radio-group ${sizeClass}${invalid ? " ueca-radio-group-error" : ""}${model.disabled ? " ueca-radio-group-disabled" : ""}${model.fullWidth ? " ueca-radio-group-fullwidth" : ""}`.trim();
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className,
          style: {
            "--ueca-radio-color": colorClass
          },
          children: [
            model.labelView && /* @__PURE__ */ jsxs("div", { id: _labelId(), className: "ueca-radio-group-label ueca-label", children: [
              model.labelView,
              model.required && /* @__PURE__ */ jsx("span", { className: "ueca-radio-group-required", "aria-hidden": "true", children: " *" })
            ] }),
            /* @__PURE__ */ jsx(
              "div",
              {
                className: `ueca-radio-group-options ueca-radio-group-options-${model.orientation}`,
                role: "radiogroup",
                "aria-labelledby": model.labelView ? _labelId() : void 0,
                "aria-label": model.labelView ? void 0 : model.ariaLabel,
                "aria-required": model.required || void 0,
                "aria-invalid": invalid || void 0,
                "aria-describedby": helperShown ? _helperId() : void 0,
                children: model.options.map((option, index) => {
                  const isChecked = String(model.value) === String(option.value);
                  const isDisabled = model.disabled || option.disabled;
                  const radioId = `${model.htmlId()}-option-${index}`;
                  return /* @__PURE__ */ jsxs(
                    "label",
                    {
                      className: `ueca-radio-item${isDisabled ? " ueca-radio-item-disabled" : ""}`,
                      children: [
                        /* @__PURE__ */ jsx(
                          "input",
                          {
                            type: "radio",
                            className: "ueca-radio-input",
                            id: radioId,
                            name: model.htmlId(),
                            value: String(option.value),
                            checked: isChecked,
                            disabled: isDisabled,
                            onChange: () => _handleChange(option.value),
                            onFocus: _handleFocus,
                            onBlur: _handleBlur
                          }
                        ),
                        /* @__PURE__ */ jsx("span", { className: "ueca-radio-custom" }),
                        /* @__PURE__ */ jsx("span", { className: "ueca-radio-label", children: option.label })
                      ]
                    },
                    option.value?.toString()
                  );
                })
              }
            ),
            helperShown && /* @__PURE__ */ jsx("div", { id: _helperId(), className: `ueca-radio-group-helper-text${invalid ? " ueca-radio-group-helper-text-error" : ""}`, children: invalid ? model.getValidationError() : model.helperTextView })
          ]
        }
      );
    }
  };
  const model = useEditBase(struct, params);
  return model;
  function _labelId() {
    return `${model.htmlId()}-label`;
  }
  function _helperId() {
    return `${model.htmlId()}-helper`;
  }
  function _handleChange(optionValue) {
    if (!model.disabled) {
      model.value = optionValue;
      if (model.onChange) {
        asyncSafe(() => model.onChange(model.value, model));
      }
    }
  }
  function _handleFocus() {
    if (model.onFocus) {
      asyncSafe(() => model.onFocus(model));
    }
  }
  function _handleBlur() {
    if (model.onBlur) {
      asyncSafe(() => model.onBlur(model));
    }
  }
}
const RadioGroup = UECA.getFC(useRadioGroup);
export {
  RadioGroup,
  useRadioGroup
};
//# sourceMappingURL=radioGroup.js.map
