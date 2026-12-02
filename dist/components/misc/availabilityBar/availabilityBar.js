import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                    */
import { useUIBase } from "../../base/uiBase.js";
const DEFAULT_LABELS = {
  available: "Available {percent}% of {window}",
  notChecked: "Not checked in {window}"
};
const FULL = 0.999;
const PARTIAL = 0.9;
function useAvailabilityBar(params) {
  const struct = {
    props: {
      id: useAvailabilityBar.name,
      values: [],
      windowLabel: "the last 24 hours",
      labels: void 0
    },
    View: () => {
      const summary = _summary();
      return /* @__PURE__ */ jsx(
        "span",
        {
          id: model.htmlId(),
          className: "ueca-availability",
          role: "img",
          "aria-label": summary,
          tabIndex: 0,
          ...model.tooltipProps(summary),
          children: (model.values ?? []).map((value, index) => /* @__PURE__ */ jsx("span", { className: "ueca-availability-bucket " + _bucketClass(value) }, index))
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _bucketClass(value) {
    if (value === null || value === void 0) {
      return "ueca-availability-unchecked";
    }
    if (value >= FULL) {
      return "ueca-availability-up";
    }
    return value >= PARTIAL ? "ueca-availability-partial" : "ueca-availability-down";
  }
  function _summary() {
    const text = { ...DEFAULT_LABELS, ...model.labels };
    const checked = (model.values ?? []).filter((value) => value !== null && value !== void 0);
    if (!checked.length) {
      return text.notChecked.replace("{window}", model.windowLabel);
    }
    const average = checked.reduce((sum, value) => sum + value, 0) / checked.length * 100;
    const percent = average >= 99.95 ? "100" : average.toLocaleString(void 0, { maximumFractionDigits: 1 });
    return text.available.replace("{percent}", percent).replace("{window}", model.windowLabel);
  }
}
const AvailabilityBar = UECA.getFC(useAvailabilityBar);
export {
  AvailabilityBar,
  useAvailabilityBar
};
//# sourceMappingURL=availabilityBar.js.map
