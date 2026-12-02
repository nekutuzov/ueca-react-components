import * as UECA from "ueca-react";
import { useBase } from "../../components/base/base.js";
import { runAsync, asyncSafe } from "../../foundation/utils.js";
import { routeToURL, resolveRouteURL, decodeURLPart } from "../../foundation/routeURL.js";
const ROUTE_PARAM = "route";
const APP_ORIGIN = "http://ueca-app.invalid";
function useAppBrowsingHistory(params) {
  const struct = {
    props: {
      id: useAppBrowsingHistory.name,
      addressMode: "path",
      appTitle: void 0
    },
    methods: {
      getActivePath: () => model.__activePath,
      getActiveSection: () => model.__activeSection,
      syncWithBrowser: () => {
        model.__currentHistoryIndex = window.history.state?.index ?? history.length - 1;
        history.replaceState({ index: model.__currentHistoryIndex }, "", window.location.href);
        const baseElement = document.getElementsByTagName("base")[0];
        if (model.addressMode === "query") {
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
        _detachPopstate();
        model.__popstateHandler = () => asyncSafe(async () => await _browserNavigation());
        window.addEventListener("popstate", model.__popstateHandler);
        _syncCurrentPath();
      },
      open: async (route, newTab) => {
        route = _toURL(UECA.isObject(route) ? route : { path: route }, true);
        if (newTab) {
          window.open(route, "_blank", "noopener,noreferrer");
          return;
        }
        await _navigate(route);
      },
      replace: async (route) => {
        route = _toURL(UECA.isObject(route) ? route : { path: route }, true);
        if (_divertCrossOrigin(route)) {
          return;
        }
        const index = history.state?.index ?? model.__currentHistoryIndex;
        history.replaceState({ index }, "", route);
        runAsync(() => {
          model.__currentHistoryIndex = history.state?.index ?? index;
        });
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
  };
  const model = useBase(struct, params);
  return model;
  function _syncCurrentPath() {
    if (model.addressMode !== "query" && !window.location.pathname.startsWith(model.__baseURL)) {
      model.__activePath = "";
      model.__activeSection = void 0;
      return;
    }
    model.__activePath = _currentAddress();
    model.__activeSection = _currentSection();
    _syncDocumentTitle();
  }
  function _currentAddress() {
    if (model.addressMode !== "query") {
      return window.location.pathname.substring(model.__baseURL.length) + window.location.search;
    }
    const pairs = window.location.search.slice(1).split("&").filter(Boolean);
    const routePair = pairs.find((pair) => pair.split("=")[0] === ROUTE_PARAM);
    const path = routePair ? routePair.slice(ROUTE_PARAM.length + 1).replace(/%26/gi, "&").replace(/%3D/gi, "=").replace(/%2B/gi, "+") : "";
    const rest = pairs.filter((pair) => pair !== routePair);
    return (path || "/") + (rest.length ? "?" + rest.join("&") : "");
  }
  function _toURL(route, strict) {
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
    const path = url.pathname.replace(/&/g, "%26").replace(/=/g, "%3D").replace(/\+/g, "%2B");
    const page = new URL(window.location.href);
    page.search = `?${ROUTE_PARAM}=${path}${url.search ? "&" + url.search.slice(1) : ""}`;
    page.hash = url.hash;
    return page.href;
  }
  function _pageKey() {
    return model.addressMode === "query" ? _currentAddress().split("?")[0] : window.location.pathname;
  }
  function _currentSection() {
    return decodeURLPart(window.location.hash.replace("#", "")) || void 0;
  }
  function _syncDocumentTitle() {
    if (!model.appTitle) {
      return;
    }
    const pageTitle = model.__pageTitlePath === _pageKey() ? model.__pageTitle : void 0;
    window.document.title = pageTitle ? `${pageTitle} — ${model.appTitle}` : model.appTitle;
  }
  function _detachPopstate() {
    if (!model.__popstateHandler) {
      return;
    }
    window.removeEventListener("popstate", model.__popstateHandler);
    model.__popstateHandler = void 0;
  }
  function _divertCrossOrigin(url) {
    if (!url || new URL(url).origin === window.location.origin) {
      return false;
    }
    window.open(url, "_blank", "noopener,noreferrer");
    return true;
  }
  async function _browserNavigation() {
    if (!history.state) {
      history.replaceState({ index: model.__currentHistoryIndex }, "", window.location.href);
    }
    const state_index = history.state.index;
    const section = _currentSection();
    if (model.__currentHistoryIndex === state_index) {
      const path2 = _currentAddress();
      if (path2 === model.__activePath && section === model.__activeSection) {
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
        let restored;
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
  async function _navigate(route) {
    const newURL = _toURL({ path: route }, true);
    if (newURL === window.location.href) {
      return;
    }
    if (_divertCrossOrigin(newURL)) {
      return;
    }
    model.__currentHistoryIndex = (history.state?.index ?? model.__currentHistoryIndex) + 1;
    history.pushState({ index: model.__currentHistoryIndex }, "", newURL);
    _syncCurrentPath();
  }
}
const AppBrowsingHistory = UECA.getFC(useAppBrowsingHistory);
export {
  AppBrowsingHistory,
  useAppBrowsingHistory
};
//# sourceMappingURL=appBrowsingHistory.js.map
