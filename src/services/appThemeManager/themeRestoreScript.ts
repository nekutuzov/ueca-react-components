import { THEME_STORAGE_KEY, ThemeDescriptor, ThemeId, THEMES } from "ueca-react-components";

type ThemeRestoreOptions = {
    themes?: ThemeDescriptor[];
    storageKey?: string;
    defaultTheme?: ThemeId;
    retiredThemes?: Record<string, ThemeId>;
};

// The inline script for the <head> of an app's index.html, before any stylesheet. It stamps
// <html data-theme> before the first paint, so a reload in a dark theme does not flash the light one
// while the bundle - and the theme manager in it - is still loading.
//
// It applies exactly AppThemeManager's rules: the stored choice when it is one of `themes`, or the
// theme that took its place when it is one of `retiredThemes`, else `defaultTheme`, else the first
// theme matching the OS light/dark preference. Pass it the same
// options the app passes to useAppThemeManager. With Vite:
//
//     transformIndexHtml: (html) => html.replace("</head>", `<script>${themeRestoreScript(opts)}</script></head>`)
//
// or print it once and paste it into index.html.
function themeRestoreScript(options?: ThemeRestoreOptions): string {
    const config = {
        key: options?.storageKey ?? THEME_STORAGE_KEY,
        themes: (options?.themes ?? THEMES).map((t) => [t.id, t.mode]),
        fallback: options?.defaultTheme ?? null,
        retired: options?.retiredThemes ?? {}
    };
    // Safe inside a <script> element: a "<" in a theme id cannot close it.
    const json = JSON.stringify(config).split("<").join(String.fromCharCode(92) + "u003c");
    return [
        "(function () {",
        "    var c = " + json + ";",
        "    var modes = {};",
        "    c.themes.forEach(function (t) { modes[t[0]] = t[1]; });",
        "    var known = function (id) { return typeof id === \"string\" && Object.prototype.hasOwnProperty.call(modes, id); };",
        "    var id;",
        "    try { id = localStorage.getItem(c.key); } catch (e) { /* private browsing or blocked site data */ }",
        "    for (var hops = 0; !known(id) && typeof id === \"string\" && Object.prototype.hasOwnProperty.call(c.retired, id) && hops < 10; hops++) {",
        "        id = c.retired[id];",
        "    }",
        "    if (!known(id)) {",
        "        id = known(c.fallback) ? c.fallback : null;",
        "    }",
        "    if (!id) {",
        "        var want = window.matchMedia && window.matchMedia(\"(prefers-color-scheme: dark)\").matches ? \"dark\" : \"light\";",
        "        for (var i = 0; i < c.themes.length && !id; i++) {",
        "            if (c.themes[i][1] === want) { id = c.themes[i][0]; }",
        "        }",
        "        if (!id && c.themes.length) { id = c.themes[0][0]; }",
        "    }",
        "    var el = document.documentElement;",
        "    el.setAttribute(\"data-theme\", id);",
        "    el.setAttribute(\"data-color-mode\", modes[id] || \"light\");",
        "})();"
    ].join("\n");
}

export { ThemeRestoreOptions, themeRestoreScript };
