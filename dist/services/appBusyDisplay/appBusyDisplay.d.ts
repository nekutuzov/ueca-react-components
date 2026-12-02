import { SpinnerModel, UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type AppBusyDisplayStruct = UIBaseStruct<{
    props: {
        _busySetCount: number;
        _visible: boolean;
    };
    children: {
        spinner: SpinnerModel;
    };
}>;
type AppBusyDisplayParams = UIBaseParams<AppBusyDisplayStruct>;
type AppBusyDisplayModel = UIBaseModel<AppBusyDisplayStruct>;
declare function useAppBusyDisplay(params?: AppBusyDisplayParams): AppBusyDisplayModel;
declare const AppBusyDisplay: (params: UECA.ComponentElementParams<AppBusyDisplayStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AppBusyDisplayParams, AppBusyDisplayModel, useAppBusyDisplay, AppBusyDisplay };
