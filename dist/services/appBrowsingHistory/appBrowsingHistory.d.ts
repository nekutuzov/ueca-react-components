import { BaseModel, BaseParams, BaseStruct, AnyRoute } from '../../index';
import * as UECA from "ueca-react";
type BrowsingAddressMode = "path" | "query";
type AppBrowsingHistoryStruct = BaseStruct<{
    props: {
        addressMode: BrowsingAddressMode;
        __activePath: string;
        __activeSection: string;
        __baseURL: string;
        appTitle: string;
        __pageTitle: string;
        __pageTitlePath: string;
        __currentHistoryIndex: number;
        __popstateHandler: (event: PopStateEvent) => void;
    };
    methods: {
        getActivePath: () => string;
        getActiveSection: () => string | undefined;
        syncWithBrowser: () => void;
        open: (route: AnyRoute | string, newTab?: boolean) => Promise<void>;
        replace: (route: AnyRoute | string) => Promise<void>;
    };
}>;
type AppBrowsingHistoryParams = BaseParams<AppBrowsingHistoryStruct>;
type AppBrowsingHistoryModel = BaseModel<AppBrowsingHistoryStruct>;
declare function useAppBrowsingHistory(params?: AppBrowsingHistoryParams): AppBrowsingHistoryModel;
declare const AppBrowsingHistory: (params: UECA.ComponentElementParams<AppBrowsingHistoryStruct, UECA.BusMessages>) => UECA.ReactElement;
export { BrowsingAddressMode, AppBrowsingHistoryParams, AppBrowsingHistoryModel, useAppBrowsingHistory, AppBrowsingHistory };
