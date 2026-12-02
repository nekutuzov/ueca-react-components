import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useUIBase } from "../../components/base/uiBase.js";
function useAppRouter(params) {
  const struct = {
    props: {
      id: useAppRouter.name,
      layouts: [],
      defaultRoute: { path: "/" },
      _activeLayout: void 0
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
      if (!model.layouts?.length) {
        throw new Error(NO_LAYOUTS);
      }
      await _syncCurrentRoute();
    },
    View: () => {
      return model._activeLayout ? /* @__PURE__ */ jsx(model._activeLayout.View, {}) : null;
    }
  };
  const model = useUIBase(struct, params);
  return model;
  async function _changeRoute(route, historyTrack) {
    route = UECA.clone(route);
    let newLayout = _layoutFor(route?.path);
    if (!newLayout) {
      route = UECA.clone(model.defaultRoute);
      newLayout = _layoutFor(route?.path) ?? _primaryLayout();
    }
    if (!newLayout) {
      throw new Error(NO_LAYOUTS);
    }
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
  async function _goToRoute(route, historyTrack) {
    if (_isForeign(route)) {
      await model.bus.unicast("App.BrowsingHistory.Open", { path: UECA.clone(route), newTab: true });
      return true;
    }
    return await _changeRoute(route, historyTrack);
  }
  async function _setRouteParams(p) {
    const activeRoute = model._activeLayout?.route;
    if (!activeRoute) {
      return;
    }
    const route = UECA.clone(activeRoute);
    if (p.params) {
      route.params = p.patch ? { ...route.params, ...p.params } : { ...p.params };
      activeRoute.params = route.params;
    }
    const sectionChanged = "section" in p && p.section !== activeRoute.section;
    if (sectionChanged) {
      route.section = p.section;
      activeRoute.section = p.section;
    }
    await model.bus.unicast(
      sectionChanged ? "App.BrowsingHistory.Open" : "App.BrowsingHistory.Replace",
      { path: route }
    );
    if (sectionChanged) {
      await model.bus.broadcast(null, "App.Router.AfterRouteChange", route);
    }
  }
  async function _onNavigateBrowsingHistory(path, section) {
    const route = _layoutFor(path)?.lookupRoute(path);
    if (!route) {
      return await _changeRoute(void 0, true);
    }
    return await _changeRoute(_withSection(route, section), true);
  }
  async function _syncCurrentRoute() {
    const { path, section } = await model.bus.unicast("App.BrowsingHistory.GetActiveAddress");
    const route = _layoutFor(path)?.lookupRoute(path);
    await _changeRoute(route ? _withSection(route, section) : void 0, false);
  }
  function _primaryLayout() {
    return model.layouts?.[0];
  }
  function _layoutFor(path) {
    return model.layouts?.find((layout) => layout.lookupRoute(path));
  }
  function _withSection(route, section) {
    return section ? { ...route, section } : route;
  }
  function _isForeign(route) {
    const path = route?.path;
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
export {
  AppRouter,
  useAppRouter
};
//# sourceMappingURL=appRouter.js.map
