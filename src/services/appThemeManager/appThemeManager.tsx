import * as UECA from "ueca-react";
import {
    BaseModel, BaseParams, BaseStruct, isThemeId, preferredThemeId, THEME_STORAGE_KEY, ThemeDescriptor, ThemeId,
    themeIdForMode, themeMode, THEMES, useBase
} from "ueca-react-components";

// Owns the active theme: stamps it on <html data-theme>/<html data-color-mode>, persists the
// choice, and answers theme queries over the bus. The token values for each theme live in CSS
// (the package's two in styles/themes.css); this service only decides which block is active.
//
// An app with themes of its own passes the list, and its own storage key:
//
//     themeManager: useAppThemeManager({ themes: [...THEMES, ACME], storageKey: "acme-theme" })
//
// and uses the same values in its no-flash restore script (themeRestoreScript).
//
// A theme the app renames or drops is named in `retiredThemes` with the theme that takes its place,
// so a reader who chose it keeps a theme of the same kind (a dark one stays dark) instead of falling
// back to the default or the OS preference:
//
//     useAppThemeManager({ themes, retiredThemes: { "acme-dark": "acme-midnight" } })
type AppThemeManagerStruct = BaseStruct<{
    props: {
        // The themes this app offers. Each id needs a :root[data-theme="<id>"] block of colour tokens.
        themes: ThemeDescriptor[];
        // Where the reader's choice is kept between visits.
        storageKey: string;
        // The theme for a first visit. Unset, the first visit follows the OS light/dark preference.
        defaultTheme: ThemeId;
        // Theme ids the app no longer offers, each with the theme that took its place. A stored or
        // requested retired id is read as its successor, and the stored choice is rewritten.
        retiredThemes: Record<string, ThemeId>;
        theme: ThemeId;
    };

    methods: {
        apply: (id: ThemeId) => Promise<void>;
        toggle: () => Promise<ThemeId>;
    };
}>;

type AppThemeManagerParams = BaseParams<AppThemeManagerStruct>;
type AppThemeManagerModel = BaseModel<AppThemeManagerStruct>;

function useAppThemeManager(params?: AppThemeManagerParams): AppThemeManagerModel {
    const struct: AppThemeManagerStruct = {
        props: {
            id: useAppThemeManager.name,
            themes: THEMES,
            storageKey: THEME_STORAGE_KEY,
            defaultTheme: undefined,
            retiredThemes: undefined,
            theme: undefined
        },

        methods: {
            apply: async (id) => {
                id = _successor(id) as ThemeId;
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

    // Private methods
    function _restore(): ThemeId {
        // The no-flash script in index.html already stamped this before first paint; reading it
        // back keeps the two in agreement instead of guessing a second time.
        const stored = _read();
        if (isThemeId(stored, model.themes)) {
            return stored;
        }
        const successor = _successor(stored);
        if (successor !== stored && isThemeId(successor, model.themes)) {
            // The retired id leaves storage, so the choice reads as the theme in use from now on.
            _store(successor);
            return successor;
        }
        return isThemeId(model.defaultTheme, model.themes) ? model.defaultTheme : preferredThemeId(model.themes);
    }

    // What a retired theme id became, following a chain of renames; any other id as it is.
    function _successor(id: string): string {
        const seen = new Set<string>();
        while (id && model.retiredThemes && Object.prototype.hasOwnProperty.call(model.retiredThemes, id) && !seen.has(id)) {
            seen.add(id);
            id = model.retiredThemes[id];
        }
        return id;
    }

    function _stamp(id: ThemeId) {
        const html = document.documentElement;
        html.setAttribute("data-theme", id);
        html.setAttribute("data-color-mode", themeMode(id, model.themes));
    }

    function _read(): string {
        // Private browsing and blocked site data both throw here rather than returning null.
        try {
            return window.localStorage.getItem(model.storageKey);
        } catch {
            return undefined;
        }
    }

    function _store(id: ThemeId) {
        try {
            window.localStorage.setItem(model.storageKey, id);
        } catch {
            // Preference simply will not survive the reload.
        }
    }
}

const AppThemeManager = UECA.getFC(useAppThemeManager);

export { AppThemeManagerParams, AppThemeManagerModel, useAppThemeManager, AppThemeManager };
