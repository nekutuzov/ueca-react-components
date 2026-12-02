import * as UECA from "ueca-react";
import { AlertDialog, AlertDialogModel, Button, DialogChoice, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase, DetailedError } from "ueca-react-components";


type AppDialogManagerStruct = UIBaseStruct<{
    props: {
        _openDialogs: UECA.ReactElement[];
        // Parallel to _openDialogs: the resolver of each open dialog, so Dialog.Close can settle
        // the topmost one from code. Pushed and popped together with the view.
        _dialogClosers: ((result: DialogResult) => void)[];
        // Numbers each dialog, for the React key that gives it a model of its own.
        __dialogCount: number;
    }
}>;

type AppDialogManagerParams = UIBaseParams<AppDialogManagerStruct>;
type AppDialogManagerModel = UIBaseModel<AppDialogManagerStruct>;

type DialogKind = "notification" | "information" | "warning" | "error" | "confirmation" | "action" | "custom" | "choice";

// What a dialog settles with, as its answer reported it: true or false for the yes/no kinds, a
// choice's value for a Dialog.Choice, undefined for the ×. Each message reads it its own way.
type DialogResult = boolean | string;

// A Dialog.Choice's answers, drawn in the AlertDialog's customActionView.
type ChoiceAnswers = { choices: DialogChoice[]; cancelText?: string };

