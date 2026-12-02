import { jsx, jsxs } from "react/jsx-runtime";
import React__default from "react";
import * as UECA from "ueca-react";
/* empty css                */
import { useUIBase } from "../../base/uiBase.js";
import { asyncSafe } from "../../../foundation/utils.js";
import { ChevronRightIcon } from "../../../icons/icons.js";
function useBreadcrumbs(params) {
  const struct = {
    props: {
      id: useBreadcrumbs.name,
      childrenView: void 0,
      separator: /* @__PURE__ */ jsx("span", { className: "ueca-breadcrumbs-separator", children: /* @__PURE__ */ jsx(ChevronRightIcon, {}) })
    },
    View: () => {
      let childrenToRender = model.childrenView;
      if (React__default.isValidElement(model.childrenView) && model.childrenView.type === React__default.Fragment) {
        childrenToRender = model.childrenView.props.children;
      }
      const children = React__default.Children.toArray(childrenToRender);
      return /* @__PURE__ */ jsx(
        "nav",
        {
          id: model.htmlId(),
          "aria-label": "breadcrumb",
          onClick: () => model.onClick && asyncSafe(() => model.onClick(model)),
          children: /* @__PURE__ */ jsx("ol", { className: "ueca-breadcrumbs", children: children.map((child, index) => /* @__PURE__ */ jsxs(React__default.Fragment, { children: [
            /* @__PURE__ */ jsx("li", { children: child }),
            index < children.length - 1 && model.separator
          ] }, index)) })
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
}
const Breadcrumbs = UECA.getFC(useBreadcrumbs);
export {
  Breadcrumbs,
  useBreadcrumbs
};
//# sourceMappingURL=breadcrumbs.js.map
