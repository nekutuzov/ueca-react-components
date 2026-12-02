import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css               */
import { useUIBase } from "../../base/uiBase.js";
function useFieldLabel(params) {
  const struct = {
    props: {
      id: useFieldLabel.name,
      labelView: void 0,
      hintView: void 0,
      secondaryView: void 0
    },
    View: () => /* @__PURE__ */ jsxs("span", { id: model.htmlId(), className: "ueca-field-label", children: [
      model.labelView,
      model.hintView,
      !!model.secondaryView && /* @__PURE__ */ jsx("span", { className: "ueca-field-label-secondary", children: model.secondaryView })
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
}
const FieldLabel = UECA.getFC(useFieldLabel);
function fieldLabelText(labelView) {
  if (UECA.isString(labelView)) {
    return labelView;
  }
  const inner = labelView?.props?.labelView;
  if (UECA.isString(inner)) {
    return inner;
  }
  return void 0;
}
export {
  FieldLabel,
  fieldLabelText,
  useFieldLabel
};
//# sourceMappingURL=fieldLabel.js.map
