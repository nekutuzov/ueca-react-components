import * as UECA from "ueca-react";
import { AlertLabels, AlertToast, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";

// What an alert is about; picks its colour and icon.
type Intent = "success" | "info" | "warning" | "error";

// AppAlertManager - Global toast notification manager
type AppAlertManagerStruct = UIBaseStruct<{
    props: {
        anchorOrigin: { vertical: "top" | "bottom"; horizontal: "left" | "center" | "right" };
        // The severity words a toast speaks before its message, for an app in another language.
        labels: Partial<AlertLabels>;
        _alerts: {
            message: React.ReactNode;
            intent: Intent;
            position: number;
            new: boolean;
        }[];
    };

    methods: {
        addAlert: (message: React.ReactNode, intent: Intent) => void;
        _alertView: () => UECA.ReactElement;
    };

    events: {
        onOpen: (source: AppAlertManagerModel) => UECA.MaybePromise;
        onClose: (source: AppAlertManagerModel) => UECA.MaybePromise;
    };
}>;

type AppAlertManagerParams = UIBaseParams<AppAlertManagerStruct>;
type AppAlertManagerModel = UIBaseModel<AppAlertManagerStruct>;

function useAppAlertManager(params?: AppAlertManagerParams): AppAlertManagerModel {
    const struct: AppAlertManagerStruct = {
        props: {
            id: useAppAlertManager.name,
            anchorOrigin: { vertical: "top", horizontal: "right" },
            labels: undefined,
            _alerts: []
        },

        methods: {
            addAlert: (message, intent) => {
                const lastAlert = model._alerts[model._alerts.length - 1];
                model._alerts.push({
                    message: message,
                    intent: intent,
                    position: lastAlert ? (lastAlert.position + 1) : 1,
                    new: true
                });
            },

            // The newest toast nearest the edge the stack hangs from: at a top anchor above the older
            // ones, where it had come in under them, at a bottom anchor below them.
            _alertView: () => {
                const alerts = model.anchorOrigin.vertical === "top" ? [...model._alerts].reverse() : model._alerts;
                return <>
                    {
                        alerts.map((alert) => {
                            return <AlertToast
                                id={`alert${alert.position}`}
                                key={alert.position}
                                contentView={alert.message}
                                color={alert.intent}
                                severity={alert.intent}
                                open
                                transition={alert.new}
                                disablePortal={true}
                                labels={model.labels}
                                onOpen={() => { alert.new = false; }}
                                onClose={(m) => { model._alerts = model._alerts.filter(a => m.id != `alert${a.position}`); }}
                            />
                        })
                    }
                </>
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
            const containerStyle: React.CSSProperties = {
                position: "fixed",
                display: "flex",
                flexDirection: "column",
                gap: "8px",
                zIndex: 1400,
                [vertical]: "24px"
            };

            // Handle horizontal positioning
            if (horizontal === "center") {
                containerStyle.left = "50%";
                containerStyle.transform = "translateX(-50%)";
                containerStyle.alignItems = "center";
            } else {
                containerStyle[horizontal] = "24px";
                containerStyle.alignItems = horizontal === "left" ? "flex-start" : "flex-end";
            }

            // Which way a toast comes in (snackbar.css): from the edge the stack hangs off, down from
            // the top or up from the bottom when it is centred, from its side otherwise. Every stacked
            // toast slid in from the right, a sideways swoop at a centred or a left anchor.
            const enterFrom = horizontal === "center" ? vertical : horizontal;

            // The stack is the live region, and it is drawn even while empty: a screen reader announces
            // what is added to a region it already knows, and a toast's own role="status" arrives with
            // the toast, too late to be heard by itself. Not atomic, so an arriving toast is read alone,
            // not with every toast still showing. An error toast is role="alert" (AlertToast), which is
            // announced as it appears, interrupting.
            return (
                <div id={model.htmlId()} style={containerStyle} data-enter-from={enterFrom} role="status" aria-live="polite" aria-atomic="false">
                    <model._alertView />
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;
}

const AppAlertManager = UECA.getFC(useAppAlertManager);

export { Intent, AppAlertManagerParams, AppAlertManagerModel, useAppAlertManager, AppAlertManager };
