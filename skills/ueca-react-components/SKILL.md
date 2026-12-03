---
name: ueca-react-components
description: >
  Pick and use the ready-made components and services of `ueca-react-components` in a UECA-React
  application instead of writing them. Use this skill whenever the project depends on
  `ueca-react-components` and the task needs any piece of UI or app plumbing: a button; a text, number,
  date, time or password field; a select, checkbox, switch or radio group; a layout of rows, columns, a
  grid or cards; a table or a long list; a dialog, a confirmation question or a choice; a toast; the
  busy display; a tooltip, popover or menu; a drawer or a record editor in a drawer; tabs, a panel, a
  page stack; links, a side menu, breadcrumbs or pagination; a status chip, progress bar, meter, health
  face or chart; a file drop or picker; an icon; a code listing or markdown; light/dark themes or an
  app's own theme; routing. Use it too for wiring the package's services into the app shell, registering
  the app's routes, messages, storage keys, themes and icons, testing with
  `ueca-react-components/testing`, and taking a component over by copying it into the app. Read it
  BEFORE writing a control from scratch: the package most likely has it.
---

# Building with ueca-react-components

`ueca-react-components` is the standard component set for UECA-React: some seventy components and the
services an application runs on (dialogs, toasts, the busy display, the tooltip, routing, browsing
history, local storage, themes), in plain HTML, CSS and SVG with no UI library underneath. Every
component is an ordinary UECA component written the way the app's own are, so everything the
`ueca-app-development` skill says holds for them. This skill assumes that one and covers what the
package adds: what exists, which to pick, and the conventions they share.

## Where to look

| For | Read |
| --- | --- |
| Which component does what, which one to pick, its key members | [reference/catalog.md](reference/catalog.md) |
| The services, the bus messages they answer, the app shell, `Register`, routing | [reference/services.md](reference/services.md) |
| Themes, colour tokens, palette names, status intents, icons | [reference/theming.md](reference/theming.md) |
| Testing code that uses the package | [reference/testing.md](reference/testing.md) |
| What the package does not have: compose, extend, eject | [reference/extending.md](reference/extending.md) |

The catalogue is an index. The detail ships in the package itself, source and tests included, at
`node_modules/ueca-react-components/src/`, under the path each catalogue entry names:

- a component's `*Struct` type lists every prop, event and method, most with a comment saying what it is
  for and what it is not;
- the `.test.tsx` beside it is the fullest set of usage examples there is;
- the showcase, https://nekutuzov.github.io/ueca-react-components/, shows every group live with the
  source of each example, and its Playground generates code for Button, TextField and Table.

## Choosing

1. **Look in the catalogue before writing a control, an overlay, a list or a chart.** Its first table
   goes from a need ("ask the user to confirm", "5,000 rows") to the component.
2. **Take the narrowest fit.** `SaveButton` over a Button configured as one, `PasswordField` over a
   TextField with `type: "password"`, `NumberField` over a TextField that parses, `EditDrawer` over a
   Drawer with a hand-built footer.
3. **A question needs no component.** `model.dialogYesNo(...)`, `dialogConfirmAction(...)`,
   `dialogChoose(...)`, `alertSuccess(...)` and the rest are methods every model built on the package's
   base hooks has (below). Build a `Dialog` only for a form or content of your own.
4. **Compose before ejecting.** A component the package lacks is usually a few of its components in a
   new one, or one of them extended (extending.md).

## Using a component

Two ways, as for any UECA component:

- **Inline**, for a control the owner never reads back:
  `<Button id="refresh" contentView="Refresh" onClick={() => model.reload()} />`. The `id` must not
  name a member of the model rendering it: a prop, a child, a method, or a built-in such as `id`,
  `htmlId`, `dialogInfo`, `alertSuccess`. ueca-react caches inline models on their owner under that id
  and throws on a clash, so `<TextField id="name" />` inside a model with a `name` prop fails at render.
- **As a child model**, when the owner reads it, sets it, validates it or opens it:
  `children: { name: useTextField({ labelView: "Name", required: true }) }`, drawn with
  `<model.name.View />`, read as `model.name.value`.

Import from the package's entries only: `ueca-react-components`, `ueca-react-components/charts`,
`/code`, `/markdown`, `/testing`, `/theme-restore`, and the stylesheets `ueca-react-components/styles.css`
and `/markdown.css`. Never from a `dist/` or `src/` path.

## What every component has in common

- **`*View` props take any React node**: `contentView`, `labelView`, `titleView`, `helperTextView`,
  `startIconView`, `actionView`. A string is a node.
- **Events end with the component's own model** (`source`): `onClick(source)`,
  `onChange(value, source)`. Inputs own their value: read `model.field.value` (or `checked`), assign it
  to set it.
- **`disabled` and `readOnly` differ.** Disabled fades the control and leaves the tab order; read-only
  keeps it readable in full ink and focusable, but unchangeable: a form section locked by a switch.
