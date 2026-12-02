import { EditBaseModel, EditBaseParams, EditBaseStruct, TabsContainerModel } from '../../../index';
import * as UECA from "ueca-react";
type TabIconPosition = "top" | "bottom" | "start" | "end";
type TabStruct = EditBaseStruct<{
    props: {
        container: TabsContainerModel;
        tabId: string;
        selected: boolean;
        contentView: React.ReactNode;
        visible: boolean;
        labelView: React.ReactNode;
        disabled: boolean;
        iconView: React.ReactNode;
        iconPosition: TabIconPosition;
        wrapped: boolean;
    };
    methods: {
        getTabId: () => string;
    };
    events: {
        onClick: (source: TabModel) => UECA.MaybePromise;
    };
}>;
type TabParams = EditBaseParams<TabStruct>;
type TabModel = EditBaseModel<TabStruct>;
declare function useTab(params?: TabParams): TabModel;
declare const Tab: (params: UECA.ComponentElementParams<TabStruct, UECA.BusMessages>) => UECA.ReactElement;
export { TabModel, TabParams, TabIconPosition, useTab, Tab };
