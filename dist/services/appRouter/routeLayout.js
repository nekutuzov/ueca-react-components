import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useRouter } from "../../components/navigation/router.js";
import { useUIBase } from "../../components/base/uiBase.js";
function useRouteLayoutBase(extStruct, params) {
  const struct = {
    props: {
      routes: {},
      // The router's own route, read and written through: a route the router refuses is never
      // taken, so the layout cannot hold one that is not showing. Bound the other way (this prop
      // fed into the router's params) nothing at the source refused what the router's
      // onChangingRoute rejected, and the binding retried until UECA reported it had not settled.
      route: UECA.bind(() => model.router.route, (route) => {
        model.router.route = route;
      })
    },
    children: {
      router: useRouter({ routes: () => model.routes })
    },
    methods: {
      lookupRoute: (path) => model.router.lookupRoute(path)
    },
    View: () => /* @__PURE__ */ jsx(model.router.View, {})
  };
  const model = UECA.useExtendedComponent(struct, extStruct, params, useUIBase);
  return model;
}
function useRouteLayout(params) {
  const struct = {
    props: {
      id: useRouteLayout.name
    }
  };
  const model = useRouteLayoutBase(struct, params);
  return model;
}
const RouteLayout = UECA.getFC(useRouteLayout);
export {
  RouteLayout,
  useRouteLayout,
  useRouteLayoutBase
};
//# sourceMappingURL=routeLayout.js.map
