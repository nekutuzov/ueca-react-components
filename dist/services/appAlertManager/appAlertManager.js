import { jsx, Fragment } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useUIBase } from "../../components/base/uiBase.js";
import { AlertToast } from "../../components/flyouts/alertToast/alertToast.js";
function useAppAlertManager(params) {
  const struct = {
    props: {
      id: useAppAlertManager.name,
      anchorOrigin: { vertical: "top", horizontal: "right" },
      labels: void 0,
      _alerts: []
    },
    methods: {
      addAlert: (message, intent) => {
        const lastAlert = model._alerts[model._alerts.length - 1];
        model._alerts.push({
          message,
          intent,
          position: lastAlert ? lastAlert.position + 1 : 1,
          new: true
        });
      },
      // The newest toast nearest the edge the stack hangs from: at a top anchor above the older
      // ones, where it had come in under them, at a bottom anchor below them.
      _alertView: () => {
        const alerts = model.anchorOrigin.vertical === "top" ? [...model._alerts].reverse() : model._alerts;
        return /* @__PURE__ */ jsx(Fragment, { children: alerts.map((alert) => {
          return /* @__PURE__ */ jsx(
            AlertToast,
            {
              id: `alert${alert.position}`,
              contentView: alert.message,
              color: alert.intent,
              severity: alert.intent,
              open: true,
              transition: alert.new,
              disablePortal: true,
              labels: model.labels,
              onOpen: () => {
                alert.new = false;
              },
              onClose: (m) => {
                model._alerts = model._alerts.filter((a) => m.id != `alert${a.position}`);
              }
            },
            alert.position
          );
        }) });
      }
    },
    messages: {
      "Alert.Success": async (p) => model.addAlert(p.message, "success"),
      "Alert.Information": async (p) => model.addAlert(p.message, "info"),
      "Alert.Warning": async (p) => model.addAlert(p.message, "warning"),
      "Alert.Error": async (p) => model.addAlert(p.message, "error")
    },
    View: () => {
      const { vertical, horizontal } = model.anchorOrigin;
      const containerStyle = {
        position: "fixed",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        zIndex: 1400,
        [vertical]: "24px"
      };
      if (horizontal === "center") {
        containerStyle.left = "50%";
        containerStyle.transform = "translateX(-50%)";
        containerStyle.alignItems = "center";
      } else {
        containerStyle[horizontal] = "24px";
        containerStyle.alignItems = horizontal === "left" ? "flex-start" : "flex-end";
      }
      const enterFrom = horizontal === "center" ? vertical : horizontal;
      return /* @__PURE__ */ jsx("div", { id: model.htmlId(), style: containerStyle, "data-enter-from": enterFrom, role: "status", "aria-live": "polite", "aria-atomic": "false", children: /* @__PURE__ */ jsx(model._alertView, {}) });
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const AppAlertManager = UECA.getFC(useAppAlertManager);
export {
  AppAlertManager,
  useAppAlertManager
};
//# sourceMappingURL=appAlertManager.js.map
