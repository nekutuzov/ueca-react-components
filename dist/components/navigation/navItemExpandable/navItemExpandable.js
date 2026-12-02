import { jsxs, jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css                      */
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
import { Col } from "../../layout/col.js";
import { Row } from "../../layout/row.js";
import { ChevronDownIcon } from "../../../icons/icons.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
function useNavItemExpandable(params) {
  const struct = {
    props: {
      id: useNavItemExpandable.name,
      active: false,
      expanded: false,
      icon: void 0,
      text: "",
      mode: "icon-text",
      subItems: []
    },
    methods: {
      // Operated like a disclosure button. As a bare clickable <div> it had no role and no tab
      // stop, so a keyboard user could not open a group at all, in either sidebar state.
      _ParentItemView: () => /* @__PURE__ */ jsx(
        Block,
        {
          className: `ueca-nav-item-expandable ${model.active ? "ueca-active" : ""}`,
          height: model.extent?.height,
          width: model.extent?.width,
          padding: {
            topBottom: "small",
            leftRight: model.mode === "icon-only" ? void 0 : "small"
          },
          cursor: "pointer",
          role: "button",
          tabIndex: 0,
          "aria-expanded": model.expanded,
          "aria-label": model.mode === "icon-only" ? model.text : void 0,
          onClick: () => model.expanded = !model.expanded,
          onKeyDown: _onHeaderKeyDown,
          sx: {
            "--ueca-nav-item-hover": resolvePaletteColor("menu.hover"),
            "--ueca-nav-item-active": resolvePaletteColor("menu.active")
          },
          children: /* @__PURE__ */ jsxs(
            Row,
            {
              horizontalAlign: model.mode === "icon-only" ? "center" : "spaceBetween",
              verticalAlign: "center",
              spacing: model.mode === "icon-only" ? void 0 : "small",
              fill: true,
              children: [
                /* @__PURE__ */ jsxs(
                  Row,
                  {
                    horizontalAlign: model.mode === "icon-only" ? "center" : "left",
                    verticalAlign: "center",
                    spacing: "small",
                    children: [
                      /* @__PURE__ */ jsx(UECA.IF, { condition: model.icon && model.mode !== "text-only", children: model.icon }),
                      /* @__PURE__ */ jsx(UECA.IF, { condition: model.mode !== "icon-only", children: model.text })
                    ]
                  }
                ),
                /* @__PURE__ */ jsx(UECA.IF, { condition: model.mode !== "icon-only", children: /* @__PURE__ */ jsx("div", { style: {
                  transform: model.expanded ? "rotate(180deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                  display: "flex",
                  alignItems: "center"
                }, children: /* @__PURE__ */ jsx(ChevronDownIcon, {}) }) })
              ]
            }
          )
        }
      ),
      // Shown in the icon rail too. Hiding the sub-items there left the collapsed rail with only
      // the group's own glyph, whose click then toggled `expanded` with nothing visible to show
      // for it — so every item in the group was unreachable without first widening the menu.
      // Sub-items carry their own icon and, collapsed, their own tooltip, so they stand alone.
      _SubMenuView: () => /* @__PURE__ */ jsx(UECA.IF, { condition: model.expanded, children: /* @__PURE__ */ jsx(Col, { spacing: "none", padding: model.mode === "icon-only" ? void 0 : { left: "medium" }, children: model.subItems.map((subItem, index) => /* @__PURE__ */ jsx(subItem.View, {}, index)) }) })
    },
    View: () => /* @__PURE__ */ jsxs(Block, { id: model.htmlId(), children: [
      /* @__PURE__ */ jsx(model._ParentItemView, {}),
      /* @__PURE__ */ jsx(model._SubMenuView, {})
    ] })
  };
  const model = useUIBase(struct, params);
  return model;
  function _onHeaderKeyDown(e) {
    if (e.key !== "Enter" && e.key !== " ") {
      return;
    }
    e.preventDefault();
    model.expanded = !model.expanded;
  }
}
const NavItemExpandable = UECA.getFC(useNavItemExpandable);
export {
  NavItemExpandable,
  useNavItemExpandable
};
//# sourceMappingURL=navItemExpandable.js.map
