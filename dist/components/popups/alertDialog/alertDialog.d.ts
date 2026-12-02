import { AlertDrawerModel, ButtonModel, DialogModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type AlertDialogStruct = UIBaseStruct<{
    props: {
        contentView: React.ReactNode;
        customActionView: React.ReactNode;
        detailsOpen: boolean;
        detailsView: React.ReactNode;
        open: boolean;
        severity?: "success" | "info" | "warning" | "error";
        titleView: React.ReactNode;
        detailsTitleView: React.ReactNode;
        buttons: {
            ok?: boolean;
            cancel?: boolean;
            okCancel?: boolean;
            yesNo?: boolean;
            details?: boolean;
        };
        closeResult: boolean | string;
    };
    children: {
        dialog: DialogModel;
        okButton: ButtonModel;
        cancelButton: ButtonModel;
        noButton: ButtonModel;
        yesButton: ButtonModel;
        detailsButton: ButtonModel;
        detailsDrawer: AlertDrawerModel;
    };
    events: {
        onOpen: (source: AlertDialogModel) => UECA.MaybePromise;
        onClose: (result: boolean | string, source: AlertDialogModel) => UECA.MaybePromise;
    };
    methods: {
        closeWith: (result: boolean | string) => void;
    };
}>;
type AlertDialogParams = UIBaseParams<AlertDialogStruct>;
type AlertDialogModel = UIBaseModel<AlertDialogStruct>;
declare function useAlertDialog(params?: AlertDialogParams): AlertDialogModel;
declare const AlertDialog: (params: UECA.ComponentElementParams<AlertDialogStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AlertDialogModel, AlertDialogParams, useAlertDialog, AlertDialog };
