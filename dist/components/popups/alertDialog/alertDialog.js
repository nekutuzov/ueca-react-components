import { jsxs, Fragment, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                */
import { useAlertDrawer } from "../../flyouts/alertDrawer/alertDrawer.js";
import { useButton } from "../../buttons/button/button.js";
import { useDialog } from "../dialog/dialog.js";
import { useUIBase } from "../../base/uiBase.js";
import { Row } from "../../layout/row.js";
import { SeverityIcon } from "../../misc/severityIcon/severityIcon.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function useAlertDialog(params) {
  const struct = {
    props: {
      id: useAlertDialog.name,
      buttons: { cancel: true },
      contentView: void 0,
      // The details panel's own state, read and written through. A plain prop connected to
      // nothing, it could not put the panel away on close: the panel outlived its dialog, and
      // the dialog came back hidden behind it the next time it opened.
      detailsOpen: UECA.bind(() => model.detailsDrawer, "open"),
      detailsView: void 0,
      open: false,
      severity: void 0,
      titleView: void 0,
      // Left unset, the details panel names itself after the severity (_detailsTitle).
      detailsTitleView: void 0,
      closeResult: void 0
    },
    children: {
      dialog: useDialog({
        titleView: () => {
          const sevColor = _severityColor();
          return /* @__PURE__ */ jsxs(Row, { spacing: "small", verticalAlign: "center", children: [
            model.severity && /* @__PURE__ */ jsx("span", { className: "ueca-alert-dialog-icon", children: /* @__PURE__ */ jsx(SeverityIcon, { severity: model.severity, size: 24, color: sevColor }) }),
            /* @__PURE__ */ jsx(
              "span",
              {
                className: "ueca-alert-dialog-title",
                style: sevColor ? { "--ueca-alert-severity": sevColor } : void 0,
                children: model.titleView
              }
            )
          ] });
        },
        contentView: () => model.contentView,
        // "Show details" sits left, the answers right. The left slot keeps its wrapper even
        // when the details button is hidden: a View that renders nothing leaves
        // spaceBetween with a single child, which then lands on the LEFT — which is how
        // every Yes/No pair ended up in the wrong corner.
        actionView: () => /* @__PURE__ */ jsxs(Row, { horizontalAlign: "spaceBetween", spacing: "default", children: [
          /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(model.detailsButton.View, { render: !!model.buttons?.details && !!model.detailsView }) }),
          /* @__PURE__ */ jsxs(Row, { spacing: "default", children: [
            model.customActionView,
            /* @__PURE__ */ jsx(model.cancelButton.View, { render: !!(model.buttons?.cancel || model.buttons?.okCancel) }),
            /* @__PURE__ */ jsx(model.okButton.View, { render: !!(model.buttons?.ok || model.buttons?.okCancel) }),
            /* @__PURE__ */ jsx(model.noButton.View, { render: !!model.buttons?.yesNo }),
            /* @__PURE__ */ jsx(model.yesButton.View, { render: !!model.buttons?.yesNo })
          ] })
        ] }),
        fullWidth: true,
        // Stand aside while the details panel is up — it is the same message, continued.
        // Hidden rather than closed: closing would settle the caller's promise and the
        // panel's Cancel would have nothing to come back to.
        hidden: () => model.detailsDrawer.open,
        open: UECA.bind(() => model, "open"),
        // Async, and awaiting the owner's handlers: the Dialog runs its own through asyncSafe,
        // so a failure in the owner's reaches the app's error dialog. Called without await,
        // its promise was dropped here and a failure was an unhandled rejection.
        onOpen: async () => {
          model.closeResult = void 0;
          model.enterModalMode();
          await model.onOpen?.(model);
        },
        onClose: async () => {
          try {
            model.detailsOpen = false;
            await model.onClose?.(model.closeResult, model);
          } finally {
            model.leaveModalMode();
          }
        }
      }),
      // Every answer wears the same chip — outlined, and on the 24px rung, which is a step
      // below the screen toolbar's buttons. All of them are outlined, so the box never sorts
      // its answers by weight.
      okButton: useButton({
        contentView: "OK",
        variant: "outlined",
        size: "xsmall",
        onClick: () => model.closeWith(true)
      }),
      cancelButton: useButton({
        contentView: "Cancel",
        variant: "outlined",
        size: "xsmall",
        onClick: () => model.closeWith(false)
      }),
      noButton: useButton({
        contentView: "No",
        variant: "outlined",
        size: "xsmall",
        onClick: () => model.closeWith(false)
      }),
      yesButton: useButton({
        contentView: "Yes",
        variant: "outlined",
        size: "xsmall",
        onClick: () => model.closeWith(true)
      }),
      detailsButton: useButton({
        contentView: "Show details",
        variant: "outlined",
        size: "xsmall",
        onClick: () => {
          model.detailsDrawer.open = true;
        }
      }),
      // The details panel carries no glyph of its own — the dialog behind it already showed
      // one — so the severity reaches it as the heading's colour instead.
      detailsDrawer: useAlertDrawer({
        titleView: () => /* @__PURE__ */ jsx(
          "span",
          {
            className: "ueca-alert-details-title",
            style: _severityColor() ? { "--ueca-alert-severity": _severityColor() } : void 0,
            children: model.detailsTitleView ?? _detailsTitle()
          }
        ),
        contentView: () => _detailsContentView(),
        // Two thirds of the viewport — the width a stack trace needs when it is rendered
        // without wrapping.
        width: "65%"
      })
    },
    methods: {
      closeWith: (result) => {
        model.closeResult = result;
        model.open = false;
      }
    },
    // Removed while still open — AppDialogManager's Dialog.Close retires a dialog that way — the
    // dialog never closes, and leaving modal mode happened only on close: the entry stayed on
    // the modal stack for the session. Leaving is idempotent.
    unmount: () => {
      model.leaveModalMode();
    },
    View: () => /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(model.dialog.View, {}),
      /* @__PURE__ */ jsx(model.detailsDrawer.View, {})
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _severityColor() {
    if (!model.severity) {
      return void 0;
    }
    return resolvePaletteColor(`${model.severity}.main`);
  }
  function _detailsTitle() {
    switch (model.severity) {
      case "error":
        return "Error Details";
      case "warning":
        return "Warning Details";
      default:
        return "Message Details";
    }
  }
  function _detailsContentView() {
    if (typeof model.detailsView !== "string") {
      return model.detailsView;
    }
    return /* @__PURE__ */ jsx("pre", { className: "ueca-alert-dialog-details", children: model.detailsView });
  }
}
const AlertDialog = UECA.getFC(useAlertDialog);
export {
  AlertDialog,
  useAlertDialog
};
//# sourceMappingURL=alertDialog.js.map
