import type * as UECA from "ueca-react";
import type { AnchorRect, Placement } from "./overlayPosition";
import type { RegisteredRoute, RegisteredStorageKey } from "./register";
import type { AnyRoute } from "./routeTypes";
import type { ThemeDescriptor, ThemeId, ThemeMode } from "./theme";

// The library's bus messages: "message-type": { in: <parameter-type>, out: <result-type> }, both
// optional. The package's components send them and its services answer them.
//
// An app adds its own (named "Api.<Area>.<Operation>", "App.Security.*" and so on) in a type of its
// own and registers it - see Register. It never edits this one.

type NoParamsNoReturn = UECA.EmptyObject;

// One answer of a Dialog.Choice: the value the dialog settles with, and its button's text. `danger`
// tints the button the way an action confirmation tints its verb, for an answer that destroys.
type DialogChoice<T extends string = string> = {
    value: T;
    label: string;
    danger?: boolean;
};

type DialogMessage = {
    "Dialog.Information": { in: { title?: string, message: string } };
    "Dialog.Warning": { in: { title?: string, message: string, details?: string } };
    "Dialog.Error": { in: { title?: string, message: string, details?: string } };
    "Dialog.Exception": { in: { title?: string, error: Error } };
    "Dialog.Confirmation": { in: { title?: string, message: string }, out: boolean };
    "Dialog.ActionConfirmation": { in: { title?: string, message: string, action: string }, out: boolean };
    "Dialog.Custom": { in: { title?: React.ReactNode, content: React.ReactNode, okText?: string }, out: boolean };
    // A question with more than two answers: Cancel, then a button per choice, the last rightmost.
    // Settles the chosen value, or undefined for Cancel, the × and Dialog.Close.
    "Dialog.Choice": { in: { title?: React.ReactNode, message: React.ReactNode, choices: DialogChoice[], cancelText?: string }, out: string | undefined };
    // Dismisses the topmost open dialog from code, resolving its promise as if cancelled. For a
    // dialog that has to disappear on its own, never for one the user is expected to answer.
    "Dialog.Close": NoParamsNoReturn;
    "Alert.Information": { in: { message: React.ReactNode } };
    "Alert.Success": { in: { message: React.ReactNode } };
    "Alert.Error": { in: { message: React.ReactNode } };
    "Alert.Warning": { in: { message: React.ReactNode } };
};

type ServiceMessage = {
    "App.UnhandledException": { in: Error };

    "BusyDisplay.Set": { in: boolean };
    "BusyDisplay.Clear": NoParamsNoReturn;
    "BusyDisplay.SetVisibility": { in: boolean };

    // Tooltip - ONE instance lives in the app shell and every trigger drives it over the bus, so no
    // component owns tooltip DOM of its own. `token` identifies the trigger: Hide is ignored unless
    // it names the trigger currently showing, which is what stops a late hide from one target
    // closing the tooltip another target has just opened.
    "App.Tooltip.Show": {
        in: {
            token: string;
            anchor: AnchorRect;
            contentView: React.ReactNode;
            placement?: Placement;
            delay?: number;
        }
    };
    "App.Tooltip.Hide": { in: { token: string } };

    "App.Theme.GetMode": { out: ThemeMode };
    "App.Theme.SetMode": { in: ThemeMode };
    "App.Theme.GetTheme": { out: ThemeId };
    "App.Theme.SetTheme": { in: ThemeId };
    "App.Theme.ToggleTheme": { out: ThemeId };
    "App.Theme.ListThemes": { out: ThemeDescriptor[] };
    // Broadcast after the active theme changes, so anything showing the current mode (the theme
    // toggle) stays in sync without polling.
    "App.Theme.Changed": { in: { theme: ThemeId, mode: ThemeMode } };

    // One message, because the path and the section are one thing: the address. Two getters would
    // be read across two awaits, and anything arriving in between - a popstate, a Replace - yields
    // a path from one moment paired with a section from another.
    "App.BrowsingHistory.GetActiveAddress": { out: { path: string, section?: string } };
    "App.BrowsingHistory.Open": { in: { path: AnyRoute | string, newTab?: boolean } };
    "App.BrowsingHistory.Replace": { in: { path: AnyRoute | string } };
    // Carries the section as well as the path, so Back and Forward restore an anchor within the
    // screen the same way they restore the screen.
    "App.BrowsingHistory.OnNavigate": { in: { path: string, section?: string }, out: boolean };
    "App.BrowsingHistory.ResolveRoute": { in: AnyRoute, out: string };
    // The page's own name for the document title ("Table · Playground"), sent by the screen that is
    // showing. It holds only while the browser stays at that address, so a screen that sends
    // nothing gets the app name alone rather than the previous page's title.
    "App.BrowsingHistory.SetPageTitle": { in: string };

    "App.Router.GetRoute": { out: RegisteredRoute };
    "App.Router.GoToRoute": { in: RegisteredRoute; out: boolean };
    "App.Router.SetRoute": { in: RegisteredRoute; out: boolean };
    // Patches the address of the screen already on show, rather than routing to one. The section
    // rides here for exactly that reason: sending it through GoToRoute would hand the router a new
    // route object and tear down the mounted screen just to move within it.
    "App.Router.SetRouteParams": { in: { params?: Record<string, unknown>, patch?: boolean, section?: string } };
    // Both are BROADCAST - more than one component legitimately listens (a CRUD screen vetoes on
    // unsaved changes, the tooltip closes its bubble), and unicast throws on a second subscriber.
    "App.Router.BeforeRouteChange": { in: RegisteredRoute, out: boolean };
    "App.Router.AfterRouteChange": { in: RegisteredRoute };
    "App.Router.OpenNewTab": { in: RegisteredRoute };
    // The URL a route would navigate to, WITHOUT navigating - for a link's href. Undefined when the
    // route cannot be resolved (a ":segment" with no value).
    "App.Router.ResolveRoute": { in: RegisteredRoute, out: string };

    "App.SelectFiles": { in: { fileMask?: string; multiselect?: boolean }, out: File[] };

    "App.LocalStorage.Read": { in: RegisteredStorageKey, out: string };
    "App.LocalStorage.Write": { in: { key: RegisteredStorageKey; value: string } };
    "App.LocalStorage.Clear": { in: RegisteredStorageKey };
};

type UecaMessage = DialogMessage & ServiceMessage;

export type { UecaMessage, NoParamsNoReturn, DialogChoice };
