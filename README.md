![UECA](https://raw.githubusercontent.com/nekutuzov/ueca-react-components/HEAD/assets/ueca-logo.png)
# ueca-react-components

[![npm version](https://img.shields.io/npm/v/ueca-react-components.svg)](https://www.npmjs.com/package/ueca-react-components)
[![AI agents: skill included](https://img.shields.io/badge/AI%20agents-skill%20included-8a2be2.svg)](#for-ai-coding-agents)
[![license](https://img.shields.io/npm/l/ueca-react-components.svg)](https://github.com/nekutuzov/ueca-react-components/blob/master/LICENSE)
[![runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen.svg)](https://github.com/nekutuzov/ueca-react-components/blob/master/package.json)
[![ueca-react](https://img.shields.io/npm/dependency-version/ueca-react-components/peer/ueca-react.svg)](https://www.npmjs.com/package/ueca-react)
[![react](https://img.shields.io/npm/dependency-version/ueca-react-components/peer/react.svg?color=61dafb)](https://react.dev)

Standard components and services for [UECA-React](https://www.npmjs.com/package/ueca-react)
applications: about fifty controls (layout, buttons, inputs, overlays, tables, lists, charts) and the
services an app runs on (dialogs, alerts, the busy display, tooltips, routing, light/dark theming).
Plain HTML, CSS and SVG, with no UI library underneath. Every component is a UECA component, written
the same way as the ones in your app.

- **[See every component live, and try them in the Playground](https://nekutuzov.github.io/ueca-react-components/)**
- [UECA-React documentation](https://nekutuzov.github.io/ueca-react-doc/)
- [Source](https://github.com/nekutuzov/ueca-react-components)

## Install

```bash
npm install ueca-react-components ueca-react mobx mobx-react react react-dom
```

React 19 and ueca-react 3.2 (`~3.2.1`). Four entries have optional peers of their own: `/code` needs
`refractor`, `/charts` needs `plotly.js-cartesian-dist-min`, `/markdown` needs
`@uiw/react-markdown-preview`, and `/testing` needs `vitest` and `@testing-library/react`.

**Versions follow ueca-react.** 3.2.x is built and tested against ueca-react 3.2, and installs only
beside it: MAJOR.MINOR is ueca-react's line, PATCH is this package's own (new components, fixes).
Nothing breaks within a line. A new ueca-react line gets a release of this package of the same
MAJOR.MINOR; if npm reports a conflict on `ueca-react`, its newest line is ahead of this package, and
`ueca-react@3.2` installs the one this release takes.

## Quick start

Load the stylesheet once, before your own CSS, and start the app:

```tsx
// main.tsx
import "ueca-react-components/styles.css";
import "./appRegister";
import { runApplication } from "ueca-react-components";
import { App } from "./app";

runApplication(() => <App id={"app"} />, "root");
```

The app owns the services, once. Every component reaches them over the message bus, holding no
reference:

```tsx
// app.tsx
import * as UECA from "ueca-react";
import {
    AppBrowsingHistoryModel, AppRouterModel, AppThemeManagerModel, Col, RouteLayoutModel, UecaServicesModel,
    UIBaseModel, UIBaseParams, UIBaseStruct, useAppBrowsingHistory, useAppRouter, useAppThemeManager,
    useRouteLayout, useUecaServices, useUIBase
} from "ueca-react-components";
import { appRoutes } from "./appRoutes";

type AppStruct = UIBaseStruct<{
    children: {
        history: AppBrowsingHistoryModel;
        themeManager: AppThemeManagerModel;
        services: UecaServicesModel;
        layout: RouteLayoutModel;
        router: AppRouterModel;
    };
}>;

function useApp(params?: UIBaseParams<AppStruct>): UIBaseModel<AppStruct> {
    const struct: AppStruct = {
        props: { id: useApp.name },

        children: {
            history: useAppBrowsingHistory({ appTitle: "My app" }),
            themeManager: useAppThemeManager({ storageKey: "my-app-theme" }),
            services: useUecaServices(),
            layout: useRouteLayout({ routes: appRoutes }),
            router: useAppRouter({ layouts: () => [model.layout] })
        },

        View: () =>
            <Col id={model.htmlId()} fill spacing={"none"}>
                <model.router.View />
                <model.services.View />
            </Col>
    };

    const model = useUIBase(struct, params);
    return model;
}

const App = UECA.getFC(useApp);
export { App };
```

Routes are a table of paths to views:

```tsx
// appRoutes.tsx
import { Route } from "ueca-react-components";

const appRoutes = {
    "/": () => <HomeScreen id={"home"} />,
    "/users/:id": (params) => <UserScreen id={"user"} userId={String(params?.id)} />
};

type AppRoute = Route<typeof appRoutes>;

export { appRoutes, AppRoute };
```

Tell the package about your app's own types once, and the base chain, the bus, `NavLink`,
`goToRoute` and `Icon` check them. Every field is optional:

```ts
// appRegister.ts, imported once by main.tsx
import type { AppRoute } from "./appRoutes";

declare module "ueca-react-components" {
    interface Register {
        route: AppRoute;           // the union of your route tables
        // message: AppMessage;    // your own bus messages (the package's are always included)
        // storageKey: "settings"; // the keys you keep in localStorage
        // themeId: "acme";        // themes you add beside ueca-light and ueca-dark
        // iconName: "rocket";     // icon roles you add with registerIcons
    }
}
```

From there a screen is an ordinary UECA component that uses the package's controls, and asks the
services for what it needs: `model.dialogYesNo(...)`, `model.dialogChoose(...)`,
`model.alertSuccess(...)`, `model.runWithBusyDisplay(...)`, `model.goToRoute(...)`.

## Theming

- **Two themes in the box**, `ueca-light` and `ueca-dark`, with the reader's choice kept in
  localStorage. `<ThemeToggle id="themeToggle" />` switches them.
- **A theme is one block of colour tokens** (`:root[data-theme="acme"] { --ueca-bg: ...; ... }`).
  Every hover wash, status ramp, focus ring and chart colour is derived from its base tokens, and no
  component names a colour, so a new theme restyles every control at once. Add it to the list the
  theme manager takes, and name its pair so the light/dark switch keeps the family:
  `useAppThemeManager({ themes: [...THEMES, { id: "acme", label: "Acme", mode: "light", pair: "acme-dark" }, ...] })`.
- **No flash on reload.** `themeRestoreScript` stamps the stored theme on `<html>` before the first
  paint. Import it from `ueca-react-components/theme-restore`, a light entry with no React or DOM,
  and put it in `index.html` from your build (a Vite `transformIndexHtml` plugin, for example).

The [Theming page](https://nekutuzov.github.io/ueca-react-components/?route=/theming) adds two theme
families the way an app does, with the code.

## When you need something the package does not have

- **Compose.** Build a new component out of existing ones: the standard UECA way.
- **Eject.** Copy a component's folder into your app and change it freely:

  ```bash
  npx ueca-react-components eject button   # into src/components/button/, with its CSS and test
  ```

  The source ships in the package, and the copy compiles unchanged: it imports what it shares from
  `"ueca-react-components"`, like your own code. Its own CSS classes are renamed `ueca-*` to `app-*`
  (`--prefix` picks another), so the package's stylesheet leaves it alone. It takes a folder name or
  anything the folder exports (`SaveButton`, `useTable`); `--dest` puts it elsewhere, `--no-tests`
  leaves its test behind, `--list` lists what can be ejected. Your code imports the copy by its path;
  the package's own components keep the original.

## For AI coding agents

The package ships an agent skill: a catalogue of every component and service (what it is for, when to
take another, its key members, its source and its showcase page), the conventions they share, and how
to wire the services, theme, test, compose and eject. Copy it into your app beside ueca-react's own
skills:

```bash
npx ueca-react-skills              # ueca-react's: the UECA component pattern
npx ueca-react-components skills   # this package's: which component does what
```

Both land in `.claude/skills/`; `--dest <path>` writes them elsewhere. Installing the package writes
nothing into your project; to keep the copy in step with upgrades, add a postinstall of your own:
`"postinstall": "ueca-react-skills --auto && ueca-react-components skills --auto"`. More in
[skills/README.md](https://github.com/nekutuzov/ueca-react-components/blob/master/skills/README.md).

## Entries

| Import | What it holds |
| --- | --- |
| `ueca-react-components` | The components, the services, and the foundation they share (the message contract, `Register`, icons, palette, utilities). |
| `ueca-react-components/styles.css` | Every component's CSS, the tokens and the themes, in one stylesheet. Import it once. |
| `ueca-react-components/testing` | Helpers for testing UECA components with Vitest and Testing Library. |
| `ueca-react-components/code` | `CodeBlock`: a highlighted code listing with a copy button. |
| `ueca-react-components/markdown` and `/markdown.css` | `MarkdownPreview`: a markdown article in the app's theme. |
| `ueca-react-components/charts` | `Chart`: a Plotly figure that wears the app's theme. |
| `ueca-react-components/theme-restore` | `themeRestoreScript`, for build tools: free of React, ueca-react and the DOM. |

The compiled JavaScript imports no CSS, so an app's test runner loads the package through Node with
no configuration.

## Testing

`ueca-react-components/testing` is what this package's own tests use, more than 2,500 of them. Call
`setupUecaTests()` in your Vitest setup file: it stubs the browser APIs jsdom lacks, fails a test that
left a UECA error unreported, and resets what an app leaves behind after each test.

```ts
// setupTests.ts
import { setupUecaTests } from "ueca-react-components/testing";

setupUecaTests({ startUrl: "/" });
```

```tsx
import { mount, settle, stubMessages } from "ueca-react-components/testing";

it("asks before deleting", async () => {
    const bus = await stubMessages({ "Dialog.ActionConfirmation": vi.fn(async () => true) });
    const { model } = await mount(OrderScreen, { id: "orders" });

    await model.deleteOrder("order-1");
    await settle();

    expect(bus["Dialog.ActionConfirmation"]).toHaveBeenCalledOnce();
});
```

A UECA component draws nothing on its first render: `mount` waits for it, and `settle` waits for the
changes a test makes. `stubMessages` mounts a stand-in that answers messages; `stubBus` answers only
the messages it names, passes the rest to whatever answers them, and records every call in order, for
a test of what a model tells the rest of the app. `mount(C, params, { reactStrictMode: true })` renders
under React.StrictMode.

## Code

```bash
npm install refractor
```

```tsx
import { CodeBlock } from "ueca-react-components/code";

<CodeBlock id="request" code={json} language="json" />
```

A read-only listing under a header with the language and a copy button, highlighted in the theme's
code colours. TSX, TypeScript, CSS, JSON and shell come built in (about 18 KB gzipped, with the
highlighter); add any of [refractor's grammars](https://github.com/wooorm/refractor#syntaxes) with
`registerCodeLanguage`:

```ts
import python from "refractor/python";
import { registerCodeLanguage } from "ueca-react-components/code";

registerCodeLanguage("python", python, "Python");
```

`title` replaces the language in the header, `header={false}` shows the listing alone,
`copyable={false}` leaves the button out, and `labels` gives the button the app's own words. A
language the block does not know is shown as plain text. The code is built as React nodes, never
as HTML, so markup in it stays text.

## Markdown

```bash
npm install @uiw/react-markdown-preview
```

```tsx
import { MarkdownPreview } from "ueca-react-components/markdown";
import "ueca-react-components/markdown.css"; // once, after styles.css

<MarkdownPreview id="readme" source={text} />
```

Code blocks are highlighted in the theme's code colours, and in-page links move within the page.
`@uiw/react-markdown-preview` imports its own CSS, which Node cannot load, so a test of a component
that renders markdown needs `server: { deps: { inline: ["ueca-react-components"] } }` in the Vitest
config.

## Charts

`ueca-react-components/charts` holds `Chart`: a [Plotly](https://plotly.com/javascript/) figure that
wears the app's theme. It lives apart from the main entry, so an app that draws no chart never
depends on Plotly. Plotly itself is an optional peer dependency; install it in an app that draws
charts:

```
npm install plotly.js-cartesian-dist-min
```

```tsx
import { Chart } from "ueca-react-components/charts";

<Chart
    id="revenueChart"
    data={[{ type: "bar", name: "Revenue", x: ["Jan", "Feb", "Mar"], y: [12, 19, 7], customdata: [101, 102, 103] }]}
    layout={{ title: { text: "Revenue by month" } }}
    height={280}
    ariaLabel="Revenue by month"
    onPointClick={(point) => openMonth(point.customdata)}
/>
```

| Member | |
| --- | --- |
| `data` | Plotly traces, exactly as [Plotly takes them](https://plotly.com/javascript/reference/). Plain data: a figure that arrives as JSON fits as it is. |
| `layout` | Plotly's layout. Whatever it sets wins over the theme. |
| `config` | Plotly's config. |
| `height` | Pixels (default 320), or `"fill"` for the height the container gives. |
| `ariaLabel` | The figure's accessible name. |
| `labels` | The chart's own words (`loading`, `missing`), for an app in another language. |
| `onPointClick(point, source)` | A click on a point: `{ x, y, curveNumber, pointNumber, traceName, customdata }`, plus `label` and `value` for a pie slice and `z` for a heatmap cell. `pointNumber` is the point's index in the trace's arrays. |
| `redraw()` | Draws again after the figure was changed in place. Assigning `data`, `layout` or `config` redraws by itself. |

- **Theme.** The paper and the plot are transparent, and the fonts, the axis, grid and text colours
  and the series colours (`colorway`) come from the theme tokens (`--ueca-font-ui`, `--ueca-ink`,
  `--ueca-chart-*`, the accent, secondary and status colours). They reach Plotly as a layout template,
  under the figure's own layout, so the figure overrides any of them; `layout.template: null` turns
  them off. The chart draws again when `<html data-theme>` changes.
- **Loading.** Plotly is imported the first time a chart draws, so the app's bundler splits it into a
  chunk of its own and a screen without a chart never downloads it. The cartesian bundle is about
  1.4 MB minified, 460 KB gzipped. Until it arrives the chart says it is loading; if it cannot be
  loaded (the package is not installed, the chunk failed), the chart says so in its place.
- **Plotly defaults turned off**: the Plotly logo, and Plotly 4's "Upload to Cloud" button, which
  sends the figure with its data to cloud.plotly.com. Set `displaylogo` or `showSendToCloud` in
  `config` to bring them back.
- **Trace types.** The cartesian bundle draws `scatter` (lines, markers, areas), `bar`, `pie`,
  `histogram`, `histogram2d`, `histogram2dcontour`, `heatmap`, `contour`, `box`, `violin`, `image` and
  `scatterternary`. It has no WebGL, 3D, map, polar, sunburst, treemap, funnel, waterfall, indicator,
  candlestick, sankey or table traces. Plotly turns a trace of a missing type into a `scatter` without
  a warning: drawn as points if it has `x` and `y`, otherwise not at all.
- **Size.** The chart fits its element whenever the element changes size, and purges the plot when it
  unmounts.
- **Testing.** Mock Plotly with `vi.mock("plotly.js-cartesian-dist-min", ...)`. The import sits in
  the package's compiled code, so the mock reaches it only if the test runner processes the package:
  `server: { deps: { inline: ["ueca-react-components"] } }` in the Vitest config.

The chart's CSS ships in `styles.css` with every other component's.

## License

ISC
