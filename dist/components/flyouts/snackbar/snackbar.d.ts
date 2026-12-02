import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type SnackbarStruct = UIBaseStruct<{
    props: {
        open: boolean;
        contentView: React.ReactNode;
        messageView: React.ReactNode;
        actionView: React.ReactNode;
        anchorOrigin: {
            vertical: "top" | "bottom";
            horizontal: "left" | "center" | "right";
        };
        transition: boolean;
        simple: boolean;
        closeReasons: {
            timeout?: boolean;
            clickaway?: boolean;
            escapeKeyDown?: boolean;
        };
        disablePortal: boolean;
        role: "status" | "alert";
        __hideTimer: number;
        __openRaised: boolean;
        _shown: boolean;
        __revealTimer: number;
    };
    events: {
        onOpen: (source: SnackbarModel) => UECA.MaybePromise;
        onClose: (source: SnackbarModel) => UECA.MaybePromise;
    };
}>;
type SnackbarParams = UIBaseParams<SnackbarStruct>;
type SnackbarModel = UIBaseModel<SnackbarStruct>;
declare function useSnackbar(params?: SnackbarParams): SnackbarModel;
declare const Snackbar: (params: UECA.ComponentElementParams<SnackbarStruct, UECA.BusMessages>) => UECA.ReactElement;
export { SnackbarModel, SnackbarParams, useSnackbar, Snackbar };
