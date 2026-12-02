const THEMES = [
  { id: "ueca-light", label: "Light", mode: "light" },
  { id: "ueca-dark", label: "Dark", mode: "dark" }
];
const THEME_STORAGE_KEY = "ueca-theme";
function isThemeId(value, themes = THEMES) {
  return themes.some((t) => t.id === value);
}
function themeIdForMode(mode, themes = THEMES, from) {
  const current = from ? themes.find((t) => t.id === from) : void 0;
  if (current?.mode === mode) {
    return current.id;
  }
  const pair = current && themes.find((t) => t.mode === mode && (t.id === current.pair || t.pair === current.id));
  return pair?.id ?? themes.find((t) => t.mode === mode)?.id ?? themes[0]?.id;
}
function themeMode(id, themes = THEMES) {
  return themes.find((t) => t.id === id)?.mode ?? "light";
}
function preferredThemeId(themes = THEMES) {
  const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  return themeIdForMode(prefersDark ? "dark" : "light", themes);
}
export {
  THEMES,
  THEME_STORAGE_KEY,
  isThemeId,
  preferredThemeId,
  themeIdForMode,
  themeMode
};
//# sourceMappingURL=theme.js.map
