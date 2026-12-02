import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { isTypeAheadKey, firstEnabledIndex, TYPE_AHEAD_RESET_MS, PAGE_STEP, stepIndex, lastEnabledIndex, nextTypeAheadBuffer, typeAheadIndex } from "./selectNavigation.js";
/* empty css           */
import { usePopover } from "../../popups/popover/popover.js";
import { useEditBase, isEmptyValue } from "../../base/editBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { fieldLabelText } from "../../misc/fieldLabel/fieldLabel.js";
import { asyncSafe } from "../../../foundation/utils.js";
const ARROW_STEPS = {
  ArrowDown: 1,
  ArrowUp: -1,
  PageDown: PAGE_STEP,
  PageUp: -PAGE_STEP
};
function useSelect(params) {
  const struct = {
    props: {
      id: useSelect.name,
      value: void 0,
      labelView: void 0,
      ariaLabel: void 0,
      options: [],
      placeholder: void 0,
      disabled: false,
      readOnly: false,
      helperTextView: void 0,
      variant: "outlined",
      size: "medium",
      required: false,
      fullWidth: true,
      // default accent follows the active theme; pass `color` to recolor a specific select
      color: "primary.main",
      _activeIndex: -1,
      _menuMinWidth: 0,
      _typeAhead: "",
      _typeAheadAt: 0,
      _scrollActive: false,
      __triggerRef: { current: null },
      __listRef: { current: null }
    },
    children: {
      popover: usePopover({
        placement: "bottom",
        // Start, not centre: a list wider than the trigger lines its left edge up with the
        // trigger's, and slides back left only where the viewport ends.
        align: "start",
        className: "ueca-select-popover",
        // A mousedown on the trigger is not an outside click — without this the popover
        // would close before the trigger's own click handler ran, and could never toggle.
        onGetTrigger: () => model.__triggerRef.current,
        onClose: () => {
          model._typeAhead = "";
        },
        contentView: () => /* @__PURE__ */ jsx(model._ListView, {})
      })
    },
    methods: {
      // Its OWN MobX boundary, and that is the entire point of splitting it out: it reads
      // _activeIndex, which changes on every hover. Left in the main View, those reads
      // re-rendered the whole component — which re-created <model.popover.View />, so React
      // unmounted and remounted the popover and its fade-in animation replayed, repainting
      // the page behind it. Measured on a single hover: POPOVER NODE REMOVED → ADDED →
      // ANIMATIONSTART ueca-popover-in. That was the blink.
      _TriggerView: () => {
        const open = model.popover.open;
        const selected = _selectedOption();
        return (
          // A combobox names itself from the label PLUS its own text, so it is announced
          // as "Theme, Midnight" rather than as one or the other.
          /* @__PURE__ */ jsx(
            "button",
            {
              id: _triggerId(),
              ref: model.__triggerRef,
              type: "button",
              className: "ueca-select-input",
              role: "combobox",
              "aria-haspopup": "listbox",
              "aria-expanded": open,
              "aria-controls": _listId(),
              "aria-activedescendant": open && model._activeIndex >= 0 ? _optionId(model._activeIndex) : void 0,
              "aria-labelledby": model.labelView ? `${_labelId()} ${_triggerId()}` : void 0,
              "aria-label": model.labelView ? void 0 : model.ariaLabel,
              "aria-required": model.required || void 0,
              "aria-invalid": !model.isValid() || void 0,
              disabled: model.disabled || model.readOnly,
              onClick: _toggle,
              onKeyDown: _handleKeyDown,
              onFocus: _handleFocus,
              onBlur: _handleBlur,
              children: /* @__PURE__ */ jsx("span", { className: "ueca-select-value" + (selected ? "" : " ueca-select-value-placeholder"), children: selected ? selected.label : model.placeholder })
            }
          )
        );
      },
      _ListView: () => /* @__PURE__ */ jsx(
        "div",
        {
          id: _listId(),
          ref: model.__listRef,
          role: "listbox",
          className: "ueca-select-listbox",
          style: { minWidth: model._menuMinWidth || void 0 },
          "aria-labelledby": model.labelView ? _labelId() : void 0,
          "aria-label": model.labelView ? void 0 : model.ariaLabel,
          children: model.options.map((option, index) => /* @__PURE__ */ jsx(
            "div",
            {
              id: _optionId(index),
              role: "option",
              "aria-selected": _isSelected(option),
              "aria-disabled": option.disabled || void 0,
              className: _optionClass(option, index),
              onMouseDown: (e) => e.preventDefault(),
              onMouseEnter: () => {
                model._activeIndex = index;
              },
              onClick: () => {
                _choose(index);
              },
              children: option.label
            },
            String(option.value)
          ))
        }
      )
    },
    events: {
      onInternalValidate: async () => {
        if (model.required && isEmptyValue(model.value)) {
          return `${fieldLabelText(model.labelView) ?? "This field"} cannot be empty`;
        }
      },
      onChangeValue: () => model.resetValidationErrors()
    },
    // The opening render: when _openMenu runs, the list is not on screen yet, so the flag it sets
    // waits for this. Keyboard moves inside an open list scroll at once, in _setActive.
    draw: () => {
      _scrollActiveIntoView();
    },
    // Reads NOTHING that changes while the list is open — see _TriggerView. `popover.open` is
    // the one state it does read, and that is the render on which the popover is created or
    // destroyed anyway.
    View: () => {
      const colorClass = resolvePaletteColor(model.color);
      const sizeClass = model.size ? `ueca-select-${model.size}` : "";
      const open = model.popover.open;
      const className = `ueca-select ueca-select-${model.variant} ${sizeClass} ${!model.isValid() ? "ueca-select-error" : ""} ${model.disabled ? "ueca-select-disabled" : ""} ${model.readOnly ? "ueca-select-readonly" : ""} ${open ? "ueca-select-open" : ""}`.trim();
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className,
          style: {
            width: model.fullWidth ? "100%" : model.extent?.width,
            "--ueca-select-color": colorClass
          },
          children: [
            model.labelView && /* @__PURE__ */ jsxs("label", { id: _labelId(), className: "ueca-select-label ueca-label", children: [
              model.required && /* @__PURE__ */ jsx("span", { className: "ueca-select-required", "aria-hidden": "true", children: "*" }),
              model.labelView
            ] }),
            /* @__PURE__ */ jsx(model._TriggerView, {}),
            /* @__PURE__ */ jsx(model.popover.View, {}),
            (model.helperTextView || !model.isValid()) && /* @__PURE__ */ jsx("div", { className: `ueca-select-helper-text ${!model.isValid() ? "ueca-select-helper-text-error" : ""}`, children: !model.isValid() ? model.getValidationError() : model.helperTextView })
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
  function _triggerId() {
    return `${model.htmlId()}-trigger`;
  }
  function _listId() {
    return `${model.htmlId()}-listbox`;
  }
  function _optionId(index) {
    return `${model.htmlId()}-option-${index}`;
  }
  function _isSelected(option) {
    return model.value != null && option.value === model.value;
  }
  function _selectedIndex() {
    return model.options.findIndex((option) => _isSelected(option));
  }
  function _selectedOption() {
    const index = _selectedIndex();
    return index >= 0 ? model.options[index] : void 0;
  }
  function _optionClass(option, index) {
    return "ueca-select-option" + (index === model._activeIndex ? " ueca-active" : "") + (_isSelected(option) ? " ueca-selected" : "") + (option.disabled ? " ueca-disabled" : "");
  }
  function _openMenu() {
    const el = model.__triggerRef.current;
    if (!el) {
      return;
    }
    const rect = el.getBoundingClientRect();
    model.popover.anchor = { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
    model._menuMinWidth = rect.width;
    const selected = _selectedIndex();
    model._activeIndex = selected >= 0 ? selected : firstEnabledIndex(model.options);
    model._typeAhead = "";
    model._scrollActive = true;
    model.popover.open = true;
  }
  function _toggle() {
    if (model.popover.open) {
      model.popover.close();
      return;
    }
    _openMenu();
  }
  function _setActive(index) {
    if (index < 0) {
      return;
    }
    model._activeIndex = index;
    model._scrollActive = true;
    _scrollActiveIntoView();
  }
  function _commit(index) {
    const option = model.options[index];
    if (!option || option.disabled) {
      return;
    }
    model.value = option.value;
    if (model.onChange) {
      asyncSafe(() => model.onChange(model.value, model));
    }
  }
  function _choose(index) {
    _commit(index);
    model.popover.close();
  }
  function _handleKeyDown(e) {
    const open = model.popover.open;
    if (e.key === "Escape") {
      return;
    }
    if (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      if (e.key === "ArrowDown" && !open) {
        _openMenu();
      } else if (e.key === "ArrowUp" && open) {
        model.popover.close();
      }
      return;
    }
    if (e.key === "Enter" || e.key === " " && !_typingWord()) {
      e.preventDefault();
      if (open) {
        _choose(model._activeIndex);
      } else {
        _openMenu();
      }
      return;
    }
    if (_handleMovementKey(e, open)) {
      return;
    }
    if (isTypeAheadKey(e.key)) {
      _typeAhead(e);
    }
  }
  function _handleMovementKey(e, open) {
    const selected = _selectedIndex();
    const from = open ? model._activeIndex : selected;
    let target;
    if (e.key in ARROW_STEPS) {
      target = stepIndex(model.options, from, ARROW_STEPS[e.key]);
    } else if (e.key === "Home") {
      target = firstEnabledIndex(model.options);
    } else if (e.key === "End") {
      target = lastEnabledIndex(model.options);
    } else {
      return false;
    }
    e.preventDefault();
    if (open) {
      _setActive(target);
    } else if (target !== selected) {
      _commit(target);
    }
    return true;
  }
  function _typingWord() {
    return !!model._typeAhead && Date.now() - model._typeAheadAt <= TYPE_AHEAD_RESET_MS;
  }
  function _typeAhead(e) {
    const now = Date.now();
    model._typeAhead = nextTypeAheadBuffer(model._typeAhead, e.key, now - model._typeAheadAt);
    model._typeAheadAt = now;
    const open = model.popover.open;
    const hit = typeAheadIndex(model.options, model._typeAhead, open ? model._activeIndex : _selectedIndex());
    if (hit < 0) {
      return;
    }
    e.preventDefault();
    if (open) {
      _setActive(hit);
    } else {
      _commit(hit);
    }
  }
  function _scrollActiveIntoView() {
    if (!model._scrollActive) {
      return;
    }
    if (model._activeIndex < 0) {
      model._scrollActive = false;
      return;
    }
    const list = model.__listRef.current;
    const row = list?.children[model._activeIndex];
    if (!list || !row) {
      return;
    }
    model._scrollActive = false;
    const top = row.offsetTop;
    const bottom = top + row.offsetHeight;
    if (top < list.scrollTop) {
      list.scrollTop = top;
    } else if (bottom > list.scrollTop + list.clientHeight) {
      list.scrollTop = bottom - list.clientHeight;
    }
  }
  function _handleFocus() {
    if (model.onFocus) {
      asyncSafe(() => model.onFocus(model));
    }
  }
  function _handleBlur() {
    if (model.popover.open) {
      model.popover.close();
    }
    if (model.onBlur) {
      asyncSafe(() => model.onBlur(model));
    }
  }
}
const Select = UECA.getFC(useSelect);
export {
  Select,
  useSelect
};
//# sourceMappingURL=select.js.map
