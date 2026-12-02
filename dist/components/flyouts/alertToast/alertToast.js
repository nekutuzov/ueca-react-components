import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useSnackbar } from "../snackbar/snackbar.js";
import { useUIBase } from "../../base/uiBase.js";
import { Alert } from "../alert/alert.js";
function useAlertToast(params) {
  const struct = {
    props: {
      id: useAlertToast.name,
      open: false,
      contentView: void 0,
      transition: true,
      severity: "info",
      color: void 0,
      anchorOrigin: void 0,
      disablePortal: false,
      labels: void 0
    },
    children: {
      snackbar: useSnackbar({
        contentView: () => /* @__PURE__ */ jsx(
          Alert,
          {
            variant: "filled",
            color: model.color,
            severity: model.severity,
            children: model.contentView,
            labels: model.labels,
            onClose: () => {
              model.open = false;
            }
          }
        ),
        open: UECA.bind(() => model, "open"),
        anchorOrigin: () => model.anchorOrigin,
        simple: () => !model.anchorOrigin,
        transition: () => model.transition,
        disablePortal: () => model.disablePortal,
        // An error interrupts the reader; anything else waits its turn.
        role: () => model.severity === "error" ? "alert" : "status",
        closeReasons: { timeout: true },
        onOpen: async () => {
          await model.onOpen?.(model);
        },
        onClose: async () => {
          await model.onClose?.(model);
        }
      })
    },
    View: () => /* @__PURE__ */ jsx(model.snackbar.View, {})
  };
  const model = useUIBase(struct, params);
  return model;
}
const AlertToast = UECA.getFC(useAlertToast);
export {
  AlertToast,
  useAlertToast
};
//# sourceMappingURL=alertToast.js.map
