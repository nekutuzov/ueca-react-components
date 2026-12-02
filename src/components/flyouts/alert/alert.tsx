import * as UECA from "ueca-react";
import { CloseIconButton, SeverityIcon, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase } from "ueca-react-components";
import "./alert.css";

// The word for each severity, which a screen reader hears before the message: the icon and the
// colour show the severity to the eye alone. For an app in another language; any left out keep their
// English default.
type AlertLabels = Record<"success" | "info" | "warning" | "error", string>;

const DEFAULT_LABELS: AlertLabels = {
    success: "Success",
    info: "Information",
    warning: "Warning",
    error: "Error"
};

type AlertStruct = UIBaseStruct<{
    props: {
        color: "success" | "info" | "warning" | "error";
        severity: "success" | "info" | "warning" | "error";
        variant: "filled" | "outlined" | "standard";
        children: React.ReactNode;
        labels: Partial<AlertLabels>;
    };

    events: {
        onClose: (source: AlertModel) => UECA.MaybePromise;
    };
}>;

type AlertParams = UIBaseParams<AlertStruct>;
type AlertModel = UIBaseModel<AlertStruct>;

function useAlert(params?: AlertParams): AlertModel {
    const struct: AlertStruct = {
        props: {
            id: useAlert.name,
            color: "info",
            severity: "info",
            variant: "standard",
            children: undefined,
            labels: undefined,
        },

        View: () => {
            return (
                <div
                    id={model.htmlId()}
                    className={`ueca-alert ueca-alert-${model.variant} ueca-alert-${model.severity}`}
                >
                    <div className="ueca-alert-icon">
                        <SeverityIcon severity={model.severity} />
                        <span className="ueca-alert-severity">{`${_severityLabel()}: `}</span>
                    </div>
                    <div className="ueca-alert-message">{model.children}</div>
                    {model.onClose && (
                        <div className="ueca-alert-action">
                            <CloseIconButton 
                                size="small" 
                                onClick={() => model.onClose?.(model)} 
                            />
                        </div>
                    )}
                </div>
            );
        }
    };

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    function _severityLabel(): string {
        return model.labels?.[model.severity] ?? DEFAULT_LABELS[model.severity];
    }
}

const Alert = UECA.getFC(useAlert);

export { AlertLabels, AlertModel, AlertParams, useAlert, Alert };
