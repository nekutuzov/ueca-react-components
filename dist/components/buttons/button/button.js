import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css           */
import { useUIBase } from "../../base/uiBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { clickOnce } from "../../../foundation/utils.js";
function useButton(params) {
  const struct = {
    props: {
      id: useButton.name,
      // default accent = the active theme's (via the button.css --ueca-btn-accent fallback);
      // "inherit" means no --ueca-button-color override is injected. Pass `color` to recolor.
      color: "inherit",
      disabled: false,
      endIconView: void 0,
      size: "medium",
      startIconView: void 0,
      contentView: void 0,
      variant: "text",
      fullWidth: false,
      align: "center",
      selected: false,
      title: void 0,
      tooltipView: void 0,
      __clicking: false
    },
    methods: {
      // One press, one operation: a bounced button fires twice and `disabled` cannot stop the
      // second, because both events are queued before React re-renders. See clickOnce.
      click: () => {
        if (!model.disabled && model.onClick) {
          clickOnce(model, () => model.onClick(model));
        }
      }
    },
    View: () => {
      const colorClass = model.color === "inherit" ? "inherit" : resolvePaletteColor(model.color);
      const justifyContent = model.align === "left" ? "flex-start" : model.align === "right" ? "flex-end" : "center";
      const tooltip = model.tooltipView ?? model.title;
      return /* @__PURE__ */ jsxs(
        "button",
        {
          id: model.htmlId(),
          className: `ueca-button ueca-button-${model.variant} ueca-button-${model.size}${model.fullWidth ? " ueca-button-fullwidth" : ""}${model.selected ? " ueca-button-selected" : ""}`,
          disabled: model.disabled,
          onClick: model.click,
          ...tooltip ? model.tooltipProps(tooltip) : {},
          style: {
            justifyContent,
            ...model.color !== "inherit" ? {
              "--ueca-button-color": colorClass
            } : {}
          },
          children: [
            model.startIconView && /* @__PURE__ */ jsx("span", { className: "ueca-button-icon ueca-button-start-icon", children: model.startIconView }),
            model.contentView,
            model.endIconView && /* @__PURE__ */ jsx("span", { className: "ueca-button-icon ueca-button-end-icon", children: model.endIconView })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const Button = UECA.getFC(useButton);
export {
  Button,
  useButton
};
//# sourceMappingURL=button.js.map
