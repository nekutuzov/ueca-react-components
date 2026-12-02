import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useTextField } from "../textField/textField.js";
import { useEditBase } from "../../base/editBase.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { Icon } from "../../misc/icon/icon.js";
import { asyncSafe } from "../../../foundation/utils.js";
const CHAR_PATTERNS = {
  int: /^[+-]?\d*$/,
  float: /^[+-]?\d*\.?\d*(e[+-]?\d*)?$/i,
  hex: /^[0-9a-f]*$/i
};
function useNumberField(params) {
  const struct = {
    props: {
      id: useNumberField.name,
      value: void 0,
      numberStyle: "float",
      digits: void 0,
      min: void 0,
      max: void 0,
      spinButtons: false,
      labelView: void 0,
      ariaLabel: void 0,
      placeholder: "",
      disabled: false,
      readOnly: false,
      required: false,
      fullWidth: true,
      helperTextView: void 0,
      _text: ""
    },
    children: {
      input: useTextField({
        // Refused in the bond's setter as well as by onChangingValue below. A read-write bond
        // writes through BEFORE the child's changing handler sees the text, so refusing it in
        // the child alone left `_text` holding what the box no longer showed: UECA reported a
        // binding that never settled (an exception dialog on every rejected keystroke), and
        // leaving the field committed the refused text.
        value: UECA.bind(() => model._text, (text) => {
          if (_allowsText(text)) {
            model._text = text;
          }
        }),
        labelView: () => model.labelView,
        ariaLabel: () => model.ariaLabel,
        placeholder: () => model.placeholder,
        disabled: () => model.disabled,
        readOnly: () => model.readOnly,
        required: () => model.required,
        fullWidth: () => model.fullWidth,
        extent: () => model.extent,
        error: () => !model.isValid(),
        helperTextView: () => model.isValid() ? model.helperTextView : model.getValidationError(),
        endView: () => model.spinButtons ? _SpinView() : void 0,
        onChangingValue: (newText, oldText) => _allowsText(newText) ? newText : oldText,
        onBlur: () => _commit()
      })
    },
    events: {
      onInternalValidate: async () => {
        if (model.required && model.value == null) {
          const fieldName = fieldLabelText(model.labelView) || model.placeholder || "This field";
          return `${fieldName} cannot be empty`;
        }
      },
      onChangeValue: () => {
        model._text = _format(model.value);
        model.resetValidationErrors();
      }
    },
    init: () => {
      model._text = _format(model.value);
    },
    View: () => /* @__PURE__ */ jsx("div", { id: model.htmlId(), className: model.fullWidth ? "ueca-numberfield ueca-numberfield-fullwidth" : "ueca-numberfield", children: /* @__PURE__ */ jsx(model.input.View, {}) })
  };
  const model = useEditBase(struct, params);
  return model;
  function _SpinView() {
    return /* @__PURE__ */ jsxs("span", { className: "ueca-numberfield-spin", children: [
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: "ueca-numberfield-spin-button",
          disabled: !_isEditable(),
          "aria-label": "Increment",
          onClick: () => asyncSafe(() => _step(1)),
          children: /* @__PURE__ */ jsx(Icon, { name: "chevronUp", size: "xs" })
        }
      ),
      /* @__PURE__ */ jsx(
        "button",
        {
          type: "button",
          tabIndex: -1,
          className: "ueca-numberfield-spin-button",
          disabled: !_isEditable(),
          "aria-label": "Decrement",
          onClick: () => asyncSafe(() => _step(-1)),
          children: /* @__PURE__ */ jsx(Icon, { name: "chevronDown", size: "xs" })
        }
      )
    ] });
  }
  function _allowsText(text) {
    return CHAR_PATTERNS[model.numberStyle].test(text);
  }
  async function _commit() {
    await _apply(_clamp(_parse(model._text)));
  }
  async function _step(delta) {
    if (!_isEditable()) {
      return;
    }
    const base = _clamp(_parse(model._text)) ?? 0;
    await _apply(_clamp(base + delta));
  }
  function _isEditable() {
    return !model.disabled && !model.readOnly;
  }
  async function _apply(next) {
    const changed = next !== model.value;
    model.value = next;
    model._text = _format(next);
    if (changed && model.onChange) {
      await model.onChange(next, model);
    }
  }
  function _parse(text) {
    if (!text?.trim()) {
      return void 0;
    }
    let parsed;
    switch (model.numberStyle) {
      case "int": {
        parsed = Number.parseInt(text, 10);
        break;
      }
      case "hex": {
        parsed = Number.parseInt(text, 16);
        break;
      }
      default: {
        parsed = Number.parseFloat(text);
        break;
      }
    }
    return Number.isNaN(parsed) ? void 0 : parsed;
  }
  function _clamp(value) {
    if (value == null) {
      return void 0;
    }
    if (model.min != null && value < model.min) {
      return model.min;
    }
    if (model.max != null && value > model.max) {
      return model.max;
    }
    return value;
  }
  function _format(value) {
    if (value == null || Number.isNaN(value)) {
      return "";
    }
    if (model.numberStyle === "hex") {
      return value.toString(16).toUpperCase();
    }
    if (model.numberStyle === "float" && model.digits != null) {
      return value.toFixed(model.digits);
    }
    return String(value);
  }
}
const NumberField = UECA.getFC(useNumberField);
export {
  NumberField,
  useNumberField
};
//# sourceMappingURL=numberField.js.map
