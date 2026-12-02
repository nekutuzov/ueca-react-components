import * as UECA from "ueca-react";
import {
    BaseModel, BaseParams, BaseStruct, useBase, AnyRoute, asyncSafe, decodeURLPart, resolveRouteURL, routeToURL, runAsync
} from "ueca-react-components";
// Navigation and ResolveRoute resolve through the same rules. Navigation used to keep a private copy
// of the rules from before routeURL.ts was fixed, so a link that resolved with a null parameter threw
// when it was followed.

// How the app's address is written into the browser's URL.
//   "path"  - the route is the URL's path, under <base href>: https://host/app/users/7?tab=x#notes.
//             The server must answer every app path with index.html.
//   "query" - the route rides the query, beside its own parameters: page.html?route=/users/7&tab=x#notes.
//             For a page that cannot change its path: one opened from disk (browsers refuse to
//             rewrite a file:// path, and a reload would look for a file that is not there) or one
//             on a static host with no rewrites. The section keeps the "#" in both.
type BrowsingAddressMode = "path" | "query";

// The query parameter that carries the route in query mode.
const ROUTE_PARAM = "route";

// What an app-relative route resolves against in query mode, standing in for the page's own origin,
// which is "null" for a page opened from disk. The .invalid domain can never be a real host.
const APP_ORIGIN = "http://ueca-app.invalid";

type AppBrowsingHistoryStruct = BaseStruct<{
    props: {
        // Fixed for the life of the model: it is read when the model starts.
        addressMode: BrowsingAddressMode;
        __activePath: string;
        // The anchor within the page, kept beside the path rather than in it - route lookup
        // matches on the path alone.
        __activeSection: string;
        __baseURL: string;
        // The app name for the document title: "Page — App", or the app name alone. Until it is set,
        // the title from index.html is left as it is.
        appTitle: string;
        // The showing screen's name for itself, from App.BrowsingHistory.SetPageTitle, and the
        // location it was given at. The title counts only while the browser is still there, so a
        // page that names nothing never inherits the previous page's name.
        __pageTitle: string;
        __pageTitlePath: string;
        __currentHistoryIndex: number;
        // Held so the popstate listener can be detached: syncWithBrowser is callable more than
        // once and there is no destroy hook.
        __popstateHandler: (event: PopStateEvent) => void;
    },

    methods: {
        getActivePath: () => string;
        getActiveSection: () => string | undefined;
        syncWithBrowser: () => void;
        open: (route: AnyRoute | string, newTab?: boolean) => Promise<void>;
        replace: (route: AnyRoute | string) => Promise<void>;
    }
}>;

type AppBrowsingHistoryParams = BaseParams<AppBrowsingHistoryStruct>;
type AppBrowsingHistoryModel = BaseModel<AppBrowsingHistoryStruct>;

