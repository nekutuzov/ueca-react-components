// Application color palette - centralized color system for all components

type Palette =
    "primary.main" | "primary.light" | "primary.dark" |
    "secondary.main" | "secondary.light" | "secondary.dark" |
    "error.main" | "error.light" | "error.dark" |
    "warning.main" | "warning.light" | "warning.dark" |
    "info.main" | "info.light" | "info.dark" |
    "success.main" | "success.light" | "success.dark" |
    "text.primary" | "text.secondary" | "text.disabled" |
    "background.paper" | "background.default" |
    "action.active" | "action.hover" | "action.selected" | "action.disabled" | "action.disabledBackground" | "action.focus" |
    "menu.hover" | "menu.disabled" | "menu.active" |
    "border.color" | "marker.color" |
    (string & {});

// Maps the palette tokens onto the active theme's CSS variables (defined per theme in
// styles/themes.css, switched via <html data-theme>). Every value is a var(...) reference, so
// anything that resolves a palette token - layout backgrounds, menu tints, borders, the spinner -
// follows a theme switch with no re-render and no change at the call site.
// Change actual colours in styles/themes.css, not here.
const paletteColors: Record<string, string> = {
    // Primary = the theme accent (logo blue). Actions and links.
    "primary.main": "var(--ueca-accent)",
    "primary.light": "var(--ueca-accent-strong)",
    "primary.dark": "var(--ueca-accent-dim)",

    // Secondary (logo green)
    "secondary.main": "var(--ueca-secondary)",
    "secondary.light": "color-mix(in srgb, var(--ueca-secondary) 70%, white)",
    "secondary.dark": "color-mix(in srgb, var(--ueca-secondary) 70%, black)",

    // Error (logo coral)
    "error.main": "var(--ueca-error)",
    "error.light": "color-mix(in srgb, var(--ueca-error) 70%, white)",
    "error.dark": "color-mix(in srgb, var(--ueca-error) 70%, black)",

    // Warning (logo amber)
    "warning.main": "var(--ueca-warning)",
    "warning.light": "color-mix(in srgb, var(--ueca-warning) 70%, white)",
    "warning.dark": "color-mix(in srgb, var(--ueca-warning) 70%, black)",

    // Info
    "info.main": "var(--ueca-info)",
    "info.light": "color-mix(in srgb, var(--ueca-info) 70%, white)",
    "info.dark": "color-mix(in srgb, var(--ueca-info) 70%, black)",

    // Success (logo green)
    "success.main": "var(--ueca-success)",
    "success.light": "color-mix(in srgb, var(--ueca-success) 70%, white)",
    "success.dark": "color-mix(in srgb, var(--ueca-success) 70%, black)",

    // Text
    "text.primary": "var(--ueca-ink)",
    "text.secondary": "var(--ueca-ink-dim)",
    "text.disabled": "var(--ueca-ink-disabled)",

    // Backgrounds
    "background.paper": "var(--ueca-surface)",
    "background.default": "var(--ueca-bg)",

    // Action tints
    "action.active": "var(--ueca-accent)",
    "action.hover": "var(--ueca-hover)",
    "action.selected": "var(--ueca-selected)",
    "action.disabled": "var(--ueca-disabled-ink)",
    "action.disabledBackground": "var(--ueca-disabled-line)",
    "action.focus": "var(--ueca-focus)",

    "menu.hover": "var(--ueca-hover)",
    "menu.disabled": "var(--ueca-disabled-ink)",
    "menu.active": "var(--ueca-selected)",

    "border.color": "var(--ueca-border)",

    // Structural accent (logo amber). Spine markers, chapter numbers, section rules -
    // never anything interactive, which is what keeps it distinct from primary.
    "marker.color": "var(--ueca-marker)",
} as const;

// Helper function to resolve palette color to CSS color
function resolvePaletteColor(color?: Palette): string | undefined {
    if (!color) return undefined;
    // Check if it's a palette token, otherwise return as-is (supports direct CSS colors)
    return paletteColors[color] ?? color;
}

export { Palette, paletteColors, resolvePaletteColor };
