import * as UECA from "ueca-react";
import {
    AnyRoute, RegisteredRoute, RouteLayoutModel, UIBaseModel, UIBaseParams, UIBaseStruct, useUIBase
} from "ueca-react-components";

// The app router: answers every App.Router.* message, keeps the browser address in step through the
// browsing history service, and shows the layout that owns the active route.
//
// It does not create layouts. Its owner does, and hands them over in order:
//
//     children: {
//         appLayout: useAppLayout(),                          // extends useRouteLayoutBase: the app frame
//         otherLayout: useRouteLayout({ routes: otherRoutes }), // external links and frameless pages
//         router: useAppRouter({ layouts: () => [model.appLayout, model.otherLayout] })
//     }
//
// An address goes to the first layout that knows it. The FIRST layout is the primary one: an
// unknown address lands there, on defaultRoute.
type AppRouterStruct = UIBaseStruct<{
    props: {
        layouts: RouteLayoutModel[];
        // Where an address no layout knows is sent.
        defaultRoute: RegisteredRoute;
        _activeLayout: RouteLayoutModel;
    }
}>;

type AppRouterParams = UIBaseParams<AppRouterStruct>;
type AppRouterModel = UIBaseModel<AppRouterStruct>;

function useAppRouter(params?: AppRouterParams): AppRouterModel {
    const struct: AppRouterStruct = {
        props: {
            id: useAppRouter.name,
            layouts: [],
            defaultRoute: { path: "/" } as RegisteredRoute,
            _activeLayout: undefined
        },

        messages: {
            "App.Router.GetRoute": async () => ({ ...model._activeLayout?.route }),

            "App.Router.GoToRoute": async (route) => await _goToRoute(route, true),

            "App.Router.SetRoute": async (route) => await _goToRoute(route, false),

            "App.Router.OpenNewTab": async (route) => await model.bus.unicast("App.BrowsingHistory.Open", { path: route, newTab: true }),

            "App.Router.ResolveRoute": async (route) => await model.bus.unicast("App.BrowsingHistory.ResolveRoute", route),

            "App.Router.SetRouteParams": async (p) => await _setRouteParams(p),

            "App.BrowsingHistory.OnNavigate": async (p) => await _onNavigateBrowsingHistory(p.path, p.section)
        },

        init: async () => {
            // A router with no layouts is a wiring mistake in the app shell. ueca-react hands what
            // init throws to the app's error handler.
            if (!model.layouts?.length) {
                throw new Error(NO_LAYOUTS);
            }
            await _syncCurrentRoute();
        },

        View: () => {
            return model._activeLayout ? <model._activeLayout.View /> : null
        }
    }

    const model = useUIBase(struct, params);
    return model;

    // Private methods
    async function _changeRoute(route: RegisteredRoute, historyTrack: boolean) {
        route = UECA.clone(route); // Isolate the object to avoid side effects on outside updates

        let newLayout = _layoutFor(route?.path);
        if (!newLayout) {
            // Setup the default screen, in whichever layout owns it
            route = UECA.clone(model.defaultRoute);
            newLayout = _layoutFor(route?.path) ?? _primaryLayout();
        }
        if (!newLayout) {
            throw new Error(NO_LAYOUTS);
        }

        // BROADCAST, not unicast. The guard has more than one legitimate subscriber — the active
        // CRUDScreen vetoes on unsaved changes, AppTooltipManager just closes the tooltip — and
        // unicast expects exactly one, throwing before it dispatches anything when more answer.
        // (Older ueca-react versions did not check: unicast ran EVERY handler and returned only the
        // first one's result, so whichever subscriber mounted first silently decided the outcome.)
        //
        // Only an explicit `false` vetoes. A subscriber that returns nothing is a subscriber that
        // reacted to the navigation rather than judging it, which is the common case and must not
        // block — testing for truthiness instead would make a plain `return;` in any future handler
        // freeze routing app-wide, with no error to trace it by.
        const answers = await model.bus.broadcast(null, "App.Router.BeforeRouteChange", route);
        if (answers.every((allow) => allow !== false)) {
            if (historyTrack) {
                await model.bus.unicast("App.BrowsingHistory.Open", { path: route });
            } else {
                await model.bus.unicast("App.BrowsingHistory.Replace", { path: route });
            }

            newLayout.route = route;
            model._activeLayout = newLayout;
            await model.bus.broadcast(null, "App.Router.AfterRouteChange", route);
            return true;
        }
        return false;
    }

    // A route the app asks for. An address on another origin opens in a new tab and the screen on
    // show stays: nothing is left, so nothing is asked or announced. Routed like any other, it made
    // a layout whose external routes draw nothing the active layout while the address went to
    // a new tab, and the whole shell went blank. (Startup and Back/Forward read this page's own
    // address, which is never foreign.)
    async function _goToRoute(route: RegisteredRoute, historyTrack: boolean) {
        if (_isForeign(route)) {
            await model.bus.unicast("App.BrowsingHistory.Open", { path: UECA.clone(route), newTab: true });
            return true;
        }
        return await _changeRoute(route, historyTrack);
    }

    // Patches the address of the screen already on show. Everything here writes THROUGH the live
    // route object rather than replacing it: assigning a new route to the layout is what fires the
    // router's onChangeRoute, rebuilds _currentView and tears the mounted screen down. That is the
    // whole difference between this and _changeRoute, and it is why an anchor belongs here.
    async function _setRouteParams(p: { params?: Record<string, unknown>, patch?: boolean, section?: string }) {
        const activeRoute = model._activeLayout?.route as AnyRoute;
        if (!activeRoute) {
            return;
        }
        const route = UECA.clone(activeRoute);
        if (p.params) {
            route.params = p.patch ? { ...route.params, ...p.params } : { ...p.params };
            activeRoute.params = route.params;
        }

        // A section the user moved to is somewhere they chose to go, so it earns a history entry
        // and Back returns to the anchor they left. A param patch is the same view in a different
        // state, so it rewrites the entry it is already on.
        const sectionChanged = "section" in p && p.section !== activeRoute.section;
        if (sectionChanged) {
            route.section = p.section;
            activeRoute.section = p.section;
        }
        await model.bus.unicast(
            sectionChanged ? "App.BrowsingHistory.Open" : "App.BrowsingHistory.Replace",
            { path: route }
        );

        // Announced only for a section, and only because nothing else would say so: the screen is
        // not rebuilt on a patch. A params patch stays silent as it always has - the screens that
        // track a query param already hear about it from the popstate path, and broadcasting here
        // too would fire this at every param write.
        if (sectionChanged) {
            await model.bus.broadcast(null, "App.Router.AfterRouteChange", route as RegisteredRoute);
        }
    }

    // Back and Forward land here. The section travels with the path, so an entry that names an
    // anchor is restored as that anchor — the browser moved the URL, and the route the app acts on
    // says the same thing the URL does.
    async function _onNavigateBrowsingHistory(path: string, section: string) {
        const route = _layoutFor(path)?.lookupRoute(path);
        if (!route) {
            // Return, rather than falling through to navigate a second time: the default-screen
            // fallback inside _changeRoute has already handled an unknown path.
            return await _changeRoute(undefined, true);
        }

        // Back and Forward are TRUE NAVIGATION, always - they replay an address the user chose,
        // and the app routes to it like any other. Only an action the app itself takes within the
        // screen on show ("stay here, update the URL") patches instead; that is _setRouteParams,
        // and history traversal is not that.
        //
        // An earlier version short-circuited a section-only Back into a patch to avoid the
        // rebuild. It looked equivalent and was not: the two paths deliver the section at
        // different moments relative to the render.
        return await _changeRoute(_withSection(route, section), true);
    }

    // Startup shows the address the browser already holds, in whichever layout owns it. It REPLACES
    // that history entry: a new one would repeat the address, and Back would land on the same page.
    // Carrying the section is what makes a link to an anchor survive being opened cold: the Replace
    // rebuilds the URL from this route, and a route that knows its anchor rebuilds it with the
    // anchor still on.
    async function _syncCurrentRoute() {
        const { path, section } = await model.bus.unicast("App.BrowsingHistory.GetActiveAddress");
        const route = _layoutFor(path)?.lookupRoute(path);
        await _changeRoute(route ? _withSection(route, section) : undefined, false);
    }

    function _primaryLayout(): RouteLayoutModel {
        return model.layouts?.[0];
    }

    // The first layout, in order, that knows the path.
    function _layoutFor(path: string): RouteLayoutModel {
        return model.layouts?.find((layout) => layout.lookupRoute(path));
    }

    function _withSection(route: RegisteredRoute, section: string): RegisteredRoute {
        return section ? { ...route, section } : route;
    }

    // An absolute address whose origin is not this one ("https://…" elsewhere, "mailto:…"). App-relative
    // and origin-root paths start with "/".
    function _isForeign(route: RegisteredRoute): boolean {
        const path = route?.path as string;
        if (!path || path.startsWith("/")) {
            return false;
        }
        try {
            return new URL(path).origin !== window.location.origin;
        } catch {
            return false;
        }
    }
}

const NO_LAYOUTS = "AppRouter has no layouts: pass them as useAppRouter({ layouts: () => [...] })";

const AppRouter = UECA.getFC(useAppRouter);

export { AppRouterParams, AppRouterModel, useAppRouter, AppRouter }
