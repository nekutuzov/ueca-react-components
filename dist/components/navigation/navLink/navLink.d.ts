import { UIBaseModel, UIBaseParams, UIBaseStruct, RegisteredRoute, Palette } from '../../../index';
import * as UECA from "ueca-react";
type NavLinkUnderline = "none" | "hover" | "always";
type NavLinkStruct = UIBaseStruct<{
    props: {
        route: RegisteredRoute;
        title: string;
        color: Palette;
        underline: NavLinkUnderline;
        disabled: boolean;
        newTab: boolean;
        linkView: React.ReactNode;
        ariaLabel: string;
        _routeURL: string;
    };
    events: {
        beforeNavigate: (route: RegisteredRoute) => Promise<RegisteredRoute>;
        onClick: (source: NavLinkModel) => UECA.MaybePromise;
    };
    methods: {
        click: () => Promise<void>;
    };
}>;
type NavLinkParams = UIBaseParams<NavLinkStruct>;
type NavLinkModel = UIBaseModel<NavLinkStruct>;
declare function useNavLink(params?: NavLinkParams): NavLinkModel;
declare const NavLink: (params: UECA.ComponentElementParams<NavLinkStruct, UECA.BusMessages>) => UECA.ReactElement;
export { NavLinkModel, NavLinkParams, NavLinkUnderline, useNavLink, NavLink };
