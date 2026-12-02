import { UIBaseModel, UIBaseParams, UIBaseStruct } from '../../../index';
import * as UECA from "ueca-react";
type DrawerStruct = UIBaseStruct<{
    props: {
        open: boolean;
        titleView: React.ReactNode;
        contentView: React.ReactNode;
        actionView: React.ReactNode;
        anchor: "left" | "top" | "right" | "bottom";
        variant: "permanent" | "persistent" | "temporary";
        width?: number | string;
        _z: number;
        __returnFocus: HTMLElement;
        __focusPending: boolean;
    };
    events: {
        onOpen: (source: DrawerModel) => UECA.MaybePromise;
        onClose: (source: DrawerModel) => UECA.MaybePromise;
    };
}>;
type DrawerParams = UIBaseParams<DrawerStruct>;
type DrawerModel = UIBaseModel<DrawerStruct>;
declare function useDrawer(params?: DrawerParams): DrawerModel;
declare const Drawer: (params: UECA.ComponentElementParams<DrawerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { DrawerModel, DrawerParams, useDrawer, Drawer };
