# Themes, colour and icons

## How colour works

A theme is one CSS block of **base tokens** on `:root[data-theme="<id>"]`. Everything else, hover
washes, status ramps, focus rings, chart ink, disabled states, is derived from them in the package's
`themes.css`, so a new theme repaints every component without naming one. No component names a colour.

The package ships `ueca-light` and `ueca-dark` (`THEMES`). AppThemeManager stamps the active one on
`<html data-theme>` and keeps the reader's choice in localStorage; `ThemeToggle` switches light and
dark.

In the app's code, colour is named, never written:

- **Palette names** for a component's `color` or a Block's `backgroundColor`: `"primary.main"`,
  `"primary.light"`, `"primary.dark"`, the same three for `secondary`, `error`, `warning`, `info` and
  `success`, `"text.primary"`, `"text.secondary"`, `"text.disabled"`, `"background.paper"`,
  `"background.default"`, `"action.hover"`, `"action.selected"`, `"border.color"`, `"marker.color"`.
  `resolvePaletteColor(name)` gives the `var(...)` behind one.
- **Status intents** for StatusLabel, Meter, SegmentBar, Icon: `"success" | "info" | "warning" |
  "error" | "primary" | "none"`. Each has a ramp readable in light and dark:
  `--ueca-<intent>-bg`, `-hover`, `-border`, `-ink`.
- **Tokens** in the app's own CSS: `var(--ueca-ink)`, `var(--ueca-surface)`, `var(--ueca-border)`,
  `var(--ueca-accent)`. Sizes, spacing, radii, type, elevation, motion and z-layers are tokens too
  (`tokens.css`, shown on the showcase's `/tokens` page), the same in every theme.

## The base tokens

| Token | |
| --- | --- |
| `--ueca-bg` | page ground |
| `--ueca-surface` | sidebar, cards, dialogs |
| `--ueca-surface-2` | input surface |
| `--ueca-surface-code` | code ground |
| `--ueca-ink`, `--ueca-ink-dim`, `--ueca-ink-disabled` | text: primary, secondary, disabled |
| `--ueca-ink-on-accent` | text on an accent fill |
| `--ueca-border` | hairlines |
| `--ueca-accent`, `--ueca-accent-strong`, `--ueca-accent-dim` | the action colour; hover; pressed |
| `--ueca-marker` | structure (section numbers, rules); never on anything clickable |
| `--ueca-secondary`, `--ueca-error`, `--ueca-warning`, `--ueca-info`, `--ueca-success` | the status bases the ramps derive from |

The code colours (`--ueca-code-keyword`, `-string`, `-number`, `-function`, `-tag`...) are theme
tokens too, shared by CodeBlock and MarkdownPreview.

## Adding a theme

1. **CSS**, loaded after `styles.css`: one block per theme setting the base tokens. A light theme
   inherits the package's light defaults and overrides colour only. A dark theme also states
   `color-scheme: dark`, deeper shadows (`--ueca-shadow-1` to `-3`) and its tooltip colours
   (`--ueca-tooltip-bg`, `-ink`, `-dim`, `-edge`, `-rule`); copy `ueca-dark`'s block in the package's
   `src/styles/themes.css` as the starting point.

   ```css
   :root[data-theme="acme-light"] {
       --ueca-bg: #faf6f0;
       --ueca-surface: #fffdf9;
       --ueca-ink: #2a2118;
       --ueca-accent: #a5501c;
       /* ...the rest of the base tokens */
   }
   ```

2. **The list**, passed to the theme manager, with `pair` naming the other half of the family so the
   light/dark switch stays in it:

   ```ts
   useAppThemeManager({
       themes: [
           ...THEMES,
           { id: "acme-light", label: "Acme light", mode: "light", pair: "acme-dark" },
           { id: "acme-dark", label: "Acme dark", mode: "dark" }
       ],
       storageKey: "acme-theme",
       defaultTheme: "acme-light"   // unset: the first visit follows the OS preference
   })
   ```

3. **The ids**, registered: `themeId: "acme-light" | "acme-dark"` in `Register`.

4. **No flash on reload**: `themeRestoreScript(options)`, given the same options, returns a script
   for the `<head>` of index.html that stamps the stored theme before the first paint. Import it from
   `ueca-react-components/theme-restore` (no React, no DOM) in the build:

   ```ts
   // vite.config.ts
   import { themeRestoreScript } from "ueca-react-components/theme-restore";

   transformIndexHtml: (html) =>
       html.replace("</head>", `<script>${themeRestoreScript({ themes, storageKey: "acme-theme" })}</script></head>`)
   ```

A theme the app renames or drops goes in `retiredThemes: { "old-id": "new-id" }`, so a reader who chose
it keeps a theme of the same kind. The showcase's Theming page (`/theming`) adds two families this
way, with the code.

From a model: `await model.bus.unicast("App.Theme.SetTheme", "acme-dark")`, `App.Theme.ToggleTheme`,
`App.Theme.GetTheme`; answer the broadcast `App.Theme.Changed` to follow a switch.

## Icons

`<Icon name="delete" />` names a **role**, and the registry decides the glyph. The package's roles:
`home layout grid list menu menuCollapse chevronUp chevronDown chevronLeft chevronRight angleUp angleDown
arrowLeft arrowRight sort sortUp sortDown more add addCircle edit delete save check cancel refresh close
copy print exportFile download upload filter search dictate logout success info infoHint warning error
help user account security lock eye eyeSlash settings folder document database table calendar clock
chart email website favorite theme lightMode darkMode healthOk healthWarning healthCritical
healthUnknown`. `iconNames()` lists them, with the app's own.

An app adds roles, or gives a package role another glyph everywhere at once (IconButton kinds, menu
items and tool buttons included):

```ts
import { registerIcons } from "ueca-react-components";

registerIcons({
    rocket: { kind: "svg", component: RocketIcon },          // a new role
    delete: { kind: "svg", component: BinIcon },             // the app's glyph for a package role
    logo: { kind: "url", src: "/logo.svg", alt: "Acme" }     // a new role drawn from an image
});
```

New roles go in `Register` as `iconName: "rocket" | "logo"`. Register the sources once at start,
before the first render: an icon already on screen does not redraw. A glyph component takes
`GlyphProps` (`size`) and draws in `currentColor`, so `color` and `intent` tint it; an image cannot be
tinted. The package's glyphs are exported as
`<Name>Icon` components (`DeleteIcon`, `GitHubIcon`, `NpmIcon`) for a one-off `source`.

Sizes are tokens: `size="xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl"`, or `"inherit"` to
take the surrounding font size.
