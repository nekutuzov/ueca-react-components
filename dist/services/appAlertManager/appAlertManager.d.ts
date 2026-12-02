import { AlertLabels, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type Intent = "success" | "info" | "warning" | "error";
type AppAlertManagerStruct = UIBaseStruct<{
    props: {
        anchorOrigin: {
            vertical: "top" | "bottom";
            horizontal: "left" | "center" | "right";
        };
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
declare function useAppAlertManager(params?: AppAlertManagerParams): AppAlertManagerModel;
declare const AppAlertManager: (params: UECA.ComponentElementParams<AppAlertManagerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { Intent, AppAlertManagerParams, AppAlertManagerModel, useAppAlertManager, AppAlertManager };
