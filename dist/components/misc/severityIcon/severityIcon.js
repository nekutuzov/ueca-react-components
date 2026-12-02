import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useUIBase } from "../../base/uiBase.js";
import { WarningIcon, ErrorCircleIcon, InfoCircleIcon, SuccessCircleIcon } from "../../../icons/icons.js";
function useSeverityIcon(params) {
  const struct = {
    props: {
      id: useSeverityIcon.name,
      severity: "none",
      size: 22,
      color: void 0
    },
    // The triangle is the ERROR glyph and the circled "!" the warning one — the reverse of
    // Material's mapping. The whole severity family follows it, not only the dialog.
    View: () => {
      const { size, severity, color } = model;
      switch (severity) {
        case "success":
          return /* @__PURE__ */ jsx("span", { id: model.htmlId(), children: /* @__PURE__ */ jsx(SuccessCircleIcon, { size, color }) });
        case "info":
          return /* @__PURE__ */ jsx("span", { id: model.htmlId(), children: /* @__PURE__ */ jsx(InfoCircleIcon, { size, color }) });
        case "warning":
          return /* @__PURE__ */ jsx("span", { id: model.htmlId(), children: /* @__PURE__ */ jsx(ErrorCircleIcon, { size, color }) });
        case "error":
          return /* @__PURE__ */ jsx("span", { id: model.htmlId(), children: /* @__PURE__ */ jsx(WarningIcon, { size, color }) });
        default:
          return null;
      }
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const SeverityIcon = UECA.getFC(useSeverityIcon);
export {
  SeverityIcon,
  useSeverityIcon
};
//# sourceMappingURL=severityIcon.js.map
