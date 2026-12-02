import { UIBaseModel, UIBaseParams, UIBaseStruct, NavItemModel, NavItemMode } from '../../../index';
import * as UECA from "ueca-react";
type NavItemExpandableStruct = UIBaseStruct<{
    props: {
        active: boolean;
        expanded: boolean;
        icon: React.ReactNode;
        text: string;
        mode: NavItemMode;
        subItems: NavItemModel[];
    };
    methods: {
        _ParentItemView: () => React.JSX.Element;
        _SubMenuView: () => React.JSX.Element;
    };
}>;
type NavItemExpandableParams = UIBaseParams<NavItemExpandableStruct>;
type NavItemExpandableModel = UIBaseModel<NavItemExpandableStruct>;
declare function useNavItemExpandable(params?: NavItemExpandableParams): NavItemExpandableModel;
declare const NavItemExpandable: (params: UECA.ComponentElementParams<NavItemExpandableStruct, UECA.BusMessages>) => UECA.ReactElement;
export { NavItemExpandableParams, NavItemExpandableModel, useNavItemExpandable, NavItemExpandable };
