import { THEMES, THEME_STORAGE_KEY } from "../../foundation/theme.js";
function themeRestoreScript(options) {
  const config = {
    key: options?.storageKey ?? THEME_STORAGE_KEY,
    themes: (options?.themes ?? THEMES).map((t) => [t.id, t.mode]),
    fallback: options?.defaultTheme ?? null,
    retired: options?.retiredThemes ?? {}
  };
  const json = JSON.stringify(config).split("<").join(String.fromCharCode(92) + "u003c");
  return [
    "(function () {",
    "    var c = " + json + ";",
    "    var modes = {};",
    "    c.themes.forEach(function (t) { modes[t[0]] = t[1]; });",
    '    var known = function (id) { return typeof id === "string" && Object.prototype.hasOwnProperty.call(modes, id); };',
    "    var id;",
    "    try { id = localStorage.getItem(c.key); } catch (e) { /* private browsing or blocked site data */ }",
    '    for (var hops = 0; !known(id) && typeof id === "string" && Object.prototype.hasOwnProperty.call(c.retired, id) && hops < 10; hops++) {',
    "        id = c.retired[id];",
    "    }",
    "    if (!known(id)) {",
    "        id = known(c.fallback) ? c.fallback : null;",
    "    }",
    "    if (!id) {",
    '        var want = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";',
    "        for (var i = 0; i < c.themes.length && !id; i++) {",
    "            if (c.themes[i][1] === want) { id = c.themes[i][0]; }",
    "        }",
    "        if (!id && c.themes.length) { id = c.themes[0][0]; }",
    "    }",
    "    var el = document.documentElement;",
    '    el.setAttribute("data-theme", id);',
    '    el.setAttribute("data-color-mode", modes[id] || "light");',
    "})();"
  ].join("\n");
}
export {
  themeRestoreScript
};
//# sourceMappingURL=themeRestoreScript.js.map
