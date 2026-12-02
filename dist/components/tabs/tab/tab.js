import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css        */
import { useEditBase } from "../../base/editBase.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useTab(params) {
  const struct = {
    props: {
      id: useTab.name,
      container: void 0,
      tabId: void 0,
      selected: false,
      contentView: void 0,
      visible: true,
      labelView: void 0,
      disabled: false,
      iconView: void 0,
      iconPosition: "top",
      wrapped: false
    },
    methods: {
      getTabId: () => model.tabId ? model.tabId : model.id
    },
    View: () => {
      if (!model.visible) {
        return null;
      }
      const invalid = !model.isValid();
      const classNames = [
        "ueca-tab",
        model.selected ? "ueca-selected" : "",
        invalid ? "ueca-invalid" : "",
        model.iconView ? `ueca-icon-${model.iconPosition}` : "",
        model.wrapped ? "ueca-wrapped" : ""
      ].filter(Boolean).join(" ");
      return /* @__PURE__ */ jsxs(
        "button",
        {
          id: model.htmlId(),
          type: "button",
          role: "tab",
          "aria-selected": model.selected,
          "aria-controls": model.selected ? model.container?.panelHtmlId() : void 0,
          tabIndex: _isTabStop() ? 0 : -1,
          className: classNames,
          disabled: model.disabled,
          onClick: () => {
            if (model.disabled) {
              return;
            }
            model.container.selectedTab = model;
            asyncSafe(() => model.onClick?.(model));
          },
          children: [
            model.iconView && /* @__PURE__ */ jsx("span", { className: "ueca-tab-icon", children: model.iconView }),
            model.labelView && /* @__PURE__ */ jsx("span", { className: "ueca-tab-label", children: model.labelView })
          ]
        }
      );
    }
  };
  const model = useEditBase(struct, params);
  return model;
  function _isTabStop() {
    return !model.container || model.container.getTabStop() === model;
  }
}
const Tab = UECA.getFC(useTab);
export {
  Tab,
  useTab
};
//# sourceMappingURL=tab.js.map
