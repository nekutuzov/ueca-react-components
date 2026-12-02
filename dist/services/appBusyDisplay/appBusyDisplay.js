import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useSpinner } from "../../components/misc/spinner/spinner.js";
import { useUIBase } from "../../components/base/uiBase.js";
import { Block } from "../../components/layout/block.js";
function useAppBusyDisplay(params) {
  const struct = {
    props: {
      id: useAppBusyDisplay.name,
      _busySetCount: 0,
      _visible: true
    },
    children: {
      spinner: useSpinner({
        delayTime: 250,
        visible: () => model._busySetCount > 0,
        size: 200,
        color: "info.main"
      })
    },
    messages: {
      "BusyDisplay.Set": async (v) => {
        model._visible = true;
        if (v) {
          model._busySetCount++;
        } else {
          if (model._busySetCount) {
            model._busySetCount--;
          }
        }
      },
      "BusyDisplay.Clear": async () => {
        model._busySetCount = 0;
      },
      "BusyDisplay.SetVisibility": async (v) => {
        model._visible = v;
      }
    },
    View: () => /* @__PURE__ */ jsx(Block, { id: model.htmlId(), children: /* @__PURE__ */ jsx(model.spinner.View, { render: model._visible }) })
  };
  const model = useUIBase(struct, params);
  return model;
}
const AppBusyDisplay = UECA.getFC(useAppBusyDisplay);
export {
  AppBusyDisplay,
  useAppBusyDisplay
};
//# sourceMappingURL=appBusyDisplay.js.map
