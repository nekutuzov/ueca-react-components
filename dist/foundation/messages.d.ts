import { AnchorRect, Placement } from './overlayPosition';
import { RegisteredRoute, RegisteredStorageKey } from './register';
import { AnyRoute } from './routeTypes';
import { ThemeDescriptor, ThemeId, ThemeMode } from './theme';
import type * as UECA from "ueca-react";
type NoParamsNoReturn = UECA.EmptyObject;
type DialogChoice<T extends string = string> = {
    value: T;
    label: string;
    danger?: boolean;
};
type DialogMessage = {
    "Dialog.Information": {
        in: {
            title?: string;
            message: string;
        };
    };
    "Dialog.Warning": {
        in: {
            title?: string;
            message: string;
            details?: string;
        };
    };
    "Dialog.Error": {
        in: {
            title?: string;
            message: string;
            details?: string;
        };
    };
    "Dialog.Exception": {
        in: {
            title?: string;
            error: Error;
        };
    };
    "Dialog.Confirmation": {
        in: {
            title?: string;
            message: string;
        };
        out: boolean;
    };
    "Dialog.ActionConfirmation": {
        in: {
            title?: string;
            message: string;
            action: string;
        };
        out: boolean;
    };
    "Dialog.Custom": {
        in: {
            title?: React.ReactNode;
            content: React.ReactNode;
            okText?: string;
        };
        out: boolean;
    };
    "Dialog.Choice": {
        in: {
            title?: React.ReactNode;
            message: React.ReactNode;
            choices: DialogChoice[];
            cancelText?: string;
        };
        out: string | undefined;
    };
    "Dialog.Close": NoParamsNoReturn;
    "Alert.Information": {
        in: {
            message: React.ReactNode;
        };
    };
    "Alert.Success": {
        in: {
            message: React.ReactNode;
        };
    };
    "Alert.Error": {
        in: {
            message: React.ReactNode;
        };
    };
    "Alert.Warning": {
        in: {
            message: React.ReactNode;
        };
    };
};
type ServiceMessage = {
    "App.UnhandledException": {
        in: Error;
    };
    "BusyDisplay.Set": {
        in: boolean;
    };
    "BusyDisplay.Clear": NoParamsNoReturn;
    "BusyDisplay.SetVisibility": {
        in: boolean;
    };
    "App.Tooltip.Show": {
        in: {
            token: string;
            anchor: AnchorRect;
            contentView: React.ReactNode;
            placement?: Placement;
            delay?: number;
        };
    };
    "App.Tooltip.Hide": {
        in: {
            token: string;
        };
    };
    "App.Theme.GetMode": {
        out: ThemeMode;
    };
    "App.Theme.SetMode": {
        in: ThemeMode;
    };
    "App.Theme.GetTheme": {
        out: ThemeId;
    };
    "App.Theme.SetTheme": {
        in: ThemeId;
    };
    "App.Theme.ToggleTheme": {
        out: ThemeId;
    };
    "App.Theme.ListThemes": {
        out: ThemeDescriptor[];
    };
    "App.Theme.Changed": {
        in: {
            theme: ThemeId;
            mode: ThemeMode;
        };
    };
    "App.BrowsingHistory.GetActiveAddress": {
        out: {
            path: string;
            section?: string;
        };
    };
    "App.BrowsingHistory.Open": {
        in: {
            path: AnyRoute | string;
            newTab?: boolean;
        };
    };
    "App.BrowsingHistory.Replace": {
        in: {
            path: AnyRoute | string;
        };
    };
    "App.BrowsingHistory.OnNavigate": {
        in: {
            path: string;
            section?: string;
        };
        out: boolean;
    };
    "App.BrowsingHistory.ResolveRoute": {
        in: AnyRoute;
        out: string;
    };
    "App.BrowsingHistory.SetPageTitle": {
        in: string;
    };
    "App.Router.GetRoute": {
        out: RegisteredRoute;
    };
    "App.Router.GoToRoute": {
        in: RegisteredRoute;
        out: boolean;
    };
    "App.Router.SetRoute": {
        in: RegisteredRoute;
        out: boolean;
    };
    "App.Router.SetRouteParams": {
        in: {
            params?: Record<string, unknown>;
            patch?: boolean;
            section?: string;
        };
    };
    "App.Router.BeforeRouteChange": {
        in: RegisteredRoute;
        out: boolean;
    };
    "App.Router.AfterRouteChange": {
        in: RegisteredRoute;
    };
    "App.Router.OpenNewTab": {
        in: RegisteredRoute;
    };
    "App.Router.ResolveRoute": {
        in: RegisteredRoute;
        out: string;
    };
    "App.SelectFiles": {
        in: {
            fileMask?: string;
            multiselect?: boolean;
        };
        out: File[];
    };
    "App.LocalStorage.Read": {
        in: RegisteredStorageKey;
        out: string;
    };
    "App.LocalStorage.Write": {
        in: {
            key: RegisteredStorageKey;
            value: string;
        };
    };
    "App.LocalStorage.Clear": {
        in: RegisteredStorageKey;
    };
};
type UecaMessage = DialogMessage & ServiceMessage;
export type { UecaMessage, NoParamsNoReturn, DialogChoice };
