import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css               */
import { useUIBase } from "../../base/uiBase.js";
function useSegmentBar(params) {
  const struct = {
    props: {
      id: useSegmentBar.name,
      segments: [],
      showLegend: true,
      ariaLabel: void 0
    },
    View: () => {
      const segments = model.segments ?? [];
      const filled = segments.filter((segment) => segment.value > 0);
      return /* @__PURE__ */ jsxs("div", { id: model.htmlId(), className: "ueca-segment-bar", children: [
        /* @__PURE__ */ jsx("div", { className: "ueca-segment-bar-track", role: "img", "aria-label": _summary(), children: filled.map((segment) => /* @__PURE__ */ jsx(
          "span",
          {
            className: `ueca-segment-bar-segment ueca-segment-bar-${segment.intent}`,
            style: { flexGrow: segment.value }
          },
          segment.key
        )) }),
        model.showLegend && /* @__PURE__ */ jsx("div", { className: "ueca-segment-bar-legend", "aria-hidden": true, children: segments.map((segment) => /* @__PURE__ */ jsxs("span", { className: "ueca-segment-bar-legend-item", children: [
          /* @__PURE__ */ jsx("span", { className: `ueca-segment-bar-swatch ueca-segment-bar-${segment.intent}` }),
          segment.label,
          /* @__PURE__ */ jsx("span", { className: "ueca-segment-bar-count", children: segment.value.toLocaleString() })
        ] }, segment.key)) })
      ] });
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _summary() {
    const parts = (model.segments ?? []).map((segment) => `${segment.label} ${segment.value}`).join(", ");
    return model.ariaLabel ? `${model.ariaLabel}: ${parts}` : parts;
  }
}
const SegmentBar = UECA.getFC(useSegmentBar);
export {
  SegmentBar,
  useSegmentBar
};
//# sourceMappingURL=segmentBar.js.map
