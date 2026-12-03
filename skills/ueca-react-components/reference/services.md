# Services, the app shell and the bus

A service is a UECA component with no view of its own (or an overlay host) that answers messages on
the bus. The app installs each one by owning it, once, in its shell. Every other model reaches them
through the base-chain methods (`dialogYesNo`, `goToRoute`...) or `model.bus.unicast(...)`, never by
holding a reference.

## The shell

```tsx
// main.tsx
import "ueca-react-components/styles.css";   // once, before the app's own CSS
import "./appRegister";                       // the Register augmentation, below
import { runApplication } from "ueca-react-components";
import { App } from "./app";

runApplication(() => <App id={"app"} />, "root");
```

```tsx
// app.tsx
import * as UECA from "ueca-react";
import {
    AppBrowsingHistoryModel, AppRouterModel, AppThemeManagerModel, Col, RouteLayoutModel, UecaServicesModel,
    UIBaseModel, UIBaseParams, UIBaseStruct, useAppBrowsingHistory, useAppRouter, useAppThemeManager,
    useRouteLayout, useUecaServices, useUIBase
} from "ueca-react-components";
import { appRoutes } from "./appRoutes";

type AppStruct = UIBaseStruct<{
    children: {
        history: AppBrowsingHistoryModel;
        themeManager: AppThemeManagerModel;
        services: UecaServicesModel;
        layout: RouteLayoutModel;
        router: AppRouterModel;
    };
}>;

function useApp(params?: UIBaseParams<AppStruct>): UIBaseModel<AppStruct> {
    const struct: AppStruct = {
        props: { id: useApp.name },

        children: {
            history: useAppBrowsingHistory({ appTitle: "My app" }),
            themeManager: useAppThemeManager({ storageKey: "my-app-theme" }),
            services: useUecaServices(),
            layout: useRouteLayout({ routes: appRoutes }),
            router: useAppRouter({ layouts: () => [model.layout] })
        },

        View: () =>
            <Col id={model.htmlId()} fill spacing={"none"}>
                <model.router.View />
                <model.services.View />
            </Col>
    };

    const model = useUIBase(struct, params);
    return model;
}

const App = UECA.getFC(useApp);
export { App };
```

`runApplication` mounts the app under an error boundary (ErrorFallback). `useUecaServices` brings the
dialogs, toasts, busy display, tooltip and file picker; the theme manager, browsing history, router and
local storage are separate children because each takes the app's own values. Add
`storage: useAppLocalStorage()` when the app keeps anything in localStorage.

## Routes

```tsx
// appRoutes.tsx
import { Route } from "ueca-react-components";

const appRoutes = {
    "/": () => <HomeScreen id={"home"} />,
    "/users/:id": (params) => <UserScreen id={"user"} userId={String(params?.id)} />,
    "/settings?:tab": () => <SettingsScreen id={"settings"} />
};

type AppRoute = Route<typeof appRoutes>;
export { appRoutes, AppRoute };
```

A route is an object, `{ path: "/users/:id", params: { id: 7 }, section?: "notes" }`, checked against
the table once it is registered. `model.goToRoute(route)` navigates from a model, `goToRoute(route)` from
anywhere, `<NavLink route={route} />` draws a link with a real address. A `:segment` names a different
screen (`/users/1` and `/users/2` are two), while a change of a `?:query` param or of the `section` keeps
the screen on show and patches its params (`setRouteParams`, `setRouteSection`).

**Layouts.** `useAppRouter({ layouts: () => [...] })` shows the first layout whose table knows the
address; the first is the primary one. `useRouteLayout` is a layout with no frame. A frame (side bar,
top bar) is a component of the app's built on `useRouteLayoutBase`, whose View puts
`<model.router.View />` where the screen goes:

```tsx
function useAppLayout(params?: RouteLayoutParams<AppLayoutStruct>): RouteLayoutModel<AppLayoutStruct> {
    const struct: AppLayoutStruct = {
        props: { id: useAppLayout.name, routes: appRoutes },
        View: () =>
            <Row id={model.htmlId()} fill spacing={"none"}>
                <SideMenu id={"menu"} />
                <Col fill overflow={"auto"}><model.router.View /></Col>
            </Row>
    };
    const model = useRouteLayoutBase(struct, params);
    return model;
}
```

**Address mode.** `useAppBrowsingHistory({ addressMode: "query" })` writes the route into the query
(`page.html?route=/users/7`) for a page opened from disk or served by a static host without rewrites;
the default `"path"` needs the server to answer every app path with index.html.

**Leaving a screen with unsaved changes.** Answer the broadcast `App.Router.BeforeRouteChange` in the
screen's `messages:` and return false to stay; ask first with `dialogChoose` or `dialogYesNo`.

## Register: the app's own types

```ts
// appRegister.ts, imported once by main.tsx
import type { AppRoute } from "./appRoutes";
import type { AppMessage } from "./appMessage";

declare module "ueca-react-components" {
    interface Register {
        route: AppRoute;            // the union of the app's route tables
        message: AppMessage;        // its own bus messages; the package's are always included
        storageKey: "settings";     // the keys it keeps in localStorage
        themeId: "acme" | "acme-dark";  // themes beside ueca-light and ueca-dark
        iconName: "rocket";         // icon roles it adds with registerIcons
    }
}
```

