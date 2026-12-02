import { AlertLabels, AppAlertManagerModel, AppBusyDisplayModel, AppDialogManagerModel, AppTooltipManagerModel, FileSelectorModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type AnchorOrigin = {
    vertical: "top" | "bottom";
    horizontal: "left" | "center" | "right";
};
type UecaServicesStruct = UIBaseStruct<{
    props: {
        alertAnchorOrigin: AnchorOrigin;
        alertLabels: Partial<AlertLabels>;
    };
    children: {
        dialogManager: AppDialogManagerModel;
        alertManager: AppAlertManagerModel;
        busyDisplay: AppBusyDisplayModel;
        tooltipManager: AppTooltipManagerModel;
        fileSelector: FileSelectorModel;
    };
}>;
type UecaServicesParams = UIBaseParams<UecaServicesStruct>;
type UecaServicesModel = UIBaseModel<UecaServicesStruct>;
declare function useUecaServices(params?: UecaServicesParams): UecaServicesModel;
declare const UecaServices: (params: UECA.ComponentElementParams<UecaServicesStruct, UECA.BusMessages>) => UECA.ReactElement;
export { UecaServicesParams, UecaServicesModel, useUecaServices, UecaServices };