function useAppBrowsingHistory(params?: AppBrowsingHistoryParams): AppBrowsingHistoryModel {
    const struct: AppBrowsingHistoryStruct = {
        props: {
            id: useAppBrowsingHistory.name,
            addressMode: "path",
            appTitle: undefined
        },

        methods: {
            getActivePath: () => model.__activePath,

            getActiveSection: () => model.__activeSection,

            syncWithBrowser: () => {
                // A reload keeps the index its entry was given. Otherwise the page has just been
                // opened as the newest entry, so its index is its position: history.length - 1. A
                // fixed 1 was right only for a tab's second entry; anywhere else a vetoed Back to
                // this entry rolled forward by the wrong distance.
                model.__currentHistoryIndex = window.history.state?.index ?? history.length - 1;
                history.replaceState({ index: model.__currentHistoryIndex }, "", window.location.href);

                // Setup the browser's navigation interceptor
                const baseElement = document.getElementsByTagName("base")[0];
                if (model.addressMode === "query") {
                    // The route is in the query, so the page's own path is not the app's business.
                    model.__baseURL = "";
                } else if (baseElement) {
                    let baseURL = baseElement.getAttribute("href");
                    if (baseURL?.endsWith("/")) {
                        baseURL = baseURL.slice(0, -1);
                    }
                    model.__baseURL = baseURL;
                } else {
                    console.info("<base> element is missing in index.html. Using empty string as base URL.");  
                    model.__baseURL = "";
                }  
                // Detach any listener a previous call left behind before adding this one. Without
                // it a second syncWithBrowser() leaves two interceptors racing over one popstate,
                // each rolling back against its own idea of the current index.
                _detachPopstate();
                model.__popstateHandler = () => asyncSafe(async () => await _browserNavigation());
                window.addEventListener("popstate", model.__popstateHandler);
                _syncCurrentPath();
            },

            open: async (route, newTab) => {
                // A string route is resolved too: only its app-relative form gains the base, and
                // routeURL.ts leaves every other form as it is. Handed to window.open as it was,
                // "/home" opened at the origin root, outside the app, and "//docs/x" on host "docs".
                route = _toURL(UECA.isObject(route) ? route : { path: route }, true);
                if (newTab) {
                    // noopener closes the reverse-tabnabbing hole: without it the opened page
                    // gets a live window.opener and can navigate this one. Unlike <a
                    // target="_blank">, window.open does not imply it. Passing only these two
                    // features still yields a tab rather than a popup.
                    window.open(route, "_blank", "noopener,noreferrer");
                    return;
                }
                await _navigate(route);
            },

            replace: async (route) => {
                // Resolved like Open's. Used as it was, an app-relative string reached `new URL()` in
                // _divertCrossOrigin without a base and threw "Invalid URL".
                route = _toURL(UECA.isObject(route) ? route : { path: route }, true);
                if (_divertCrossOrigin(route)) {
                    return;
                }
                // A hash-only or externally pushed entry carries no index, so read it defensively
                // and fall back to the one we are already on.
                const index = history.state?.index ?? model.__currentHistoryIndex;
                history.replaceState({ index }, "", route);
                // history.state isn't ready yet due to async logic
                runAsync(() => { model.__currentHistoryIndex = history.state?.index ?? index });
                _syncCurrentPath();
            }
        },

        messages: {
            // Both halves in one reply. The two methods above stay separate because a method call
            // is synchronous and nothing can interleave; a bus round trip is where time passes, so
            // that is where the address has to be read atomically.
            "App.BrowsingHistory.GetActiveAddress": async () => ({
                path: model.getActivePath(),
                section: model.getActiveSection()
            }),

            "App.BrowsingHistory.Open": async (p) => await model.open(p.path, p.newTab),

            "App.BrowsingHistory.Replace": async (p) => await model.replace(p.path),

            // The URL a route would navigate to, for a link's href. Total, unlike the strict
            // resolution navigation uses: an unresolvable route yields undefined, so a link renders
            // without an href instead of raising. Without this handler every NavLink lost its href —
            // a unicast with no subscriber returns undefined rather than failing.
            "App.BrowsingHistory.ResolveRoute": async (route) => _toURL(route, false),

            // Keyed to window.location rather than to the synced active path: on Back and Forward
            // the router renders the new screen BEFORE the path is synced, so the new screen can name
            // itself while __activePath still holds the page being left.
            "App.BrowsingHistory.SetPageTitle": async (title) => {
                model.__pageTitle = title;
                model.__pageTitlePath = _pageKey();
                _syncDocumentTitle();
            }
        },

        // The active path is derived from window.location alone, so it is established here, in the
        // one-time synchronous constr hook. AppRouter reads it from its own init to resolve the
        // startup route, and init hooks are not ordered between models: doing this in init instead
        // left the router asking for a path that had not been computed yet, which dropped every
        // deep link onto the default screen.
        constr: () => {
            model.syncWithBrowser();
        },

        init: async () => {
            // Brought back from the model cache, the model has had its listener detached by deinit,
            // and constr — the only other place it is attached — does not run again: Back and
            // Forward went unheard. Syncing again also catches up with an address that moved while
            // it was parked. On first activation constr has just done this, so it is skipped.
            if (!model.__popstateHandler) {
                model.syncWithBrowser();
            }
            _syncDocumentTitle();
        },

        events: {
            // A bound app title that changes later (a renamed workspace) retitles the page at once.
            onChangeAppTitle: () => _syncDocumentTitle()
        },

        // Paired with the listener syncWithBrowser installs in constr. deinit is a DEACTIVATION
        // hook rather than destruction - it can fire and be followed by another init - but a
        // listener is cheap to re-add, so pairing is right here.
        deinit: () => {
            _detachPopstate();
        }
    }

    const model = useBase(struct, params);
    return model;

    // Private methods
    function _syncCurrentPath() {
        if (model.addressMode !== "query" && !window.location.pathname.startsWith(model.__baseURL)) {
            model.__activePath = "";
            model.__activeSection = undefined;
            return;
        }
        model.__activePath = _currentAddress();
        model.__activeSection = _currentSection();
        _syncDocumentTitle();
    }

    // The app address in the browser's URL: the route's path and its query, app-relative, in the same
    // shape in both modes, and ENCODED as the address bar holds it: the router decodes each value it
    // reads out of it, once. Decoded here as a whole, a value was decoded twice ("%2526" came out as
    // "&"), a "%26" or "%3D" inside one became a separator, and a stray "%" threw, so a hand-typed
    // address stopped the app from starting.
    function _currentAddress(): string {
        if (model.addressMode !== "query") {
            return window.location.pathname.substring(model.__baseURL.length) + window.location.search;
        }
        const pairs = window.location.search.slice(1).split("&").filter(Boolean);
        const routePair = pairs.find((pair) => pair.split("=")[0] === ROUTE_PARAM);
        // The path keeps the encoding a URL path has; only what _toURL escaped for the query comes back.
        const path = routePair
            ? routePair.slice(ROUTE_PARAM.length + 1).replace(/%26/gi, "&").replace(/%3D/gi, "=").replace(/%2B/gi, "+")
            : "";
        const rest = pairs.filter((pair) => pair !== routePair);
        return (path || "/") + (rest.length ? "?" + rest.join("&") : "");
    }

    // The URL the browser shows for a route. Path mode is routeURL's own. Query mode resolves the
    // route against a stand-in origin and moves an app-relative result into the query; any other
    // URL (another site, mailto:) stays as it is. `strict` throws on a missing path parameter, for
    // navigation; otherwise an unresolvable route answers undefined, for a link's href.
    function _toURL(route: AnyRoute, strict: boolean): string {
        if (model.addressMode !== "query") {
            return strict ? routeToURL(route, model.__baseURL) : resolveRouteURL(route, model.__baseURL);
        }
        const resolved = strict ? routeToURL(route, "", APP_ORIGIN) : resolveRouteURL(route, "", APP_ORIGIN);
        if (!resolved) {
            return resolved;
        }
        const url = new URL(resolved);
        if (url.origin !== APP_ORIGIN) {
            return resolved;
        }
        // A URL path may hold "&", "=" and "+", which mean something in a query; nothing else needs it.
        const path = url.pathname.replace(/&/g, "%26").replace(/=/g, "%3D").replace(/\+/g, "%2B");
        const page = new URL(window.location.href);
        page.search = `?${ROUTE_PARAM}=${path}${url.search ? "&" + url.search.slice(1) : ""}`;
        page.hash = url.hash;
        return page.href;
    }

    // What names the page the browser is on, for its title: the path, not the query a screen patches
    // as it goes. In query mode the page's own path never changes, so it is the route's path.
    function _pageKey(): string {
        return model.addressMode === "query" ? _currentAddress().split("?")[0] : window.location.pathname;
    }

    // The fragment, without its "#" and decoded - the shape a route and getElementById want.
    function _currentSection(): string | undefined {
        return decodeURLPart(window.location.hash.replace("#", "")) || undefined;
    }

    function _syncDocumentTitle() {
        // Leave the title from index.html alone until the app title is known, then apply it.
        if (!model.appTitle) {
            return;
        }
        const pageTitle = model.__pageTitlePath === _pageKey() ? model.__pageTitle : undefined;
        window.document.title = pageTitle ? `${pageTitle} — ${model.appTitle}` : model.appTitle;
    }

    // The counterpart to the listener syncWithBrowser installs. Called from deinit, and again
    // before each re-attach so a repeated syncWithBrowser cannot leave two interceptors behind.
    function _detachPopstate() {
        if (!model.__popstateHandler) {
            return;
        }
        window.removeEventListener("popstate", model.__popstateHandler);
        model.__popstateHandler = undefined;
    }

    // Cross-site history is prohibited: neither pushState nor replaceState can move the document
    // to another origin - they throw a SecurityError - so a foreign URL always becomes a new tab.
    // Both entry points go through here, because a string route may be any URL. Returns true when
    // it took the navigation.
    function _divertCrossOrigin(url: string): boolean {
        // "" is what an empty route resolves to, and means "the current URL" to both history calls.
        if (!url || new URL(url).origin === window.location.origin) {
            return false;
        }
        window.open(url, "_blank", "noopener,noreferrer");
        return true;
    }

    async function _browserNavigation() {
        // Only entries this app pushed carry an index. A hash-only navigation, or one pushed from
        // outside the app, lands here unstamped - adopt the index we are already on, the same
        // repair syncWithBrowser() makes at load, rather than reading `index` off null.
        if (!history.state) {
            history.replaceState({ index: model.__currentHistoryIndex }, "", window.location.href);
        }
        const state_index = history.state.index;
        const section = _currentSection();
        if (model.__currentHistoryIndex === state_index) {
            const path = _currentAddress();
            // The section is part of the comparison: two entries on one article differing only
            // by their anchor are different addresses, and skipping here would leave the router
            // unaware that Back had moved between them.
            if (path === model.__activePath && section === model.__activeSection) {
                return;
            }
            console.warn("Unexpected condition: AppBrowsingHistory._browserNavigation()");
        }

        const path = _currentAddress();
        const allowThisPath = await model.bus.unicast("App.BrowsingHistory.OnNavigate", { path, section });
        if (UECA.isUndefined(allowThisPath) || allowThisPath) {
            model.__currentHistoryIndex = state_index;
            _syncCurrentPath();
        } else {
            const rollbackDelta = model.__currentHistoryIndex - state_index;
            if (rollbackDelta !== 0) {
                history.go(rollbackDelta);
            } else {
                // No distance to travel back, which is always the case for an entry that arrived
                // without an index of its own (stamped with the current one above). history.go(0)
                // would reload the page and discard the very state the denial protects, so restore
                // the URL in place instead — section included, as it is everywhere else in this
                // service. Rebuilt from the path alone, the anchor still on show left the address.
                let restored: string;
                if (model.addressMode === "query") {
                    restored = _toURL({ path: model.__activePath, section: model.__activeSection }, false);
                } else {
                    const url = new URL(model.__baseURL + model.__activePath, window.location.origin);
                    if (model.__activeSection) {
                        url.hash = model.__activeSection;
                    }
                    restored = url.href;
                }
                history.replaceState({ index: model.__currentHistoryIndex }, "", restored);
            }
        }
    }

    async function _navigate(route: string) {
        const newURL = _toURL({ path: route }, true);
        if (newURL === window.location.href) {
            return
        }

        if (_divertCrossOrigin(newURL)) {
            return;
        }

        // The new entry comes straight after the one the browser is on, so its index is one more.
        // Counting from history.length instead broke whenever the push dropped entries: the ones
        // ahead of the current entry after a Back, or the oldest once the browser's history is full.
        model.__currentHistoryIndex = (history.state?.index ?? model.__currentHistoryIndex) + 1;
        history.pushState({ index: model.__currentHistoryIndex }, "", newURL);
        _syncCurrentPath();
    }
}

const AppBrowsingHistory = UECA.getFC(useAppBrowsingHistory);

export { BrowsingAddressMode, AppBrowsingHistoryParams, AppBrowsingHistoryModel, useAppBrowsingHistory, AppBrowsingHistory }