- **`ariaLabel`** names a control that has no visible label (a field in a toolbar, a checkbox in a
  table row). A placeholder is not a name.
- **`labels`** holds the words a component says on its own ("Previous", "Loading", severity names), for
  an app in another language. Any left out keep their English default.
- **Tooltips go through the app's one tooltip.** Buttons take `title` or `tooltipView`; any element gets
  one with `{...model.tooltipProps("Refresh the list")}`. Never the DOM `title` attribute.
- **Colour by name, never by value.** `color` takes a palette name (`"primary.main"`, `"error.main"`,
  `"text.secondary"`); status components take an intent (`"success" | "info" | "warning" | "error" |
  "primary" | "none"`). Both follow a theme switch (theming.md).
- **Validation is the edit base's.** Inputs are built on `useEditBase`: `required`, and `onValidate`
  returning an error text or undefined. A form validates by listing its fields in `modelsToValidate`
  and calling `await model.validate()`, then `model.isValid()`. EditDrawer's Save does that itself.
- **Overlays own `open`.** Set `open = true` on a Dialog, Drawer, Popover or Panel to show it; it sets
  `false` itself when the user closes it, and `onClose` tells the owner. `EditDrawer.showModal()`
  resolves when the user is done.
- **Dates are text**, in ISO order: `"2026-09-14"`, `"09:30"`, `"2026-09-14 09:30"`, whatever the box
  displays (its `format`). `valueAsDate()` and `setValueAsDate()` convert.
- **A render callback is an event, or lives inside data.** ueca-react evaluates a function-valued prop
  as a binding, so a callback that draws a row is `onRenderItem` (VirtualList, FilterableList), and a
  table's cell views sit inside its `columns`.
- **Assign a new array.** A Table or list re-reads `rows` or `items` when the prop gets a new array,
  not when an item changes in place (ueca-app-development's pitfalls).

## The base chain

The app's own components extend the package's base hooks rather than `UECA.useComponent`, so they get
the methods below and the app's registered types:

| Hook | For | Adds |
| --- | --- | --- |
| `useUIBase` | any component with a view | the methods below, `extent` |
| `useEditBase` | an input, a form, a tab of a form | `modelsToValidate`, `validate()`, `isValid()`, `getValidationError()`, `resetValidationErrors()`, `onValidate` |
| `useScreenBase` | a routed screen | `routeParams`, `updateRouteParams(params, patch?)` |
| `useRouteLayoutBase` | an app frame the router shows (side bar, top bar) | `routes`, `route`, a `router` child whose View goes where the screen goes |
| `useBase` | a model with no view of its own | the methods below |

Every model built on them has, each a message to a service over the bus:

- **Dialogs**: `dialogInfo(title, message)`, `dialogWarning(title, message, details?)`,
  `dialogError(title, message, details?)`, `dialogException(title, error)`,
  `dialogYesNo(title, message)` → boolean, `dialogConfirmAction(title?, message?, action?)` → boolean
  (a destructive verb, "Delete" by default), `dialogChoose(title, message, choices, cancelText?)` → the
  chosen value or undefined, `dialogCustom(title, content, okText?)` → boolean.
- **Toasts**: `alertInformation(text)`, `alertSuccess(message)`, `alertWarning(message)`,
  `alertError(message)`.
- **Busy display**: `runWithBusyDisplay(action)` around an awaited operation; `setAppBusy(true | false)`
  counts its calls, `clearAppBusy()` resets the count.
- **Errors**: `runWithErrorDisplay(action, params?)` shows a failure in the exception dialog and
  resolves undefined instead of throwing.
- **Routing**: `goToRoute(route)`, `setRoute(route)`, `getRoute()`, `setRouteParams(params, patch)`,
  `setRouteSection(section)`, `openNewTab(route)`, `resolveRoute(route)` → the URL.
- **Files and clipboard**: `selectFiles(fileMask, multiselect?)` → `File[]`, `copyToClipboard(text)`.
- **Tooltip**: `tooltipProps(content, { placement, delay, trigger })`, `showTooltip(anchor, content)`,
  `hideTooltip(trigger?)`.

They work in an app that owns the services (services.md), and in a test that mounts or stubs the
answer (testing.md).

## Rules

- **Arrange with props, not CSS.** Block, Row, Col and Grid set their layout as inline styles, so a CSS
  rule for flex, gap, padding or overflow on the same element silently loses.
- **No literal colours.** A palette name, a status intent, or a `var(--ueca-...)` token in the app's
  CSS. A new look is a theme (theming.md), not per-component overrides.
- **The `ueca-` prefix is the package's.** The app's own classes and custom properties take a prefix of
  their own, so an app rule never lands on a package component by accident.
- **One answer per message.** Each package message has exactly one answering service, and a second
  handler for it makes `unicast` throw. The app adds messages of its own (services.md, `Register`).
- **The services are installed once**, by the app shell. A screen reaches them through the methods
  above, never by holding a reference to a service model.
