import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css             */
import { useUIBase } from "../../base/uiBase.js";
import { MenuSeparator } from "../menu/menu.js";
import { Icon } from "../../misc/icon/icon.js";
import { clickOnce } from "../../../foundation/utils.js";
function useMenuItem(params) {
  const struct = {
    props: {
      id: useMenuItem.name,
      labelView: void 0,
      iconName: void 0,
      shortcut: void 0,
      disabled: false,
      danger: false,
      separatorBefore: false,
      __clicking: false
    },
    View: () => /* @__PURE__ */ jsxs(Fragment, { children: [
      model.separatorBefore && /* @__PURE__ */ jsx(MenuSeparator, {}),
      /* @__PURE__ */ jsxs(
        "button",
        {
          id: model.htmlId(),
          type: "button",
          role: "menuitem",
          className: "ueca-menuitem" + (model.danger ? " ueca-danger" : ""),
          disabled: model.disabled,
          onClick: () => {
            _click();
          },
          children: [
            /* @__PURE__ */ jsx("span", { className: "ueca-menuitem-icon", children: model.iconName && /* @__PURE__ */ jsx(Icon, { name: model.iconName, size: "sm" }) }),
            /* @__PURE__ */ jsx("span", { className: "ueca-menuitem-label", children: model.labelView }),
            model.shortcut && /* @__PURE__ */ jsx("span", { className: "ueca-menuitem-shortcut", children: model.shortcut })
          ]
        }
      )
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _click() {
    if (!model.disabled && model.onClick) {
      clickOnce(model, () => model.onClick(model));
    }
  }
}
const MenuItem = UECA.getFC(useMenuItem);
export {
  MenuItem,
  useMenuItem
};
//# sourceMappingURL=menuItem.js.map
