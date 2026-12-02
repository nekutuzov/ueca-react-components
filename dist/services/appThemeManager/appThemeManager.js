import * as UECA from "ueca-react";
import { useBase } from "../../components/base/base.js";
import { THEME_STORAGE_KEY, THEMES, themeIdForMode, themeMode, isThemeId, preferredThemeId } from "../../foundation/theme.js";
function useAppThemeManager(params) {
  const struct = {
    props: {
      id: useAppThemeManager.name,
      themes: THEMES,
      storageKey: THEME_STORAGE_KEY,
      defaultTheme: void 0,
      retiredThemes: void 0,
      theme: void 0
    },
    methods: {
      apply: async (id) => {
        id = _successor(id);
        if (!isThemeId(id, model.themes)) {
          return;
        }
        model.theme = id;
        _stamp(id);
        _store(id);
        await model.bus.broadcast("", "App.Theme.Changed", { theme: id, mode: themeMode(id, model.themes) });
      },
      toggle: async () => {
        const next = themeIdForMode(themeMode(model.theme, model.themes) === "dark" ? "light" : "dark", model.themes, model.theme);
        await model.apply(next);
        return next;
      }
    },
    messages: {
      "App.Theme.GetTheme": async () => model.theme,
      "App.Theme.SetTheme": async (id) => await model.apply(id),
      "App.Theme.ToggleTheme": async () => await model.toggle(),
      "App.Theme.ListThemes": async () => model.themes,
      "App.Theme.GetMode": async () => themeMode(model.theme, model.themes),
      "App.Theme.SetMode": async (mode) => await model.apply(themeIdForMode(mode, model.themes, model.theme))
    },
    // Resolved in constr, not init: another model's init may ask for the mode, and an async
    // init would not have run yet. Everything this needs (localStorage, matchMedia) is
    // synchronous, so there is no reason to defer it.
    constr: () => {
      const id = _restore();
      model.theme = id;
      _stamp(id);
    }
  };
  const model = useBase(struct, params);
  return model;
  function _restore() {
    const stored = _read();
    if (isThemeId(stored, model.themes)) {
      return stored;
    }
    const successor = _successor(stored);
    if (successor !== stored && isThemeId(successor, model.themes)) {
      _store(successor);
      return successor;
    }
    return isThemeId(model.defaultTheme, model.themes) ? model.defaultTheme : preferredThemeId(model.themes);
  }
  function _successor(id) {
    const seen = /* @__PURE__ */ new Set();
    while (id && model.retiredThemes && Object.prototype.hasOwnProperty.call(model.retiredThemes, id) && !seen.has(id)) {
      seen.add(id);
      id = model.retiredThemes[id];
    }
    return id;
  }
  function _stamp(id) {
    const html = document.documentElement;
    html.setAttribute("data-theme", id);
    html.setAttribute("data-color-mode", themeMode(id, model.themes));
  }
  function _read() {
    try {
      return window.localStorage.getItem(model.storageKey);
    } catch {
      return void 0;
    }
  }
  function _store(id) {
    try {
      window.localStorage.setItem(model.storageKey, id);
    } catch {
    }
  }
}
const AppThemeManager = UECA.getFC(useAppThemeManager);
export {
  AppThemeManager,
  useAppThemeManager
};
//# sourceMappingURL=appThemeManager.js.map
