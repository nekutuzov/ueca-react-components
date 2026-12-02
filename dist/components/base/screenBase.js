import * as UECA from "ueca-react";
import { useUIBase } from "./uiBase.js";
function useScreenBase(extStruct, params) {
  const struct = {
    props: {
      id: useScreenBase.name,
      routeParams: {}
    },
    methods: {
      updateRouteParams: async (params2, patch) => {
        await model.setRouteParams(params2, !!patch);
        const route = await model.getRoute();
        model.routeParams = route.params;
      }
    },
    init: () => {
    }
  };
  const model = UECA.useExtendedComponent(struct, extStruct, params, useUIBase);
  return model;
}
export {
  useScreenBase
};
//# sourceMappingURL=screenBase.js.map
