import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type AlertLabels = Record<"success" | "info" | "warning" | "error", string>;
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
declare function useAlert(params?: AlertParams): AlertModel;
declare const Alert: (params: UECA.ComponentElementParams<AlertStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AlertLabels, AlertModel, AlertParams, useAlert, Alert };
