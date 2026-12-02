import { ButtonModel, DrawerModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type DrawerAnchor = "left" | "top" | "right" | "bottom";
type DrawerSeverity = "success" | "info" | "warning" | "error" | "none";
type AlertDrawerStruct = UIBaseStruct<{
    props: {
        anchor: DrawerAnchor;
        contentView: React.ReactNode;
        customActionView: React.ReactNode;
        open: boolean;
        severity?: DrawerSeverity;
        titleView: React.ReactNode;
        width?: number | string;
        buttons: {
            ok?: boolean;
            cancel?: boolean;
            okCancel?: boolean;
        };
        closeResult: boolean | string;
    };
    children: {
        drawer: DrawerModel;
        okButton: ButtonModel;
        cancelButton: ButtonModel;
    };
    events: {
        onOpen: (source: AlertDrawerModel) => UECA.MaybePromise;
        onClose: (result: boolean | string, source: AlertDrawerModel) => UECA.MaybePromise;
    };
}>;
type AlertDrawerParams = UIBaseParams<AlertDrawerStruct>;
type AlertDrawerModel = UIBaseModel<AlertDrawerStruct>;
declare function useAlertDrawer(params?: AlertDrawerParams): AlertDrawerModel;
declare const AlertDrawer: (params: UECA.ComponentElementParams<AlertDrawerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AlertDrawerModel, AlertDrawerParams, DrawerAnchor, DrawerSeverity, useAlertDrawer, AlertDrawer };
