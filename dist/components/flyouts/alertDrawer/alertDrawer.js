import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useButton } from "../../buttons/button/button.js";
import { useDrawer } from "../drawer/drawer.js";
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { SeverityIcon } from "../../misc/severityIcon/severityIcon.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function useAlertDrawer(params) {
  const struct = {
    props: {
      id: useAlertDrawer.name,
      anchor: "right",
      buttons: { cancel: true },
      contentView: void 0,
      customActionView: void 0,
      open: false,
      severity: void 0,
      titleView: void 0,
      width: void 0,
      closeResult: false
    },
    children: {
      drawer: useDrawer({
        // No type of its own: the heading wears the Drawer's --ueca-drawer-title-* tokens like
        // every other drawer, which an inline font-size here used to override.
        titleView: () => /* @__PURE__ */ jsxs(Row, { spacing: "small", verticalAlign: "center", children: [
          model.severity && /* @__PURE__ */ jsx(SeverityIcon, { severity: model.severity, size: 24, color: _getSeverityColor() }),
          /* @__PURE__ */ jsx("span", { children: model.titleView })
        ] }),
        contentView: () => model.contentView,
        actionView: () => /* @__PURE__ */ jsxs(Row, { horizontalAlign: "right", spacing: "default", children: [
          model.customActionView,
          /* @__PURE__ */ jsx(model.cancelButton.View, { render: !!(model.buttons?.cancel || model.buttons?.okCancel) }),
          /* @__PURE__ */ jsx(model.okButton.View, { render: !!(model.buttons?.ok || model.buttons?.okCancel) })
        ] }),
        anchor: () => model.anchor,
        width: () => model.width,
        open: UECA.bind(() => model, "open"),
        onOpen: async () => {
          model.closeResult = false;
          model.enterModalMode();
          await model.onOpen?.(model);
        },
        // Awaited, as AlertDialog's are: the Drawer runs its own handlers through asyncSafe.
        onClose: async () => {
          try {
            await model.onClose?.(model.closeResult, model);
          } finally {
            model.leaveModalMode();
          }
        }
      }),
      // A panel footer's buttons sit on the 32px rung, as EditDrawer's do — one
      // above the dialog's answers, which are 24px.
      okButton: useButton({
        contentView: "OK",
        variant: "contained",
        size: "small",
        color: "primary.main",
        onClick: () => _close(true)
      }),
      cancelButton: useButton({
        contentView: "Cancel",
        variant: "outlined",
        size: "small",
        onClick: () => _close(false)
      })
    },
    // Removed while still open, the drawer never closes, and leaving modal mode happened only on
    // close — the entry stayed on the modal stack for the session. Leaving is idempotent.
    unmount: () => {
      model.leaveModalMode();
    },
    View: () => /* @__PURE__ */ jsx(model.drawer.View, {})
  };
  const model = useUIBase(struct, params);
  return model;
  function _close(result) {
    model.closeResult = result;
    model.open = false;
  }
  function _getSeverityColor() {
    if (!model.severity || model.severity == "none") {
      return void 0;
    }
    const colorMap = {
      success: "success.main",
      info: "info.main",
      warning: "warning.main",
      error: "error.main"
    };
    return resolvePaletteColor(colorMap[model.severity]);
  }
}
const AlertDrawer = UECA.getFC(useAlertDrawer);
export {
  AlertDrawer,
  useAlertDrawer
};
//# sourceMappingURL=alertDrawer.js.map
