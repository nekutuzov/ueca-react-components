import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css              */
import { useEditBase, isEmptyValue } from "../../base/editBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { Icon } from "../../misc/icon/icon.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useTextField(params) {
  const struct = {
    props: {
      id: useTextField.name,
      value: void 0,
      labelView: void 0,
      ariaLabel: void 0,
      placeholder: "",
      type: "text",
      disabled: false,
      readOnly: false,
      required: false,
      error: false,
      helperTextView: void 0,
      variant: "outlined",
      fullWidth: true,
      multiline: false,
      rows: 1,
      fill: false,
      autoComplete: void 0,
      // default accent follows the active theme; pass `color` to recolor a specific field
      color: "primary.main",
      startView: void 0,
      endView: void 0,
      revealable: false,
      revealEnabled: true,
      _revealed: false,
      _focused: false
    },
    events: {
      onInternalValidate: async () => {
        const fieldName = fieldLabelText(model.labelView) || model.placeholder || "This field";
        if (model.required && isEmptyValue(model.value)) {
          return `${fieldName} cannot be empty`;
        }
        if (!isEmptyValue(model.value)) {
          const valueStr = model.value.toString();
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          const phoneRegex = /^[\d\s\-+()]+$/;
          switch (model.type) {
            case "email":
              if (!emailRegex.test(valueStr)) {
                return `${fieldName} must be a valid email address`;
              }
              break;
            case "url":
              try {
                new URL(valueStr);
              } catch {
                return `${fieldName} must be a valid URL (e.g., https://example.com)`;
              }
              break;
            case "tel":
              if (!phoneRegex.test(valueStr)) {
                return `${fieldName} must be a valid phone number`;
              }
              break;
            case "number":
              if (isNaN(Number(valueStr))) {
                return `${fieldName} must be a valid number`;
              }
              break;
          }
        }
      },
      onChangeValue: () => model.resetValidationErrors()
    },
    View: () => {
      const colorClass = resolvePaletteColor(model.color);
      const hasValidationError = !model.isValid();
      const hasExternalError = model.error;
      const showError = hasValidationError || hasExternalError;
      const errorMessage = hasValidationError ? model.getValidationError() : model.helperTextView;
      const helperShown = showError || !!model.helperTextView;
      const className = `ueca-textfield ueca-textfield-${model.variant}${showError ? " ueca-textfield-error" : ""}${model.disabled ? " ueca-textfield-disabled" : ""}${model.readOnly ? " ueca-textfield-readonly" : ""}${model.fullWidth ? " ueca-textfield-fullwidth" : ""}${model.fill ? " ueca-textfield-fill" : ""}`;
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className,
          style: {
            "--ueca-textfield-color": colorClass,
            // Same sizing contract as Select: fullWidth wins, otherwise an explicit
            // extent.width fixes the control's size. Without either, the wrapper
            // shrink-wraps at the CSS min-width — which in an auto-width flex row
            // used to be unreachable, because the min-width blocked anything narrower.
            width: model.fullWidth ? void 0 : model.extent?.width,
            minWidth: !model.fullWidth && model.extent?.width != null ? 0 : void 0
          },
          children: [
            model.labelView && // htmlFor, not wrapping: the label sits above the frame, and pairing it by id
            // is what gives the input its accessible name.
            /* @__PURE__ */ jsxs("label", { htmlFor: _inputId(), className: "ueca-textfield-label ueca-label", children: [
              model.required && /* @__PURE__ */ jsx("span", { className: "ueca-textfield-required", "aria-hidden": "true", children: "*" }),
              model.labelView
            ] }),
            model.multiline ? (
              // Focus is tracked on the frame, not on the input: see _handleBlur.
              /* @__PURE__ */ jsx("div", { className: "ueca-textfield-frame", onFocus: _handleFocus, onBlur: _handleBlur, children: /* @__PURE__ */ jsx(
                "textarea",
                {
                  id: _inputId(),
                  className: "ueca-textfield-input ueca-textfield-textarea",
                  value: model.value?.toString() ?? "",
                  placeholder: model.placeholder,
                  disabled: model.disabled,
                  readOnly: model.readOnly,
                  rows: model.rows,
                  "aria-label": _ariaLabel(),
                  "aria-required": model.required || void 0,
                  "aria-invalid": showError || void 0,
                  "aria-describedby": helperShown ? _helperId() : void 0,
                  onChange: _handleChange
                }
              ) })
            ) : /* @__PURE__ */ jsxs("div", { className: "ueca-textfield-frame", onFocus: _handleFocus, onBlur: _handleBlur, children: [
              model.startView && /* @__PURE__ */ jsx("span", { className: "ueca-textfield-adornment ueca-textfield-adornment-start", children: model.startView }),
              /* @__PURE__ */ jsx(
                "input",
                {
                  id: _inputId(),
                  className: "ueca-textfield-input",
                  type: _inputType(),
                  value: model.value?.toString() ?? "",
                  placeholder: model.placeholder,
                  disabled: model.disabled,
                  readOnly: model.readOnly,
                  autoComplete: model.autoComplete,
                  "aria-label": _ariaLabel(),
                  "aria-required": model.required || void 0,
                  "aria-invalid": showError || void 0,
                  "aria-describedby": helperShown ? _helperId() : void 0,
                  onChange: _handleChange,
                  onKeyDown: _handleKeyDown
                }
              ),
              model.endView && /* @__PURE__ */ jsx("span", { className: "ueca-textfield-adornment ueca-textfield-adornment-end", children: model.endView }),
              model.type === "password" && model.revealable && /* @__PURE__ */ jsx(
                "button",
                {
                  type: "button",
                  className: "ueca-textfield-adornment ueca-textfield-adornment-end ueca-textfield-reveal",
                  ...model.tooltipProps(_revealLabel()),
                  "aria-label": _revealLabel(),
                  disabled: model.disabled || model.readOnly || !model.revealEnabled,
                  onClick: (e) => _toggleReveal(e.currentTarget),
                  children: /* @__PURE__ */ jsx(Icon, { name: model._revealed ? "eyeSlash" : "eye", size: "md" })
                }
              )
            ] }),
            helperShown && /* @__PURE__ */ jsx("div", { id: _helperId(), className: `ueca-textfield-helper-text${showError ? " ueca-textfield-helper-text-error" : ""}`, children: errorMessage })
          ]
        }
      );
    }
  };
  const model = useEditBase(struct, params);
  return model;
  function _inputId() {
    return `${model.htmlId()}-input`;
  }
  function _helperId() {
    return `${model.htmlId()}-helper`;
  }
  function _ariaLabel() {
    return model.labelView ? void 0 : model.ariaLabel;
  }
  function _inputType() {
    if (model.type === "password" && model.revealable && model._revealed) {
      return "text";
    }
    return model.type;
  }
  function _handleChange(e) {
    model.value = e.target.value;
    if (model.onChange) {
      asyncSafe(() => model.onChange(model.value, model));
    }
  }
  function _handleFocus(e) {
    if (_movesWithinField(e)) {
      return;
    }
    model._focused = true;
    if (model.onFocus) {
      asyncSafe(() => model.onFocus(model));
    }
  }
  function _handleBlur(e) {
    if (_movesWithinField(e)) {
      return;
    }
    model._focused = false;
    if (model.onBlur) {
      asyncSafe(() => model.onBlur(model));
    }
  }
  function _movesWithinField(e) {
    return e.relatedTarget instanceof Node && e.currentTarget.contains(e.relatedTarget);
  }
  function _handleKeyDown(e) {
    if (e.key !== "Enter" || !model.onEnter) {
      return;
    }
    asyncSafe(() => model.onEnter(model));
  }
  function _revealLabel() {
    return model._revealed ? "Hide password" : "Show password";
  }
  function _toggleReveal(button) {
    model._revealed = !model._revealed;
    const r = button.getBoundingClientRect();
    const anchor = { top: r.top, left: r.left, width: r.width, height: r.height };
    asyncSafe(() => model.showTooltip(anchor, _revealLabel(), { delay: 0 }));
  }
}
const TextField = UECA.getFC(useTextField);
function usePasswordField(params) {
  return useTextField({
    type: "password",
    revealable: true,
    ...params
  });
}
const PasswordField = UECA.getFC(usePasswordField);
const SECURED_PASSWORD_PLACEHOLDER = "PASSWORD_PLACEHOLDER";
function useSecuredPasswordField(params) {
  const { onFocus, onBlur, onChange, ...rest } = params ?? {};
  const model = useTextField({
    type: "password",
    revealable: true,
    autoComplete: "off",
    // Gated on focus, not on the field being editable — TextField already handles that part.
    revealEnabled: () => model._focused,
    ...rest,
    onFocus: async (source) => {
      if (!model.disabled && !model.readOnly && model.value === SECURED_PASSWORD_PLACEHOLDER) {
        model.value = "";
        if (onChange) {
          await onChange(model.value, model);
        }
      }
      if (onFocus) {
        await onFocus(source);
      }
    },
    onBlur: async (source) => {
      model._revealed = false;
      if (onBlur) {
        await onBlur(source);
      }
    },
    onChange
  });
  return model;
}
const SecuredPasswordField = UECA.getFC(useSecuredPasswordField);
export {
  PasswordField,
  SECURED_PASSWORD_PLACEHOLDER,
  SecuredPasswordField,
  TextField,
  usePasswordField,
  useSecuredPasswordField,
  useTextField
};
//# sourceMappingURL=textField.js.map
