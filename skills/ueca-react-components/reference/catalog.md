# Component catalogue

Every component the package exports, grouped as the showcase groups them. Each entry says what the
component is for, where its source is, where it is shown, and its key members; the source's `*Struct`
type has the rest, and its test shows it in use.

**Names.** A heading is the component's element: `<Button id="save" ... />`. Its hook is `use` plus the
name (`useButton`), its model and params types `ButtonModel` and `ButtonParams`. Entries marked
*plain* are plain React functions with no model (Block, Row, Col, Grid, GridCell, Card, Icon, MenuList,
MenuSeparator, ErrorFallback): they take props and hold no state.

**Paths** are under `node_modules/ueca-react-components/`. **Pages** are on the showcase,
`https://nekutuzov.github.io/ueca-react-components/?route=<page>`.

**Every prop raises `onChange<Prop>`** (ueca-react): `onChangeValue`, `onChangePage`, `onChangeOpen`.
The events listed below are the ones a component adds itself.

## Pick by need

| Need | Take |
| --- | --- |
| Stack things vertically or horizontally, with gaps and alignment | Col, Row |
| A box with padding, a background, a border, a size | Block |
| Align things in both directions (a form's labels and fields, tiles) | Grid, GridCell |
| A titled card | Card; a closable one: Panel |
| An action | Button; an icon alone: IconButton; a dialog's ×: CloseIconButton |
| Save, Cancel, Delete, Add new, Edit, Refresh in a toolbar | SaveButton, CancelButton, DeleteButton, AddNewButton, EditButton, RefreshButton |
| Text, email, a long text | TextField (`multiline` for a long one) |
| A password | PasswordField; a stored secret the server never sends back: SecuredPasswordField |
| A number | NumberField |
| A date, a time, both | DateTimePicker (`mode`), TimePicker |
| One of a few options | RadioGroup; of many: Select |
| Yes or no | Checkbox; on or off, applied at once: Switch |
| A label with a dimmed qualifier, or an "i" hint | FieldLabel, FieldHint |
| Ask a question, confirm a deletion, offer three answers | `model.dialogYesNo`, `dialogConfirmAction`, `dialogChoose` (no component) |
| Say something happened | `model.alertSuccess` and the other alert methods (no component); in place: Alert |
| Block the screen while something runs | `model.runWithBusyDisplay` (no component); a spinner in place: Spinner |
| A form or content of your own over the page | Dialog |
| A side sheet | Drawer; a record editor with Save/Cancel/Delete: EditDrawer |
| Change a password | ChangePasswordDrawer |
| Progress of an upload | UploadProgressDialog |
| Something anchored to a button (a filter form, a picker) | Popover |
| A menu of actions | Popover + MenuList + MenuItem |
| A hint on hover | `title`/`tooltipView` on buttons, `model.tooltipProps(...)` on anything (no component) |
| A table: sorting, filters, selection, row actions, thousands of rows | Table |
| A long list of uniform rows | VirtualList; with type-to-filter and click-to-select: FilterableList |
| A search box | SearchField |
| Tabs | TabsContainer (tabs from `tabsConfig`) |
| Pages that open on top of each other, with Back | Notebook |
| A link to a route | NavLink; a side-menu row: NavItem; a group of rows: NavItemExpandable |
| Where am I | Breadcrumbs |
| Pages of results | Pagination |
| A state as a chip | StatusLabel; as an icon: SeverityIcon; as a face: HealthIndicator |
| Progress | ProgressBar; how full something is: Meter |
| A whole split into parts | SegmentBar |
| Uptime over a window | AvailabilityBar |
| One value over time | TimeSeriesChart; any Plotly chart: Chart (`/charts`) |
| Files dropped or picked | DropZone; just a picker: `model.selectFiles(...)` |
| An icon | Icon |
| Light/dark switch | ThemeToggle |
| A code listing with a copy button | CodeBlock (`/code`) |
| A markdown article | MarkdownPreview (`/markdown`) |
| A view that may throw | ErrorFallback |

## Layout

Arrangement is props, never CSS: these set inline styles, so a CSS rule for flex, gap, padding or
overflow on the same element loses. Spacing and padding take steps of 8px: `"none"`, `"tiny"` (4px),
`"default"` (8px), `"small"` (16px), `"medium"` (24px), `"large"` (32px), `"huge"`, `"massive"`, and
`"px2"`, `"px4"`... for exact pixels. `fill` takes the free space; `fraction={2}` beside `fraction={1}`
splits it 2:1.

### Block
*plain* · `src/components/layout/block.tsx` · page `/layout`

A div with layout props: `width`, `height`, `min*`/`max*`, `padding` (a step, or per side), `fill`,
`fraction`, `overflow`, `backgroundColor` and `color` (palette names), `border`, `horizontalAlign`,
`cursor`, `className`, `sx`, `role`, the mouse, focus, key and scroll handlers, `render`.

### Row
*plain* · `src/components/layout/row.tsx` · page `/layout`

Children side by side. Block's props plus `spacing`, `horizontalAlign` (`"left" | "center" | "right" |
"spaceBetween" | "spaceAround" | "spaceEvenly"`), `verticalAlign`, `divider`, `flexWrap`, `reverseItems`.

### Col
*plain* · `src/components/layout/col.tsx` · page `/layout`

Children stacked. The same props as Row, along the other axis. The usual root of a screen:
`<Col id={model.htmlId()} fill spacing="medium">`.

### Grid
*plain* · `src/components/layout/grid.tsx` · page `/data`

Two-dimensional layout: `columns` (a number of equal columns, or a `grid-template-columns` string such
as `"200px 1fr auto"`), `rows`, `spacing`, `columnSpacing`, `rowSpacing`, `verticalAlign`. Any child is
one cell. Take it when things must line up across rows as well as along them; a stack of Rows does not.

### GridCell
*plain* · `src/components/layout/gridCell.tsx` · page `/data`

A cell that spans or is placed: `colSpan`, `rowSpan`, `colStart`, `rowStart`. Plain cells need no
wrapper.

### Card
*plain* · `src/components/layout/card.tsx` · page `/layout`

A Block on a raised surface with an optional `title`.

## Buttons

### Button
`src/components/buttons/button/` · page `/controls`, Playground `/playground/button`

A push button. `contentView`, `variant` (`"text"` default, `"outlined"`, `"contained"`), `color`,
`size` (`"xsmall" | "small" | "medium" | "large"`), `startIconView`, `endIconView`, `disabled`,
`selected`, `fullWidth`, `align`, `tooltipView` or `title`. Event `onClick`, method `click()`. A press
while `onClick` is still running is ignored, so a double click cannot run an operation twice.

### IconButton
`src/components/buttons/iconButton/` · page `/controls`

A glyph as a button. `iconView` (an `<Icon />`), or `kind` (`"ok" | "cancel" | "delete" | "refresh" |
"close"`); `title` is its accessible name and its tooltip, so always give one. `size`, `color`,
`disabled`, `tooltipView`, `tooltipEnabled`. Event `onClick`.

### CloseIconButton
`src/components/buttons/iconButton/` · page `/controls`

The × of a dialog, drawer or panel: an IconButton named "Close", without a tooltip.

### SaveButton, CancelButton, DeleteButton, AddNewButton, EditButton, RefreshButton
`src/components/buttons/toolButtons/` · page `/controls`

Buttons preset for a screen's toolbar, each a Button (RefreshButton an IconButton) whose every default
can be overridden. SaveButton is contained. CancelButton asks before discarding unsaved changes unless
`skipConfirmation`. DeleteButton asks `dialogConfirmAction` first unless `showDialog={false}`, with
`dialogTitle` and `dialogMessage`. `onClick` runs only after a yes.

## Inputs

Every input is built on `useEditBase`: `required`, `onValidate`, `validate()`, `isValid()`. Most take
`labelView`, `ariaLabel`, `helperTextView`, `disabled`, `readOnly`, `fullWidth`, and report
`onChange(value, source)`.

### TextField
`src/components/inputs/textField/` · page `/controls`, Playground `/playground/text-field`

Text entry. `value`, `type` (`"text" | "email" | "password" | "number" | "tel" | "url" | "search"`),
`placeholder`, `variant`, `multiline` with `rows` or `fill`, `startView`/`endView` adornments,
`autoComplete`, `error`, `revealable` (an eye for a password). Events `onChange`, `onFocus`, `onBlur`,
`onEnter` (Enter in a single-line field: submit a form from the keyboard).

### PasswordField
`src/components/inputs/textField/` · page `/controls`

A TextField preset: masked, with the eye toggle. No placeholder or autocomplete of its own.

### SecuredPasswordField
`src/components/inputs/textField/` · page `/controls`

A TextField for a secret that already exists on the server (an SMTP password): it holds
`SECURED_PASSWORD_PLACEHOLDER` instead of the secret, clears it on focus so an edit replaces the secret,
and keeps the eye disabled until focused. Sending the placeholder back means "unchanged".

### NumberField
`src/components/inputs/numberField/` · page `/controls`

A number that the field owns: `value` is a number, parsed and clamped on blur. `numberStyle`
(`"int" | "float" | "hex"`), `digits`, `min`, `max`, `spinButtons`.

### DateTimePicker
`src/components/inputs/dateTimePicker/` · page `/controls`

A date, a time or both, typed or picked from a calendar. `mode` (`"date" | "time" | "datetime"`),
`value` as canonical text (`"2026-09-14"`, `"09:30"`, `"2026-09-14 09:30"`), `format` for what the box
shows (`"DD/MM/YYYY"`, `"MMM D, YYYY"`, `"h:mm A"`), `min`, `max`, `secondsShown`, `firstDayOfWeek`,
`clearable`. Methods `valueAsDate()`, `setValueAsDate(date)`, `open()`, `close()`. The date helpers it
uses (`parseDateTime`, `formatDateTime`, `addDays`...) are exported too.

### TimePicker
`src/components/inputs/dateTimePicker/` · page `/controls`

DateTimePicker in `mode: "time"`.

### Select
`src/components/inputs/select/` · page `/controls`

One of many, from a dropdown list. `options: { value, label, disabled? }[]`, `value`, `placeholder`,
`variant`, `size`. Keyboard: arrows, type-ahead, Enter. Typed by its value: `useSelect<Status>(...)`.

### RadioGroup
`src/components/inputs/radioGroup/` · page `/controls`

One of a few, all visible. `options`, `value`, `orientation` (`"row" | "column"`), `size`, `color`.

### Checkbox
`src/components/inputs/checkbox/` · page `/controls`

`checked`, `labelView`, `indeterminate`, `size`, `color`. In a table row with no label, give
`ariaLabel`.

### Switch
`src/components/inputs/switch/` · page `/controls`

On or off, for a setting that applies at once. `checked`, `labelView`, `size`, `color`.

### SearchField
`src/components/inputs/searchField/` · page `/lists`

A search box. `onSearch(text)` fires on the settled text: after `searchDelay` ms of typing, at once on
Enter or clear. `value`, `placeholder`, `ariaLabel` (it has no visible label), `autoFocus`, method
`clear()`.

### FieldLabel
`src/components/misc/fieldLabel/` · page `/controls`

A label with a dimmed qualifier or a hint, for an input's `labelView`:
`labelView: <FieldLabel labelView="Path" secondaryView="(on the server)" hintView={<FieldHint ... />} />`.

### FieldHint
`src/components/misc/fieldHint/` · page `/controls`

The small "i" beside a setting, whose tooltip explains it. `contentView`, `placement`, `size`.

## Overlays

Dialogs, toasts and the busy display are services reached by method (SKILL.md, the base chain). The
components here are for what a service does not cover. Each owns its `open`.

### Dialog
`src/components/popups/dialog/` · page `/feedback`

A modal over the page for a form or content of your own. `open`, `titleView`, `contentView`,
`actionView` (its buttons), `maxWidth` (`"xs"`…`"xl"`), `fullWidth`, `fullScreen`, `backdropClose`,
`hidden` (paused while something it opened covers it). Escape and × close it; events `onOpen`,
`onClose`.

### AlertDialog
`src/components/popups/alertDialog/` · page `/feedback`

The dialog the dialog service shows for `dialogInfo`, `dialogYesNo`, `dialogChoose`... : a severity, a
message, OK/Cancel or No/Yes, and details in a drawer. Use the methods; build one only for a dialog of
the same kind the service does not offer.

### Popover
`src/components/popups/popover/` · page `/overlays`

Floats interactive content beside an anchor and flips to stay on screen. `open`, `anchor` (a rect from
`element.getBoundingClientRect()`, taken when opening), `contentView`, `placement`, `align`,
`closeOnOutsideClick`, `closeOnEscape`, `closeOnScroll`, `className`. Events `onClose`, `onGetTrigger`
(the toggling element, so a click on it is not an outside click). The content's state stays on the
owner's models.

### MenuItem
`src/components/menus/menuItem/` · page `/overlays`

A row of a menu. `labelView`, `iconName` (an icon role), `shortcut` (display only), `disabled`,
`danger`, `separatorBefore`. Event `onClick`.

### MenuList, MenuSeparator
*plain* · `src/components/menus/menu/` · page `/overlays`

The list around MenuItem Views and a divider between them. Host them in a Popover with
`className="ueca-popover-menu"`.

### Drawer
`src/components/flyouts/drawer/` · page `/feedback`

A sheet from an edge. `open`, `anchor` (`"left" | "right" | "top" | "bottom"`), `variant`
(`"temporary" | "persistent" | "permanent"`), `width` (pixels, or a CSS length like `"35%"`),
`titleView`, `contentView`, `actionView`. Events `onOpen`, `onClose`.

### EditDrawer
`src/components/flyouts/editDrawer/` · page `/overlays`

A Drawer with a record editor's footer: `mode: "edit"` gives Delete / Cancel / Save, `mode: "view"` an
OK, `footerView` anything else. It validates `modelsToValidate` before Save. `showModal()` resolves
true when the user saved or acknowledged, false otherwise. `showDeleteButton`, `deleteConfirmation`,
events `onSave`, `onCancel`, `onDelete` (return false to keep it open). The record stays on the owner.

### ChangePasswordDrawer
`src/components/flyouts/changePasswordDrawer/` · page `/feedback`

The current, new and confirm fields with their checks. `isOwnPassword` (false: an admin resets
another user's, no current password), `labels`, `show()`, `hide()`, event
`onApply(currentPassword, newPassword)`.

### AlertDrawer
`src/components/flyouts/alertDrawer/` · page `/feedback`

A drawer with a severity, a message and OK/Cancel: AlertDialog's details pane, usable alone.

### UploadProgressDialog
`src/components/popups/uploadProgressDialog/` · page `/overlays`

An upload's progress, driven by its owner: `open`, `fileName`, `fileSize`, `progress` (0 to 100),
`processing` (done uploading, the server is working), event `onCancel`.

### Alert
`src/components/flyouts/alert/` · page `/status`

A message box in the page: `severity` (`"success" | "info" | "warning" | "error"`), `variant`
(`"standard" | "filled" | "outlined"`), `children`. A close × appears when `onClose` is given.

### AlertToast
`src/components/flyouts/alertToast/` · page `/feedback`

An Alert in a Snackbar: what the alert service shows for `alertSuccess` and the others. Use the
methods.

### Snackbar
`src/components/flyouts/snackbar/` · page `/feedback`

The transient bar under AlertToast: `open`, `messageView` or `contentView`, `actionView`,
`anchorOrigin`, `closeReasons` (timeout, click away, Escape), `role` (`"status"` or `"alert"` for a
screen reader).

## Navigation

### NavLink
`src/components/navigation/navLink/` · page `/navigation`

A link to a route, with a real `href` (open in a new tab works). `route`, `linkView`, `newTab`,
`underline`, `color`, `disabled`, `ariaLabel` (for an icon-only link). Events `onClick`,
`beforeNavigate(route)` (return the route to go to, or another).

### NavItem
`src/components/navigation/navItem/` · page `/navigation`

A side-menu row. `route`, `text`, `icon`, `mode` (`"icon-text" | "icon-only" | "text-only"`, for a
collapsed rail), `active`, `disabled`, `newTab`.

### NavItemExpandable
`src/components/navigation/navItemExpandable/` · page `/navigation`

A side-menu group that opens to show its rows. `text`, `icon`, `mode`, `expanded`, `subItems` (NavItem
models), `active`.

### Breadcrumbs
`src/components/navigation/breadcrumbs/` · page `/navigation`

The trail to the current page. `childrenView` (an array of NavLinks, the last one plain text),
`separator`.

### Pagination
`src/components/navigation/pagination/` · page `/navigation`

Page buttons with gaps. `page` (1-based), `pageCount`, `siblings`, `disabled`, `labels`; method
`goTo(page)`; the owner hears `onChangePage`.

### TabsContainer
`src/components/tabs/tabsContainer/` · page `/navigation`

Tabs and the panel of the selected one. `tabsConfig: { id, labelView, contentView, disabled?,
visible?, iconView? }[]` builds the Tab models (`tabs`); `selectedTabId`, `orientation`, `variant`
(`"standard" | "scrollable" | "fullWidth"`), `centered`. Event `onChange`. An edit base: it validates
its tabs.

### Tab
`src/components/tabs/tab/` · page `/navigation`

One tab, normally made by TabsContainer from `tabsConfig`.

### Panel
`src/components/panels/panel/` · page `/navigation`

A bordered card that can close itself. `open`, `titleView`, `contentView`, `closable`, `padding`,
event `onClose`.

### Notebook
`src/components/misc/notebook/` · page `/navigation`

Pages that open over each other inside one area, with Back: a list and its detail. `pages: { id,
view }[]`, `activePage`, `history`; methods `open(...ids)`, `closeLastPage()`, `close()`. Typed by its
page ids: `useNotebook<"list" | "detail">(...)`.

### Router
`src/components/navigation/router.tsx`

Shows the view of the active route of a route table: the screen slot inside a RouteLayout. An app
normally meets it only as a layout's `router` child (services.md).

## Data and lists

### Table
`src/components/data/table/` · page `/data`, Playground `/playground/table`

A data grid. `rows`, `columns: TableColumn<T>[]` (`key`, `titleView`, `field`, `dataType`
(`"string" | "number" | "boolean" | "date" | "time" | "dateTime"`), `decimals`, `width` (pixels or
`{ min, max }`), `align`, `sortable`, `filterable`, `cellView(cell)`, `actionView(cell)` for row actions
revealed on hover), `rowKeyField` (always give one when rows can be sorted or filtered), `sortKey`,
`sortDirection`, `selectable` + `selectedKey`, `multiSelect` + `selectedKeys`, `filters`,
`stickyFirstColumn`, `resizableColumns`, `virtualized` (windowed: thousands of rows), `maxRows`,
`emptyView`. Events `onSelectionChange`, `onRowClick`, `onSortChange`. Methods `selectedRows()`,
`displayRows()`, `scrollToRow(i)`, `clearSelection()`. Typed by its row: `useTable<Order>(...)`.

### VirtualList
`src/components/data/virtualList/` · page `/lists`

Renders only the visible rows of a long list of equal height. `itemCount`, `itemSize` (px), `overscan`,
`emptyView`, event `onRenderItem(index)`, methods `scrollToIndex(i)`, `range()`. Give it a bounded
height (a `fill` parent).

### FilterableList
`src/components/data/filterableList/` · page `/lists`

A SearchField over a VirtualList: type to filter, click to select. `items`, `itemKeyField`,
`activeKey`, `itemSize`, `filterable`, `search`; events `onItemSelect`, `onMatchItem` (custom match),
`onRenderItem` (custom row). Typed by its item.

## Status and measures

Colour comes from a status intent (`"success" | "info" | "warning" | "error" | "primary" | "none"`) and
reads in both themes. Each says what it shows in words as well (a label, a legend, an accessible
name), never by colour alone.

### StatusLabel
`src/components/misc/statusLabel/` · page `/status`

A status chip for a row or a header. `intent`, `variant` (`"soft" | "outlined" | "solid" | "bare"`),
`labelView`, `showDot`, `iconView`, `title` (extra explanation, as a tooltip).

### SeverityIcon
`src/components/misc/severityIcon/` · page `/status`

The success, info, warning or error glyph in its colour. `severity`, `size`.

### HealthIndicator
`src/components/misc/healthIndicator/` · page `/charts`

A face and a word for a state of health: `status` (`"ok" | "warning" | "critical" | "unknown"`),
`labelView`, `detailView`, `size`, `labels`.

### ProgressBar
`src/components/misc/progressBar/` · page `/status`

`value` 0 to 100, or undefined for an indeterminate sweep; `percentage` shows the figure; `color`.

### Spinner
`src/components/misc/spinner/` · page `/status`

A circular progress indicator. `visible`, `delayTime` (ms before a change of `visible` shows, so a
short operation never flashes it), `variant`
(`"indeterminate" | "determinate"` with `value`), `size`, `thickness`, `color`.

### Meter
`src/components/misc/meter/` · page `/charts`

One ratio against its limit, how full a disk is: `value` 0 to 100, `intent` (the colour carries the
severity), `ariaLabel`. Not a ProgressBar: it never runs indeterminate.

### SegmentBar
`src/components/misc/segmentBar/` · page `/charts`

A whole split into parts, sites by health: `segments: { key, label, value, intent }[]`, `showLegend`,
`ariaLabel`.

### AvailabilityBar
`src/components/misc/availabilityBar/` · page `/charts`

Availability over a window, a thin bar per bucket: `values` (0 to 1 each, null where nothing was
checked), `windowLabel`, `labels`.

### TimeSeriesChart
`src/components/data/timeSeriesChart/` · page `/charts`

One measured series over time in plain SVG, walkable from the keyboard. `values` (oldest first, null
breaks the line), `startUtc`, `intervalSeconds`, `timeZone`, `threshold` with `thresholdLabel`,
`unit`, `fractionDigits`, `seriesLabel`, `yMax`, `yTicks`, `showYAxis`, `showTimeAxis`, `plotHeight`
(px or `"fill"`), `ariaLabel`, `labels`; event `onHoverDetail(index)` adds lines to the readout. For
several series or another kind of chart, Chart.

## Files

### DropZone
`src/components/misc/dropZone/` · page `/controls`

A drop target over an area, with a click-to-pick fallback. `contentView`, `fileMask` (`".csv,.json"`),
`multiple`, `hidden`; events `onDrop(files)`, `onReject(files)` (those the mask refuses); method
`openPicker()`.

### FileSelector
`src/components/misc/fileSelector/`

The hidden file input behind `model.selectFiles(...)`. The services own one; an app does not need its
own.

## Icons and theme

### Icon
*plain* · `src/components/misc/icon/` · page `/icons`

A glyph by role: `name` (`"delete"`, `"refresh"`, `"settings"`..., or a role the app registers),
`size` (a token `"xs"` to `"4xl"`, a number, or `"inherit"`), `color` (palette name), `intent`, `label` (for
a meaningful icon; without it the icon is decorative). `source` takes a glyph or an image directly.
The glyphs themselves are exported as `<Name>Icon` components (`DeleteIcon`, `GitHubIcon`); a call site
should name a role instead, so the app can swap the glyph in one place (theming.md).

### ThemeToggle
`src/components/theme/themeToggle/` · page `/theming`

The light/dark button for a top bar. Needs no params: it asks the theme service and follows its
changes.

## Errors

### ErrorFallback
*plain* · `src/components/misc/errorFallback/`

A React error boundary: renders `children`, and a short error message in their place if they throw;
`onError(error, info)`.

## Other entries

Each lives in an entry of its own, so the main entry never loads its third-party dependency.

### Chart
`ueca-react-components/charts` · `src/charts/`

A Plotly figure in the app's theme: `data` (Plotly traces), `layout` (wins over the theme), `config`,
`height` (px or `"fill"`), `ariaLabel`, `labels`; event `onPointClick(point)`; method `redraw()` after
changing the figure in place. Plotly (`plotly.js-cartesian-dist-min`, an optional peer) is imported on
the first draw, so a screen without a chart never loads it. Its cartesian bundle draws scatter (lines,
markers, areas), bar, pie, histogram, heatmap, contour, box and violin; no 3D, map or WebGL traces.

### CodeBlock
`ueca-react-components/code` · `src/code/` · every "Show code" panel on the showcase

A highlighted, read-only listing with the language and a copy button. `code`, `language` (`"tsx"`,
`"ts"`, `"css"`, `"json"`, `"bash"` built in; more with `registerCodeLanguage`), `title`,
`header`, `copyable`, `labels`. Needs the optional peer `refractor`.

### MarkdownPreview
`ueca-react-components/markdown` · `src/markdown/`

A markdown article in the app's theme: `source`, `skipHtml`. Import `ueca-react-components/markdown.css`
once, after `styles.css`. Needs the optional peer `@uiw/react-markdown-preview`.

## Services

Installed once by the app shell and reached over the bus (services.md has the messages and the shell).

### UecaServices
`src/services/uecaServices/`

Every overlay service in one child: dialogs, toasts, the busy display, the tooltip and the file picker;
it also answers `App.SelectFiles` and `App.UnhandledException`. `alertAnchorOrigin`, `alertLabels`.
Render its View once, beside the app's.

### AppDialogManager
`src/services/appDialogManager/`

Answers `Dialog.*`: the dialogs behind `dialogInfo`, `dialogYesNo`, `dialogChoose`...

### AppAlertManager
`src/services/appAlertManager/`

Answers `Alert.*`: the toasts behind `alertSuccess` and the others. `anchorOrigin`, `labels`.

### AppBusyDisplay
`src/services/appBusyDisplay/`

Answers `BusyDisplay.*`: the spinner behind `runWithBusyDisplay` and `setAppBusy`.

### AppTooltipManager
`src/services/appTooltipManager/`

Answers `App.Tooltip.*`: the app's one tooltip, behind `tooltipProps`, `title` and `tooltipView`.

### AppThemeManager
`src/services/appThemeManager/`

Answers `App.Theme.*`: which theme is on `<html>`, kept in localStorage. `themes`, `storageKey`,
`defaultTheme`, `retiredThemes`; methods `apply(id)`, `toggle()`.

### AppBrowsingHistory
`src/services/appBrowsingHistory/`

Answers `App.BrowsingHistory.*`: keeps the browser's address and history in step with the router.
`addressMode` (`"path"`, or `"query"` for a page opened from disk or a static host with no rewrites),
`appTitle` (the document title's suffix).

### AppLocalStorage
`src/services/appLocalStorage/`

Answers `App.LocalStorage.*`: `read`, `write`, `clear` of the app's registered keys. `retiredKeys`
are removed once at start.

### AppRouter
`src/services/appRouter/`

Answers `App.Router.*` and shows the layout that knows the address. `layouts` (the first is the
primary one), `defaultRoute`.

### RouteLayout
`src/services/appRouter/`

A layout with no frame: the screen alone. A framed layout (side bar, top bar) extends
`useRouteLayoutBase` and puts `<model.router.View />` where the screen goes.
