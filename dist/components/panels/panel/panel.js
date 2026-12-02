import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css          */
import { useCloseIconButton } from "../../buttons/iconButton/iconButton.js";
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
function usePanel(params) {
  const struct = {
    props: {
      id: usePanel.name,
      open: true,
      titleView: void 0,
      contentView: void 0,
      closable: true,
      className: void 0,
      padding: void 0,
      sx: void 0
    },
    children: {
      closeButton: useCloseIconButton({
        size: "xsmall",
        title: "Close",
        // Awaited, so the button's click carries a failure in the parent's onClose to the
        // app's error dialog. Called bare, an async one failed as an unhandled rejection.
        onClick: async () => {
          model.open = false;
          if (model.onClose) {
            await model.onClose(model);
          }
        }
      })
    },
    View: () => {
      if (!model.open) {
        return null;
      }
      return /* @__PURE__ */ jsxs(
        Block,
        {
          id: model.htmlId(),
          className: "ueca-panel" + (model.className ? " " + model.className : ""),
          padding: model.padding,
          sx: model.sx,
          children: [
            /* @__PURE__ */ jsx(Block, { className: "ueca-panel-close", render: model.closable, children: /* @__PURE__ */ jsx(model.closeButton.View, {}) }),
            /* @__PURE__ */ jsx(Block, { className: "ueca-panel-title ueca-label", render: !!model.titleView, children: model.titleView }),
            model.contentView
          ]
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const Panel = UECA.getFC(usePanel);
export {
  Panel,
  usePanel
};
//# sourceMappingURL=panel.js.map
