import { jsx, Fragment, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useUIBase } from "../../components/base/uiBase.js";
import { AlertDialog } from "../../components/popups/alertDialog/alertDialog.js";
import { DetailedError } from "../../foundation/utils.js";
import { Button } from "../../components/buttons/button/button.js";
function useAppDialogManager(params) {
  const struct = {
    props: {
      id: useAppDialogManager.name,
      _openDialogs: [],
      _dialogClosers: [],
      __dialogCount: 0
    },
    messages: {
      "Dialog.Information": async (p) => {
        await _openDialog("information", p.title, p.message);
      },
      "Dialog.Warning": async (p) => {
        await _openDialog("warning", p.title, p.message, p.details);
      },
      "Dialog.Error": async (p) => {
        await _openDialog("error", p.title, p.message, p.details);
      },
      "Dialog.Exception": async (p) => {
        await _openExceptionDialog(p.title, p.error);
      },
      // Only a yes is true: No, Cancel, the × and Dialog.Close are all false.
      "Dialog.Confirmation": async (p) => {
        return await _openDialog("confirmation", p.title, p.message) === true;
      },
      "Dialog.ActionConfirmation": async (p) => {
        return await _openDialog("action", p.title, p.message, void 0, p.action) === true;
      },
      // Generic content dialog: arbitrary JSX content + title, OK/Cancel → boolean. Reuses the
      // same AlertDialog path (correct × behavior, modal focus, theming) — no bespoke dialog.
      "Dialog.Custom": async (p) => {
        return await _openDialog("custom", p.title, p.content, void 0, p.okText) === true;
      },
      // A choice's value, or undefined for every way out that chose nothing.
      "Dialog.Choice": async (p) => {
        const answer = await _openDialog("choice", p.title, p.message, void 0, void 0, { choices: p.choices, cancelText: p.cancelText });
        return typeof answer === "string" ? answer : void 0;
      },
      "Dialog.Close": async () => {
        _closeTopDialog();
      }
    },
    View: () => /* @__PURE__ */ jsx(Fragment, { children: model._openDialogs[model._openDialogs.length - 1] })
  };
  const model = useUIBase(struct, params);
  return model;
  async function _openDialog(_kind, title, message, details, action, choice) {
    let onDialogClose;
    let closeFromCode;
    let dialog;
    const promise = new Promise((resolve) => {
      const settle = (result) => {
        resolve(result);
        model._openDialogs.pop();
        model._dialogClosers.pop();
        if (!model._openDialogs.length) {
          model.bus.unicast("BusyDisplay.SetVisibility", true);
        }
      };
      onDialogClose = (result) => {
        settle(result);
      };
      closeFromCode = settle;
    });
    const severity = _getSeverity(_kind);
    const newDialog = /* @__PURE__ */ jsx(
      AlertDialog,
      {
        cacheable: false,
        id: "activeDialog",
        titleView: title,
        contentView: message,
        detailsView: details,
        severity,
        buttons: _buttons(_kind),
        customActionView: choice && _choiceButtons(choice, (result) => dialog.closeWith(result)),
        open: true,
        init: (m) => {
          dialog = m;
          if (action) {
            m.okButton.contentView = action;
          }
          if (_kind === "action") {
            m.okButton.color = "error.main";
          } else {
            m.okButton.color = "primary.main";
          }
        },
        onClose: onDialogClose
      },
      ++model.__dialogCount
    );
    await model.bus.unicast("BusyDisplay.SetVisibility", false);
    model._openDialogs.push(newDialog);
    model._dialogClosers.push(closeFromCode);
    return promise;
  }
  function _closeTopDialog() {
    model._dialogClosers[model._dialogClosers.length - 1]?.(false);
  }
  async function _openExceptionDialog(title, error) {
    title = title || (error instanceof DetailedError ? error.name : "") || "Error";
    const message = error.message ? error.message : "An error has occurred.";
    let details = error.details;
    details = details ? `${message}

${details}` : message;
    details = error.stack ? `${details}

Call Stack:
${error.stack}` : details;
    await _openDialog("error", title, message, details);
  }
  function _buttons(kind) {
    switch (kind) {
      case "information":
      case "notification":
      case "choice":
        return {};
      case "warning":
      case "error":
        return { details: true };
      case "confirmation":
        return { yesNo: true };
      case "action":
        return { okCancel: true };
      case "custom":
        return { ok: true };
    }
  }
  function _choiceButtons(choice, close) {
    return /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        Button,
        {
          id: "choice-cancel",
          contentView: choice.cancelText ?? "Cancel",
          variant: "outlined",
          size: "xsmall",
          onClick: () => close(false)
        }
      ),
      choice.choices.map((option, index) => /* @__PURE__ */ jsx(
        Button,
        {
          id: `choice-${index}`,
          contentView: option.label,
          variant: "outlined",
          size: "xsmall",
          color: option.danger ? "error.main" : "primary.main",
          onClick: () => close(option.value)
        },
        index
      ))
    ] });
  }
  function _getSeverity(kind) {
    switch (kind) {
      case "information":
        return "info";
      case "warning":
      case "confirmation":
      case "action":
        return "warning";
      case "error":
        return "error";
      default:
        return void 0;
    }
  }
}
const AppDialogManager = UECA.getFC(useAppDialogManager);
export {
  AppDialogManager,
  useAppDialogManager
};
//# sourceMappingURL=appDialogManager.js.map
