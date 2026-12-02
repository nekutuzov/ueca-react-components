import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useUIBase } from "../../base/uiBase.js";
function useStatusLabel(params) {
  const struct = {
    props: {
      id: useStatusLabel.name,
      intent: "none",
      variant: "soft",
      labelView: void 0,
      showDot: true,
      iconView: void 0,
      title: void 0
    },
    View: () => {
      const classNames = [
        "ueca-status-label",
        `ueca-status-label-${model.variant}`,
        `ueca-status-label-${model.intent}`,
        "ueca-caption"
      ].join(" ");
      return /* @__PURE__ */ jsxs(
        "span",
        {
          id: model.htmlId(),
          className: classNames,
          ...model.title ? model.tooltipProps(model.title) : {},
          children: [
            model.iconView,
            !model.iconView && model.showDot && /* @__PURE__ */ jsx("span", { className: "ueca-status-label-dot" }),
            /* @__PURE__ */ jsx("span", { className: "ueca-status-label-text", children: model.labelView })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const StatusLabel = UECA.getFC(useStatusLabel);
export {
  StatusLabel,
  useStatusLabel
};
//# sourceMappingURL=statusLabel.js.map