Every field is optional. The base chain, the bus, NavLink, `goToRoute`, Icon and the services read
their types from it, so a wrong route, an unknown message or a wrong payload is a compile error.

## The app's own messages

```ts
// appMessage.ts
type AppMessage = {
    "Api.Orders.List": { in: { status?: string }, out: Order[] };
    "Api.Orders.Delete": { in: { id: string } };
};
```

One model answers each message, in its `messages:` section (an API service with `View: () => null`,
owned by the shell); any model sends it with `await model.bus.unicast("Api.Orders.List", { status })`.
`unicast` throws when two models answer the same message, which is why every package message below
has exactly one answering service and the app must not answer one of them again. A `broadcast` goes to
every subscriber and collects their answers.

## The package's messages

Sent by the base-chain methods and the components; answered by the service named.

| Message | Answered by | What |
| --- | --- | --- |
| `Dialog.Information`, `Dialog.Warning`, `Dialog.Error`, `Dialog.Exception` | AppDialogManager | a message to acknowledge (`dialogInfo`, `dialogWarning`, `dialogError`, `dialogException`) |
| `Dialog.Confirmation` | AppDialogManager | No/Yes → boolean (`dialogYesNo`) |
| `Dialog.ActionConfirmation` | AppDialogManager | Cancel/verb, the verb tinted as destructive → boolean (`dialogConfirmAction`) |
| `Dialog.Choice` | AppDialogManager | Cancel and a button per choice → the value or undefined (`dialogChoose`) |
| `Dialog.Custom` | AppDialogManager | any content with one button, `okText`; the × cancels → boolean (`dialogCustom`) |
| `Dialog.Close` | AppDialogManager | dismisses the topmost dialog from code, as if cancelled |
| `Alert.Information`, `Alert.Success`, `Alert.Warning`, `Alert.Error` | AppAlertManager | a toast (`alertInformation`...) |
| `BusyDisplay.Set`, `BusyDisplay.Clear`, `BusyDisplay.SetVisibility` | AppBusyDisplay | the counted busy state (`setAppBusy`, `clearAppBusy`, `runWithBusyDisplay`) |
| `App.Tooltip.Show`, `App.Tooltip.Hide` | AppTooltipManager | the one tooltip (`tooltipProps`, `showTooltip`, `hideTooltip`) |
| `App.SelectFiles` | UecaServices | the file picker → `File[]` (`selectFiles`) |
| `App.UnhandledException` | UecaServices | shows an error in the exception dialog; an `AbortExecutionException` shows nothing |
| `App.Theme.GetTheme`, `App.Theme.SetTheme`, `App.Theme.GetMode`, `App.Theme.SetMode`, `App.Theme.ToggleTheme`, `App.Theme.ListThemes` | AppThemeManager | the active theme and the list |
| `App.Theme.Changed` | broadcast by AppThemeManager | after every theme change: `{ theme, mode }` |
| `App.Router.GetRoute`, `App.Router.GoToRoute`, `App.Router.SetRoute`, `App.Router.SetRouteParams`, `App.Router.OpenNewTab`, `App.Router.ResolveRoute` | AppRouter | navigation (`getRoute`, `goToRoute`, `setRoute`, `setRouteParams`, `setRouteSection`, `openNewTab`, `resolveRoute`) |
| `App.Router.BeforeRouteChange` | broadcast by AppRouter | before leaving a route; any answer `false` cancels |
| `App.Router.AfterRouteChange` | broadcast by AppRouter | after a route is shown |
| `App.BrowsingHistory.GetActiveAddress`, `App.BrowsingHistory.Open`, `App.BrowsingHistory.Replace`, `App.BrowsingHistory.ResolveRoute` | AppBrowsingHistory | the browser address, for the router |
| `App.BrowsingHistory.SetPageTitle` | AppBrowsingHistory | the page's part of the document title ("Orders — My app"), sent by the screen on show |
| `App.BrowsingHistory.OnNavigate` | AppRouter | Back or Forward in the browser; false refuses |
| `App.LocalStorage.Read`, `App.LocalStorage.Write`, `App.LocalStorage.Clear` | AppLocalStorage | the app's registered storage keys |

## Errors

- A failure inside a Button's or IconButton's `onClick` goes to `App.UnhandledException` and the
  exception dialog. So does one inside `asyncSafe(action)`, for code
  the app starts itself (a DOM handler that cannot be async); `runAsync(action)` does the same on a
  later task.
- `abort(reason)` throws `AbortExecutionException`: a business-logic bail-out that unwinds the caller
  and shows nothing.
- `DetailedError(name, message, details?, stack?)` carries details the exception dialog shows in its
  drawer.
- `model.runWithErrorDisplay(action)` shows a failure and resolves undefined, for a caller that must
  finish (a navigation guard that has to return a boolean).
