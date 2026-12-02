import * as UECA from "ueca-react";
import { useBase } from "./base.js";
function useUIBase(extStruct, params) {
  const struct = {
    props: {
      extent: void 0,
      zIndex: void 0
    },
    methods: {
      enterModalMode: () => {
        model.zIndex = (model.activeModalDialog()?.zIndex ?? 900) + 100;
        _modalStack.push(model);
      },
      leaveModalMode: () => {
        const index = _modalStack.indexOf(model);
        if (index !== -1) {
          _modalStack.splice(index, 1);
        }
      },
      activeModalDialog: () => _modalStack[_modalStack.length - 1]
    }
  };
  const model = UECA.useExtendedComponent(struct, extStruct, params, useBase);
  return model;
}
const _modalStack = [];
export {
  useUIBase
};
//# sourceMappingURL=uiBase.js.map
