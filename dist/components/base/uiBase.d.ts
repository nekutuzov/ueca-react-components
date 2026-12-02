import { BaseModel, BaseParams, BaseStruct } from '../../index';
import * as UECA from "ueca-react";
type UIBasePartialStruct = BaseStruct<{
    props: {
        extent: {
            width?: number | string;
            height?: number | string;
        };
        zIndex: number;
    };
    methods: {
        /** @deprecated Nothing paints from the modal stack; overlays stack with acquireOverlayZ. Removed with the next line. */
        enterModalMode: () => void;
        /** @deprecated Nothing paints from the modal stack; overlays stack with acquireOverlayZ. Removed with the next line. */
        leaveModalMode: () => void;
        /** @deprecated Use isTopOverlayZ to ask which overlay is on top. Removed with the next line. */
        activeModalDialog: () => UIBaseModel;
    };
}>;
type UIBaseStruct<T extends UECA.GeneralComponentStruct> = UIBasePartialStruct & BaseStruct<T>;
type UIBaseParams<T extends UIBasePartialStruct = UIBaseStruct<UECA.GeneralComponentStruct>> = BaseParams<T>;
type UIBaseModel<T extends UIBasePartialStruct = UIBasePartialStruct> = BaseModel<T>;
declare function useUIBase<T extends UIBasePartialStruct>(extStruct: T, params?: UIBaseParams<T>): UIBaseModel<T>;
export { UIBaseStruct, UIBaseParams, UIBaseModel, useUIBase };
