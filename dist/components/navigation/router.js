import { jsx } from "react/jsx-runtime";
import * as React from "react";
import * as UECA from "ueca-react";
import { useUIBase } from "../base/uiBase.js";
import { decodeURLPart } from "../../foundation/routeURL.js";
import { AppURL } from "../../foundation/utils.js";
function routeKey(route) {
  if (!route) {
    return "";
  }
  const path = route.path.split("?")[0];
  const origin = path.match(ROUTE_ORIGIN)?.[0] ?? "";
  return origin + path.slice(origin.length).replace(/:([^/?]+)/g, (_m, name) => String(route.params?.[name] ?? ""));
}
const ROUTE_ORIGIN = /^[a-z][a-z\d+.-]*:(?:\/\/[^/?#]*)?/i;
function useRouter(params) {
  const struct = {
    props: {
      id: useRouter.name,
      routes: void 0,
      route: void 0,
      _currentView: void 0,
      __regExRoutes: void 0
    },
    methods: {
      lookupRoute: (path) => {
        if (!path) {
          return;
        }
        const routeMeta = _getRegExRoute(path);
        return routeMeta.regExRoute ? routeMeta.matchedRoute : void 0;
      },
      setPath: (path) => {
        const route = model.lookupRoute(path);
        if (!route) {
          return false;
        }
        model.route = route;
        return !!model.route;
      }
    },
    events: {
      onChangeRoutes: () => {
        model.__regExRoutes = void 0;
        if (model.route && model.routes && !Reflect.has(model.routes, model.route.path)) {
          model.route = void 0;
          return;
        }
        _drawRoute();
      },
      onChangingRoute: (newRoute, oldRoute) => {
        if (newRoute && model.routes && Reflect.has(model.routes, newRoute.path)) {
          return newRoute;
        }
        if (oldRoute && model.routes && Reflect.has(model.routes, oldRoute.path)) {
          return oldRoute;
        }
        return void 0;
      },
      onChangeRoute: () => {
        _drawRoute();
      }
    },
    // A route present at creation raised no change events — they are suppressed while a model
    // initialises — so it was never vetted against the table and never drawn: the router showed
    // nothing, or held a route it does not have. By mount the route has landed.
    mount: () => {
      if (model.route && !_hasRoute(model.route)) {
        model.route = void 0;
        return;
      }
      _drawRoute();
    },
    View: () => /* @__PURE__ */ jsx(React.Fragment, { children: model._currentView }, routeKey(model.route))
  };
  const _rootURLTag = "/841408C0-C813-4CE9-9CD4-56968B735962/";
  const model = useUIBase(struct, params);
  return model;
  function _hasRoute(route) {
    return !!model.routes && Reflect.has(model.routes, route.path);
  }
  function _drawRoute() {
    if (!model.route || !model.routes) {
      model._currentView = void 0;
      return;
    }
    const RouteView = model.routes[model.route.path];
    model._currentView = RouteView(model.route.params);
  }
  function _prepareRegExRoutes() {
    if (model.__regExRoutes?.length > 0) {
      return;
    }
    const res = [];
    for (const r of Object.keys(model.routes)) {
      let url = r;
      if (url.startsWith("//")) {
        url = url.replace("//", _rootURLTag);
      }
      const routeUrl = new AppURL(url);
      let regEx = "^";
      const rootParams = {};
      if (!routeUrl.host && !routeUrl.pathname.startsWith("/")) {
        regEx += _escapeRegExp(routeUrl.protocol + routeUrl.pathname);
      } else {
        regEx += routeUrl.host === "_" ? "" : routeUrl.protocol + "\\/\\/" + routeUrl.host;
        const pathParts = routeUrl.pathname.split("/");
        pathParts.splice(0, 1);
        pathParts.map((pathPart) => {
          const p = pathPart.split(":");
          if (p.length > 1) {
            pathPart = p[0] + "([^/?]+)";
            rootParams[p[1]] = null;
          }
          regEx += "\\/" + pathPart;
        });
        if (routeUrl.host !== "_" && routeUrl.pathname === "/" && !r.split("?")[0].endsWith("/")) {
          regEx += "?";
        }
      }
      regEx += "(?:\\?|$)";
      routeUrl.searchParams.forEach((_, key) => {
        if (key.startsWith(":")) {
          rootParams[key.slice(1)] = void 0;
        }
      });
      res.push({ regExPath: new RegExp(regEx, "i"), path: r, params: rootParams, component: model.routes[r] });
    }
    model.__regExRoutes = res;
  }
  function _escapeRegExp(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function _getRegExRoute(path) {
    _prepareRegExRoutes();
    const matchedRoute = {
      path,
      params: void 0
    };
    let regExPath = path;
    if (regExPath.startsWith("//")) {
      regExPath = regExPath.replace("//", _rootURLTag);
    }
    const regExRoute = model.__regExRoutes.find((r) => r.regExPath.test(regExPath));
    if (regExRoute) {
      if (regExRoute.params) {
        const dynPathValues = regExRoute.regExPath.exec(regExPath);
        dynPathValues.splice(0, 1);
        matchedRoute.params = {};
        Object.keys(regExRoute.params).filter((x) => regExRoute.params[x] === null).forEach((p, i) => matchedRoute.params[p] = decodeURLPart(dynPathValues[i]));
        const url = new AppURL(regExPath);
        Object.keys(regExRoute.params).filter((x) => regExRoute.params[x] === void 0).forEach((p) => url.searchParams.has(p) && (matchedRoute.params[p] = url.searchParams.get(p)));
      }
      matchedRoute.path = regExRoute.path;
      if (matchedRoute.path.startsWith(_rootURLTag)) {
        matchedRoute.path = matchedRoute.path.replace(_rootURLTag, "//");
      }
    }
    return { regExRoute, matchedRoute };
  }
}
const Router = UECA.getFC(useRouter);
export {
  Router,
  routeKey,
  useRouter
};
//# sourceMappingURL=router.js.map
