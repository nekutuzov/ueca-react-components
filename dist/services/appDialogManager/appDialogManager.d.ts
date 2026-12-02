import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../index';
import * as UECA from "ueca-react";
type AppDialogManagerStruct = UIBaseStruct<{
    props: {
        _openDialogs: UECA.ReactElement[];
        _dialogClosers: ((result: DialogResult) => void)[];
        __dialogCount: number;
    };
}>;
type AppDialogManagerParams = UIBaseParams<AppDialogManagerStruct>;
type AppDialogManagerModel = UIBaseModel<AppDialogManagerStruct>;
type DialogResult = boolean | string;
declare function useAppDialogManager(params?: AppDialogManagerParams): AppDialogManagerModel;
declare const AppDialogManager: (params: UECA.ComponentElementParams<AppDialogManagerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { AppDialogManagerParams, AppDialogManagerModel, useAppDialogManager, AppDialogManager };
