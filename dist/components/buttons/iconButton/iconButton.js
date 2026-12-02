import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css               */
import { useUIBase } from "../../base/uiBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { Icon } from "../../misc/icon/icon.js";
import { clickOnce } from "../../../foundation/utils.js";
const KIND_ROLES = {
  ok: "check",
  cancel: "cancel",
  delete: "delete",
  refresh: "refresh",
  close: "close"
};
function useIconButton(params) {
  const struct = {
    props: {
      id: useIconButton.name,
      kind: void 0,
      color: "inherit",
      disabled: false,
      iconView: void 0,
      size: "medium",
      title: void 0,
      tooltipView: void 0,
      tooltipEnabled: true,
      __clicking: false
    },
    methods: {
      // One press, one operation — see clickOnce. Refresh is an icon button, and two
      // loads racing means the older answer can land last.
      click: () => {
        if (!model.disabled && model.onClick) {
          clickOnce(model, () => model.onClick(model));
        }
      },
      _getIconForKind: () => {
        if (model.iconView) {
          return model.iconView;
        }
        const role = model.kind ? KIND_ROLES[model.kind] : void 0;
        return role ? /* @__PURE__ */ jsx(Icon, { name: role, size: "inherit" }) : null;
      }
    },
    View: () => {
      const colorClass = model.color === "inherit" ? "inherit" : resolvePaletteColor(model.color);
      const icon = model._getIconForKind();
      const tooltip = model.tooltipEnabled ? model.tooltipView ?? model.title : void 0;
      return /* @__PURE__ */ jsx(
        "button",
        {
          id: model.htmlId(),
          className: `ueca-icon-button ueca-icon-button-${model.size}`,
          disabled: model.disabled,
          onClick: model.click,
          ...tooltip ? model.tooltipProps(tooltip) : {},
          "aria-label": model.title,
          style: {
            ...model.color !== "inherit" ? {
              "--ueca-icon-button-color": colorClass
            } : {}
          },
          children: icon
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const IconButton = UECA.getFC(useIconButton);
function useCloseIconButton(params) {
  return useIconButton({
    // Named but NOT tooltipped. The name is load-bearing: on some dialogs the × is the ONLY way
    // out — an information or warning box carries no footer button at all (see
    // appDialogManager's per-kind table) — so a screen reader must be able to announce it. A
    // tooltip on it is just clutter over the most universally understood glyph in the app.
    title: "Close",
    tooltipEnabled: false,
    ...params,
    kind: "close"
  });
}
const CloseIconButton = UECA.getFC(useCloseIconButton);
export {
  CloseIconButton,
  IconButton,
  useCloseIconButton,
  useIconButton
};
//# sourceMappingURL=iconButton.js.map