function useAppDialogManager(params?: AppDialogManagerParams): AppDialogManagerModel {
    const struct: AppDialogManagerStruct = {
        props: {
            id: useAppDialogManager.name,
            _openDialogs: [],
            _dialogClosers: [],
            __dialogCount: 0
        },

        messages: {
            "Dialog.Information": async (p) => { await _openDialog("information", p.title, p.message); },
            "Dialog.Warning": async (p) => { await _openDialog("warning", p.title, p.message, p.details); },
            "Dialog.Error": async (p) => { await _openDialog("error", p.title, p.message, p.details); },
            "Dialog.Exception": async (p) => { await _openExceptionDialog(p.title, p.error); },
            // Only a yes is true: No, Cancel, the × and Dialog.Close are all false.
            "Dialog.Confirmation": async (p) => { return await _openDialog("confirmation", p.title, p.message) === true; },
            "Dialog.ActionConfirmation": async (p) => { return await _openDialog("action", p.title, p.message, undefined, p.action) === true; },
            // Generic content dialog: arbitrary JSX content + title, OK/Cancel → boolean. Reuses the
            // same AlertDialog path (correct × behavior, modal focus, theming) — no bespoke dialog.
            "Dialog.Custom": async (p) => { return await _openDialog("custom", p.title, p.content, undefined, p.okText) === true; },
            // A choice's value, or undefined for every way out that chose nothing.
            "Dialog.Choice": async (p) => {
                const answer = await _openDialog("choice", p.title, p.message, undefined, undefined, { choices: p.choices, cancelText: p.cancelText });
                return typeof answer === "string" ? answer : undefined;
            },
            "Dialog.Close": async () => { _closeTopDialog(); },
        },

        View: () => <>{model._openDialogs[model._openDialogs.length - 1]}</>
    }

    const model = useUIBase(struct, params);
    return model;

    // Private methods  
    async function _openDialog(
        _kind: DialogKind, title: React.ReactNode, message: React.ReactNode, details?: React.ReactNode, action?: string, choice?: ChoiceAnswers
    ): Promise<DialogResult> {
        let onDialogClose: AlertDialogModel["onClose"];
        let closeFromCode: (result: DialogResult) => void;
        // The dialog's model, for the choice buttons to close it with their value. Set at init,
        // which runs before anything can be clicked.
        let dialog: AlertDialogModel;

        const promise = new Promise<DialogResult>((resolve) => {
            const settle = (result: DialogResult) => {
                resolve(result);
                model._openDialogs.pop();
                model._dialogClosers.pop();
                // Only once no dialog is left. The spinner covers every dialog, so restored while
                // a dialog beneath was still up, it kept the app busy over a question nobody could
                // then answer.
                if (!model._openDialogs.length) {
                    model.bus.unicast("BusyDisplay.SetVisibility", true);
                }
            };
            onDialogClose = (result) => { settle(result); };
            closeFromCode = settle;
        });

        const severity = _getSeverity(_kind);

        // Every dialog shows as "activeDialog", so the key and cacheable={false} are what give each
        // one a model of its own. Sharing one, a nested dialog took over the model of the dialog
        // beneath it, whose `init` — the OK button's verb and colour — never ran again, and the
        // nested dialog wore the other's button. Uncached, a dialog brought back when the one above
        // it closes starts from its own parameters again.
        const newDialog = (
            <AlertDialog
                key={++model.__dialogCount}
                cacheable={false}
                id={"activeDialog"}
                titleView={title}
                contentView={message}
                detailsView={details}
                severity={severity}
                buttons={_buttons(_kind)}
                customActionView={choice && _choiceButtons(choice, (result) => dialog.closeWith(result))}
                open={true}
                init={(m) => {
                    dialog = m;
                    if (action) {
                        m.okButton.contentView = action;
                    }
                    if (_kind === "action") {
                        m.okButton.color = "error.main";
                    } else {
                        m.okButton.color = "primary.main";
                    }
                }}
                onClose={onDialogClose}
            />
        );

        await model.bus.unicast("BusyDisplay.SetVisibility", false);
        model._openDialogs.push(newDialog);
        model._dialogClosers.push(closeFromCode);

        return promise;
    }

    function _closeTopDialog() {
        // Settles as "cancelled", which is what every caller already handles for the × button.
        model._dialogClosers[model._dialogClosers.length - 1]?.(false);
    }

    // Titled by the sender, or else by a DetailedError's own name: its constructor takes the name
    // first ("Request Failed", "Connection Error"), and the dialog read "Error" over every one of them.
    async function _openExceptionDialog(title: string, error: Error) {
        title = title || (error instanceof DetailedError ? error.name : "") || "Error";
        const message = error.message ? error.message : "An error has occurred.";
        let details = (error as DetailedError).details;
        details = details ? `${message}\n\n${details}` : message;
        details = error.stack ? `${details}\n\nCall Stack:\n${error.stack}` : details;
        await _openDialog("error", title, message, details);
    }

    // Which buttons a dialog gets, by kind — varied rather than showing Cancel/OK on everything:
    //
    //   information            nothing but the × — it is an acknowledgement, not a choice
    //   warning / error        "Show details" when there ARE details, and the × otherwise
    //   confirmation           No / Yes — a question, so the answers are yes and no
    //   action                 Cancel + the action's own verb, tinted danger
    //   custom                 the action's verb alone; the × is the way out
    //   choice                 none of its own: Cancel and the choices are drawn by _choiceButtons
    //
    // Every kind still resolves through the ×, which settles as cancelled, so no dialog is a dead end.
    function _buttons(kind: DialogKind): AlertDialogModel["buttons"] {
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

    // A Dialog.Choice's answers: Cancel first, then the choices in the order given, so the last one
    // sits rightmost, where OK sits in the other kinds. Each wears the chip the dialog's own answers
    // wear (outlined, extra small), tinted as Dialog.ActionConfirmation tints its pair: Cancel
    // plain, a choice in the accent, a dangerous one in the error colour. Only strings reach the
    // buttons, never the caller's choice objects.
    function _choiceButtons(choice: ChoiceAnswers, close: (result: DialogResult) => void): React.ReactNode {
        return <>
            <Button id={"choice-cancel"} contentView={choice.cancelText ?? "Cancel"} variant={"outlined"} size={"xsmall"}
                onClick={() => close(false)} />
            {choice.choices.map((option, index) => (
                <Button key={index} id={`choice-${index}`} contentView={option.label} variant={"outlined"} size={"xsmall"}
                    color={option.danger ? "error.main" : "primary.main"} onClick={() => close(option.value)} />
            ))}
        </>;
    }

    function _getSeverity(kind: DialogKind): "success" | "info" | "warning" | "error" | undefined {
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
                return undefined;
        }
    }
}

const AppDialogManager = UECA.getFC(useAppDialogManager);

export { AppDialogManagerParams, AppDialogManagerModel, useAppDialogManager, AppDialogManager }
