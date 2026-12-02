import { UIBaseModel, UIBaseParams, UIBaseStruct, IconName } from '../../../index';
import * as UECA from "ueca-react";
type MenuItemStruct = UIBaseStruct<{
    props: {
        labelView: React.ReactNode;
        iconName: IconName;
        shortcut: string;
        disabled: boolean;
        danger: boolean;
        separatorBefore: boolean;
        __clicking: boolean;
    };
    events: {
        onClick: (source: MenuItemModel) => UECA.MaybePromise;
    };
}>;
type MenuItemParams = UIBaseParams<MenuItemStruct>;
type MenuItemModel = UIBaseModel<MenuItemStruct>;
declare function useMenuItem(params?: MenuItemParams): MenuItemModel;
declare const MenuItem: (params: UECA.ComponentElementParams<MenuItemStruct, UECA.BusMessages>) => UECA.ReactElement;
export { MenuItemModel, MenuItemParams, useMenuItem, MenuItem };
