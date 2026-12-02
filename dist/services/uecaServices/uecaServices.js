import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useFileSelector } from "../../components/misc/fileSelector/fileSelector.js";
import { useAppTooltipManager } from "../appTooltipManager/appTooltipManager.js";
import { useAppBusyDisplay } from "../appBusyDisplay/appBusyDisplay.js";
import { useAppAlertManager } from "../appAlertManager/appAlertManager.js";
import { useAppDialogManager } from "../appDialogManager/appDialogManager.js";
import { useUIBase } from "../../components/base/uiBase.js";
import { AbortExecutionException } from "../../foundation/utils.js";
function useUecaServices(params) {
  const struct = {
    props: {
      id: useUecaServices.name,
      alertAnchorOrigin: { vertical: "top", horizontal: "right" },
      alertLabels: void 0
    },
    children: {
      dialogManager: useAppDialogManager(),
      alertManager: useAppAlertManager({
        anchorOrigin: () => model.alertAnchorOrigin,
        labels: () => model.alertLabels
      }),
      busyDisplay: useAppBusyDisplay(),
      tooltipManager: useAppTooltipManager(),
      fileSelector: useFileSelector()
    },
    messages: {
      "App.SelectFiles": async (p) => await model.fileSelector.select(p.fileMask, p.multiselect),
      // Not awaited: the dialog answers only once the reader closes it, and the code that
      // reported the error must not wait for that. Its own failure is logged rather than left
      // as a rejection nobody holds: this is the end of the line for an error, and an
      // unhandled rejection would come back here through the app's error handler.
      "App.UnhandledException": async (error) => {
        if (error instanceof AbortExecutionException) {
          return;
        }
        model.bus.unicast("Dialog.Exception", { error }).catch((failure) => {
          console.error("The exception dialog failed:", failure, "while reporting:", error);
        });
      }
    },
    View: () => /* @__PURE__ */ jsxs("div", { id: model.htmlId(), style: { display: "contents" }, children: [
      /* @__PURE__ */ jsx(model.busyDisplay.View, {}),
      /* @__PURE__ */ jsx(model.dialogManager.View, {}),
      /* @__PURE__ */ jsx(model.alertManager.View, {}),
      /* @__PURE__ */ jsx(model.tooltipManager.View, {}),
      /* @__PURE__ */ jsx(model.fileSelector.View, {})
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
}
const UecaServices = UECA.getFC(useUecaServices);
export {
  UecaServices,
  useUecaServices
};
//# sourceMappingURL=uecaServices.js.map
