import { NavLinkModel, UIBaseModel, UIBaseParams, UIBaseStruct, RegisteredRoute } from '../../../index';
import * as UECA from "ueca-react";
type NavItemMode = "icon-only" | "text-only" | "icon-text";
type NavItemStruct = UIBaseStruct<{
    props: {
        active: boolean;
        route: RegisteredRoute;
        disabled: boolean;
        newTab: boolean;
        icon: React.ReactNode;
        text: string;
        mode: NavItemMode;
    };
    children: {
        navLink: NavLinkModel;
    };
    events: {
        onClick: (source: NavItemModel) => UECA.MaybePromise;
    };
    methods: {
        _linkView: () => React.JSX.Element;
    };
}>;
type NavItemParams = UIBaseParams<NavItemStruct>;
type NavItemModel = UIBaseModel<NavItemStruct>;
declare function useNavItem(params?: NavItemParams): NavItemModel;
declare const NavItem: (params: UECA.ComponentElementParams<NavItemStruct, UECA.BusMessages>) => UECA.ReactElement;
export { NavItemParams, NavItemModel, NavItemMode, useNavItem, NavItem };
