import { jsx, jsxs } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css            */
import { useNavLink } from "../navLink/navLink.js";
import { useUIBase } from "../../base/uiBase.js";
import { Block } from "../../layout/block.js";
import { Row } from "../../layout/row.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { routeKey } from "../router.js";
function useNavItem(params) {
  const struct = {
    props: {
      id: useNavItem.name,
      active: false,
      route: UECA.bind(() => model.navLink, "route"),
      disabled: UECA.bind(() => model.navLink, "disabled"),
      newTab: UECA.bind(() => model.navLink, "newTab"),
      text: UECA.bind(() => model.navLink, "title"),
      icon: void 0,
      mode: "icon-text"
    },
    children: {
      navLink: useNavLink({
        underline: "none",
        linkView: () => /* @__PURE__ */ jsx(model._linkView, {}),
        // With the label hidden, the link's only content is an aria-hidden glyph, so it would
        // have no accessible name at all. The visible label names it in every other mode.
        ariaLabel: () => model.mode === "icon-only" ? model.text : void 0,
        onClick: async () => {
          await model.onClick?.(model);
        },
        beforeNavigate: async (route) => {
          const currentRoute = await model.getRoute();
          if (routeKey(currentRoute) !== routeKey(route)) {
            return route;
          }
        }
      })
    },
    methods: {
      _linkView: () => {
        const tip = model.mode === "icon-only" && model.text ? model.tooltipProps(model.text, { placement: "right" }) : void 0;
        return /* @__PURE__ */ jsx(
          Block,
          {
            onMouseEnter: tip?.onMouseEnter,
            onMouseLeave: tip?.onMouseLeave,
            className: `ueca-nav-item ${model.active ? "ueca-active" : ""} ${model.disabled ? "ueca-disabled" : ""}`,
            height: model.extent?.height,
            width: model.extent?.width,
            padding: {
              topBottom: "small",
              leftRight: model.mode === "icon-only" ? void 0 : "small"
            },
            cursor: model.disabled ? "default" : "pointer",
            sx: {
              "--ueca-nav-item-hover": resolvePaletteColor("menu.hover"),
              "--ueca-nav-item-disabled": resolvePaletteColor("menu.disabled"),
              "--ueca-nav-item-active": resolvePaletteColor("menu.active")
            },
            children: /* @__PURE__ */ jsxs(
              Row,
              {
                horizontalAlign: model.mode === "icon-only" ? "center" : "left",
                verticalAlign: "center",
                spacing: model.mode === "icon-only" ? void 0 : "small",
                fill: true,
                children: [
                  /* @__PURE__ */ jsx(UECA.IF, { condition: model.icon && model.mode !== "text-only", children: model.icon }),
                  /* @__PURE__ */ jsx(UECA.IF, { condition: model.mode !== "icon-only", children: model.text })
                ]
              }
            )
          }
        );
      }
    },
    View: () => /* @__PURE__ */ jsx(Block, { id: model.htmlId(), className: "ueca-nav-item-host", children: /* @__PURE__ */ jsx(model.navLink.View, {}) })
  };
  const model = useUIBase(struct, params);
  return model;
}
const NavItem = UECA.getFC(useNavItem);
export {
  NavItem,
  useNavItem
};
//# sourceMappingURL=navItem.js.map
