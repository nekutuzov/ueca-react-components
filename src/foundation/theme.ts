import type { RegisteredThemeId } from "./register";

// The theme registry. Each theme id has a matching :root[data-theme="<id>"] block of colour tokens
// (the package's two are in styles/themes.css); `mode` drives <html data-color-mode>, which the
// markdown preview and native form controls read.
//
// An app adds a theme with one CSS block and one entry here, passed to the theme manager. Every
// function below takes the list it should consult and defaults to the package's.

type ThemeId = RegisteredThemeId;

type ThemeMode = "light" | "dark";

// `pair` names the same theme in the other mode, so switching between light and dark keeps a family
// together. Naming it on one side of the pair is enough.
type ThemeDescriptor = { id: ThemeId; label: string; mode: ThemeMode; pair?: ThemeId };

const THEMES: ThemeDescriptor[] = [
    { id: "ueca-light", label: "Light", mode: "light" },
    { id: "ueca-dark", label: "Dark", mode: "dark" },
];

// Where the theme manager keeps the reader's choice. An app passes its own key to the manager (and
// uses the same one in its no-flash restore script).
const THEME_STORAGE_KEY = "ueca-theme";

function isThemeId(value: string, themes: ThemeDescriptor[] = THEMES): value is ThemeId {
    return themes.some((t) => t.id === value);
}

// The theme of that mode. Coming `from` a theme, that theme itself when it already has the mode,
// else its pair; otherwise the first theme of that mode in the list.
function themeIdForMode(mode: ThemeMode, themes: ThemeDescriptor[] = THEMES, from?: ThemeId): ThemeId {
    const current = from ? themes.find((t) => t.id === from) : undefined;
    if (current?.mode === mode) {
        return current.id;
    }
    const pair = current && themes.find((t) => t.mode === mode && (t.id === current.pair || t.pair === current.id));
    return pair?.id ?? themes.find((t) => t.mode === mode)?.id ?? themes[0]?.id;
}

// An unknown id reads as light.
function themeMode(id: ThemeId, themes: ThemeDescriptor[] = THEMES): ThemeMode {
    return themes.find((t) => t.id === id)?.mode ?? "light";
}

// First visit follows the OS preference; after that the stored choice wins.
function preferredThemeId(themes: ThemeDescriptor[] = THEMES): ThemeId {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    return themeIdForMode(prefersDark ? "dark" : "light", themes);
}

export {
    ThemeId, ThemeMode, ThemeDescriptor, THEMES, THEME_STORAGE_KEY,
    isThemeId, themeIdForMode, themeMode, preferredThemeId
};
