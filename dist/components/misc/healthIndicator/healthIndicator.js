import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                    */
import { useUIBase } from "../../base/uiBase.js";
import { Icon } from "../icon/icon.js";
const FACES = {
  ok: "healthOk",
  warning: "healthWarning",
  critical: "healthCritical",
  unknown: "healthUnknown"
};
const LABELS = {
  ok: "Healthy",
  warning: "Degraded",
  critical: "Critical",
  unknown: "Unknown"
};
function useHealthIndicator(params) {
  const struct = {
    props: {
      id: useHealthIndicator.name,
      status: "unknown",
      labelView: void 0,
      detailView: void 0,
      size: "large",
      labels: void 0
    },
    View: () => {
      const status = model.status ?? "unknown";
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className: `ueca-health-indicator ueca-health-indicator-${status} ueca-health-indicator-${model.size}`,
          children: [
            /* @__PURE__ */ jsx(Icon, { name: FACES[status], size: model.size === "large" ? "4xl" : "2xl", className: "ueca-health-indicator-face" }),
            /* @__PURE__ */ jsxs("div", { className: "ueca-health-indicator-text", children: [
              /* @__PURE__ */ jsx("div", { className: "ueca-health-indicator-label", children: model.labelView ?? model.labels?.[status] ?? LABELS[status] }),
              model.detailView && /* @__PURE__ */ jsx("div", { className: "ueca-health-indicator-detail", children: model.detailView })
            ] })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const HealthIndicator = UECA.getFC(useHealthIndicator);
export {
  HealthIndicator,
  useHealthIndicator
};
//# sourceMappingURL=healthIndicator.js.map
