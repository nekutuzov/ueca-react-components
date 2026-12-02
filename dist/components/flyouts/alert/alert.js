import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css          */
import { useUIBase } from "../../base/uiBase.js";
import { SeverityIcon } from "../../misc/severityIcon/severityIcon.js";
import { CloseIconButton } from "../../buttons/iconButton/iconButton.js";
const DEFAULT_LABELS = {
  success: "Success",
  info: "Information",
  warning: "Warning",
  error: "Error"
};
function useAlert(params) {
  const struct = {
    props: {
      id: useAlert.name,
      color: "info",
      severity: "info",
      variant: "standard",
      children: void 0,
      labels: void 0
    },
    View: () => {
      return /* @__PURE__ */ jsxs(
        "div",
        {
          id: model.htmlId(),
          className: `ueca-alert ueca-alert-${model.variant} ueca-alert-${model.severity}`,
          children: [
            /* @__PURE__ */ jsxs("div", { className: "ueca-alert-icon", children: [
              /* @__PURE__ */ jsx(SeverityIcon, { severity: model.severity }),
              /* @__PURE__ */ jsx("span", { className: "ueca-alert-severity", children: `${_severityLabel()}: ` })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "ueca-alert-message", children: model.children }),
            model.onClose && /* @__PURE__ */ jsx("div", { className: "ueca-alert-action", children: /* @__PURE__ */ jsx(
              CloseIconButton,
              {
                size: "small",
                onClick: () => model.onClose?.(model)
              }
            ) })
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  function _severityLabel() {
    return model.labels?.[model.severity] ?? DEFAULT_LABELS[model.severity];
  }
}
const Alert = UECA.getFC(useAlert);
export {
  Alert,
  useAlert
};
//# sourceMappingURL=alert.js.map
