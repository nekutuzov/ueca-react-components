import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
/* empty css            */
import { useUIBase } from "../../base/uiBase.js";
import { resolvePaletteColor } from "../../../foundation/palette.js";
import { asyncSafe } from "../../../foundation/utils.js";
function useNavLink(params) {
  const struct = {
    props: {
      id: useNavLink.name,
      route: void 0,
      color: "primary.main",
      underline: "hover",
      title: void 0,
      disabled: false,
      newTab: false,
      linkView: void 0,
      ariaLabel: void 0,
      _routeURL: void 0
    },
    methods: {
      click: async () => {
        if (model.onClick) {
          await model.onClick(model);
        }
        if (!model.route) {
          return;
        }
        const route = model.beforeNavigate ? await model.beforeNavigate(model.route) : model.route;
        if (!route) {
          return;
        }
        if (model.newTab) {
          await model.openNewTab(route);
        } else {
          await model.goToRoute(route);
        }
      }
    },
    events: {
      onChangeRoute: async () => {
        await _syncRouteURL();
      }
    },
    // Seeded on MOUNT, not on init, and the difference is load-bearing twice over. `init` runs
    // before the first `route` assignment has landed — a route reaching a NavItem is bound
    // through to this child, and that write arrives while the model is still initializing,
    // where change events are suppressed — so the auto onChange above cannot cover it either.
    // And `init` can run while the app is BETWEEN activation cycles, when no model is
    // subscribed to answer the resolution: resolveRoute then yields undefined and the link
    // keeps no href, because nothing changes afterwards to try again. React StrictMode makes
    // that window real on every startup (mount → unmount → mount), which is how the whole main
    // menu lost its hrefs. By `mount` the route has landed and the app is live.
    mount: async () => {
      await _syncRouteURL();
    },
    View: () => {
      const colorStyle = resolvePaletteColor(model.color);
      const underlineClass = `ueca-nav-link-underline-${model.underline}`;
      if (model.disabled) {
        return /* @__PURE__ */ jsx(
          "span",
          {
            id: model.htmlId(),
            className: "ueca-nav-link-disabled",
            children: model.linkView || model.title
          }
        );
      }
      return /* @__PURE__ */ jsx(
        "a",
        {
          id: model.htmlId(),
          className: `ueca-nav-link ${underlineClass}`,
          href: model._routeURL,
          role: model.route ? void 0 : "button",
          tabIndex: model.route ? void 0 : 0,
          target: model.newTab ? "_blank" : void 0,
          rel: model.newTab ? "noopener noreferrer" : void 0,
          "aria-label": model.ariaLabel,
          style: { color: colorStyle },
          onClick: (e) => asyncSafe(async () => await _onLinkClick(e)),
          onKeyDown: model.route ? void 0 : _onActionKeyDown,
          children: model.linkView || model.title
        }
      );
    }
  };
  const model = useUIBase(struct, params);
  return model;
  async function _onLinkClick(e) {
    e.stopPropagation();
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) {
      return;
    }
    e.preventDefault();
    return await model.click();
  }
  function _onActionKeyDown(e) {
    if (e.key !== "Enter" && e.key !== " ") {
      return;
    }
    e.preventDefault();
    asyncSafe(async () => await model.click());
  }
  async function _syncRouteURL() {
    model._routeURL = model.route ? await model.resolveRoute(model.route) : void 0;
  }
}
const NavLink = UECA.getFC(useNavLink);
export {
  NavLink,
  useNavLink
};
//# sourceMappingURL=navLink.js.map
