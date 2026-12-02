import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { useIconButton } from "../../buttons/iconButton/iconButton.js";
import { useUIBase } from "../../base/uiBase.js";
import { SunIcon, MoonIcon } from "../../../icons/icons.js";
function useThemeToggle(params) {
  const struct = {
    props: {
      id: useThemeToggle.name,
      mode: "light"
    },
    children: {
      button: useIconButton({
        // Getters, not constants: the icon and the label have to follow model.mode.
        iconView: () => model.mode === "dark" ? /* @__PURE__ */ jsx(SunIcon, {}) : /* @__PURE__ */ jsx(MoonIcon, {}),
        title: () => model.mode === "dark" ? "Switch to light theme" : "Switch to dark theme",
        color: "inherit",
        onClick: () => model.toggle()
      })
    },
    methods: {
      toggle: async () => {
        await model.bus.unicast("App.Theme.ToggleTheme");
        await model.button.hideTooltip();
      }
    },
    messages: {
      "App.Theme.Changed": async (p) => {
        model.mode = p.mode;
      }
    },
    init: async () => {
      model.mode = await model.bus.unicast("App.Theme.GetMode");
    },
    View: () => /* @__PURE__ */ jsx("div", { id: model.htmlId(), className: "ueca-theme-toggle", children: /* @__PURE__ */ jsx(model.button.View, {}) })
  };
  const model = useUIBase(struct, params);
  return model;
}
const ThemeToggle = UECA.getFC(useThemeToggle);
export {
  ThemeToggle,
  useThemeToggle
};
//# sourceMappingURL=themeToggle.js.map
