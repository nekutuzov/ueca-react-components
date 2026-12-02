import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css              */
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
import { Icon } from "../icon/icon.js";
function useFieldHint(params) {
  const struct = {
    props: {
      id: useFieldHint.name,
      contentView: void 0,
      // Right, not the tooltip default of top: a hint sits on a form row with the next field
      // directly below it, and these explanations run to several lines — opening upward covers
      // the label it belongs to.
      placement: "right",
      // 16px, to sit beside a label.
      size: "md"
    },
    View: () => /* @__PURE__ */ jsx(
      Block,
      {
        id: model.htmlId(),
        className: "ueca-field-hint",
        render: !!model.contentView,
        tabIndex: 0,
        ...model.tooltipProps(model.contentView, { placement: model.placement }),
        children: /* @__PURE__ */ jsx(Icon, { name: "infoHint", size: model.size, color: "primary.main" })
      }
    )
  };
  const model = useUIBase(struct, params);
  return model;
}
const FieldHint = UECA.getFC(useFieldHint);
export {
  FieldHint,
  useFieldHint
};
//# sourceMappingURL=fieldHint.js.map
