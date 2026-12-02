import { EditBaseModel, EditBaseParams, EditBaseStruct, TabModel, TabParams } from '../../../index';
import { default as React } from 'react';
import * as UECA from "ueca-react";
type TabOrientation = "horizontal" | "vertical";
type TabVariant = "standard" | "scrollable" | "fullWidth";
type TabScrollButtons = "auto" | true | false;
type TabsContainerLabels = {
    scrollLeft: string;
    scrollRight: string;
    scrollUp: string;
    scrollDown: string;
};
type TabsContainerStruct = EditBaseStruct<{
    props: {
        tabs: TabModel[];
        tabsConfig: TabParams[];
        selectedTab: TabModel;
        selectedTabId: string;
        selectedTabIndex: number;
        orientation: TabOrientation;
        variant: TabVariant;
        scrollButtons: TabScrollButtons;
        centered: boolean;
        labels: Partial<TabsContainerLabels>;
        _hasOverflow: boolean;
        _defaultTabId: string;
        __scrollerRef: React.RefObject<HTMLDivElement>;
    };
    methods: {
        getTab: (tabId: string) => TabModel;
        getTabIndex: (tabId: string) => number;
        getTabStop: () => TabModel;
        panelHtmlId: () => string;
        scrollLeft: () => void;
        scrollRight: () => void;
        _checkOverflow: () => void;
        _tabsView: () => React.JSX.Element;
        _scrollBackwardView: () => React.JSX.Element;
        _scrollForwardView: () => React.JSX.Element;
    };
    events: {
        onChange: (source: TabsContainerModel) => UECA.MaybePromise;
    };
}>;
type TabsContainerParams = EditBaseParams<TabsContainerStruct>;
type TabsContainerModel = EditBaseModel<TabsContainerStruct>;
declare function useTabsContainer(params?: TabsContainerParams): TabsContainerModel;
declare const TabsContainer: (params: UECA.ComponentElementParams<TabsContainerStruct, UECA.BusMessages>) => UECA.ReactElement;
export { TabsContainerLabels, TabsContainerModel, TabsContainerParams, TabOrientation, TabVariant, TabScrollButtons, useTabsContainer, TabsContainer };
