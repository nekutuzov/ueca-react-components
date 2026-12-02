import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useUIBase } from "../../base/uiBase.js";
import { Icon } from "../../misc/icon/icon.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useSearchField(params) {
  const struct = {
    props: {
      id: useSearchField.name,
      value: "",
      ariaLabel: void 0,
      placeholder: "Search",
      disabled: false,
      autoFocus: false,
      fullWidth: false,
      searchDelay: 300,
      __debounceTimer: void 0
    },
    methods: {
      clear: () => {
        _cancelPending();
        model.value = "";
        _search("");
      }
    },
    unmount: () => {
      _cancelPending();
    },
    View: () => {
      const className = "ueca-searchfield" + (model.fullWidth ? " ueca-searchfield-fullwidth" : "") + (model.disabled ? " ueca-searchfield-disabled" : "");
      return /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className, children: [
        /* @__PURE__ */ jsx(Icon, { name: "search", size: "sm", className: "ueca-searchfield-glyph" }),
        /* @__PURE__ */ jsx(
          "input",
          {
            type: "text",
            className: "ueca-searchfield-input",
            value: model.value ?? "",
            placeholder: model.placeholder,
            "aria-label": model.ariaLabel,
            disabled: model.disabled,
            autoFocus: model.autoFocus,
            onChange: (e) => _handleInput(e.target.value),
            onKeyDown: (e) => _handleKeyDown(e)
          }
        ),
        model.value ? /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: "ueca-searchfield-clear",
            "aria-label": "Clear",
            tabIndex: -1,
            onClick: () => model.clear(),
            children: /* @__PURE__ */ jsx(Icon, { name: "close", size: "xs" })
          }
        ) : null
      ] });
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _search(value) {
    asyncSafe(() => model.onSearch?.(value, model));
  }
  function _handleInput(value) {
    model.value = value;
    _cancelPending();
    if (model.searchDelay > 0) {
      model.__debounceTimer = window.setTimeout(() => {
        model.__debounceTimer = void 0;
        _search(model.value);
      }, model.searchDelay);
    } else {
      _search(model.value);
    }
  }
  function _handleKeyDown(e) {
    if (e.key === "Enter") {
      _cancelPending();
      _search(model.value);
    } else if (e.key === "Escape" && model.value) {
      e.stopPropagation();
      model.clear();
    }
  }
  function _cancelPending() {
    if (model.__debounceTimer !== void 0) {
      window.clearTimeout(model.__debounceTimer);
      model.__debounceTimer = void 0;
    }
  }
}
const SearchField = UECA.getFC(useSearchField);
export {
  SearchField,
  useSearchField
};
//# sourceMappingURL=searchField.js.map
