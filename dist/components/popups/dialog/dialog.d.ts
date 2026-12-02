import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type DialogStruct = UIBaseStruct<{
    props: {
        open: boolean;
        titleView: React.ReactNode;
        contentView: React.ReactNode;
        actionView: React.ReactNode;
        fullScreen: boolean;
        fullWidth: boolean;
        maxWidth: "xs" | "sm" | "md" | "lg" | "xl" | false;
        hidden: boolean;
        backdropClose: boolean;
        _z: number;
        __returnFocus: HTMLElement;
        __focusPending: boolean;
    };
    events: {
        onOpen: (source: DialogModel) => UECA.MaybePromise;
        onClose: (source: DialogModel) => UECA.MaybePromise;
    };
}>;
type DialogParams = UIBaseParams<DialogStruct>;
type DialogModel = UIBaseModel<DialogStruct>;
declare function useDialog(params?: DialogParams): DialogModel;
declare const Dialog: (params: UECA.ComponentElementParams<DialogStruct, UECA.BusMessages>) => UECA.ReactElement;
export { DialogModel, DialogParams, useDialog, Dialog };
