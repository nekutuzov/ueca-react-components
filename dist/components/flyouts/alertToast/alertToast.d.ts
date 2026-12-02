import { AlertLabels, SnackbarModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type AlertToastStruct = UIBaseStruct<{
    props: {
        open: boolean;
        contentView: React.ReactNode;
        color: "success" | "info" | "warning" | "error";
        transition: boolean;
        severity: "success" | "info" | "warning" | "error";
        anchorOrigin: {
            vertical: "top" | "bottom";
            horizontal: "left" | "center" | "right";
        };
        disablePortal: boolean;
        labels: Partial<AlertLabels>;
    };
    children: {
        snackbar: SnackbarModel;
    };
    events: {
        onOpen: (source: AlertToastModel) => UECA.MaybePromise;
        onClose: (source: AlertToastModel) => UECA.MaybePromise;
    };
}>;
type AlertToastParams = UIBaseParams<AlertToastStruct>;
type AlertToastModel = UIBaseModel<AlertToastStruct>;
declare function useAlertToast(params?: AlertToastParams): AlertToastModel;
declare const AlertToast: (params: UECA.ComponentElementParams<AlertToastStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AlertToastParams, AlertToastModel, useAlertToast, AlertToast };
