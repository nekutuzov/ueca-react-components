# Changelog

Versions follow ueca-react's line: MAJOR.MINOR is the ueca-react line a release is built and tested
against, and the only one it installs beside; PATCH is this package's own. Nothing breaks within a
line: it is deprecated first and removed with the next one.

## v3.2.1

- **ueca-react is a tilde peer, `~3.2.1`.** The package installs only beside the ueca-react line it is
  built and tested against, 3.2. 3.2.0 took `^3.2.1`, which let npm pair it with any later 3.x it had
  never been checked on. A new ueca-react line gets a release of this package of the same
  MAJOR.MINOR.
- **An agent skill ships in the package**, `skills/ueca-react-components/`, for AI coding agents
  working in an app built on it: a catalogue of every component and service (what each is for, when
  to take another, its key members, its source path and showcase page), the conventions they share,
  the services and their bus messages, theming and icons, testing, and composing, presetting or
  ejecting a component. A test keeps the catalogue in step with the exports.
- **`npx ueca-react-components skills`** copies it into `.claude/skills/` (`--dest` for another
  directory, `--auto` for an app's own postinstall). The package still runs nothing on install.
- **`npx ueca-react-components eject <name>`** copies a component's or service's folder into the app
  (`src/components/<folder>` by default) to change it freely: its source, CSS, test and helpers, which
  compile against the installed package, its test testing the copy. The classes of its own are
  renamed `ueca-*` to `app-*` (`--prefix`), so the package's stylesheet leaves the copy alone. It
  takes a folder name or anything the folder exports; `--dest`, `--no-tests`, `--list`. Before a
  release, every unit is ejected into an app on the release tarball, type-checked and tested there.
- The README opens with the UECA logo (shipped as `assets/ueca-logo.png`) and badges: the npm
  version, the skill, the license, no runtime dependencies, the ueca-react and React peer ranges.

Nothing else changed.

## v3.2.0

The first release: the standard components and services of the UECA-React demo apps, as a package.
Built and tested against ueca-react 3.2 (peer `^3.2.1`) and React 19.

### Components

- **Layout**: `Block`, `Row`, `Col`, `Grid`, `GridCell`, `Card`. Spacing, alignment, fill and overflow
  are props.
- **Buttons**: `Button`, `IconButton`, and the toolbar presets (`SaveButton`, `AddNewButton`,
  `EditButton`, `CancelButton`, `DeleteButton`, `RefreshButton`).
- **Inputs**: `TextField`, `NumberField`, `SearchField`, `DateTimePicker`, `Checkbox`, `Switch`,
  `RadioGroup`, `Select`. Built-in validation; `ariaLabel` names a control that has no visible label.
- **Popups, flyouts and menus**: `Dialog`, `AlertDialog`, `Popover`, `Drawer`, `EditDrawer`,
  `ChangePasswordDrawer`, `UploadProgressDialog`, `Snackbar`, `Alert`, `AlertDrawer`, `AlertToast`,
  `Menu`, `MenuItem`. A dialog or a temporary drawer on top closes on Escape and keeps Tab inside.
- **Navigation**: the router's `Route` types, `NavLink`, `NavItem`, `NavItemExpandable`, `Breadcrumbs`,
  `Pagination`, `Tab`, `TabsContainer`, `Panel`, `Notebook`.
- **Data**: `Table` (sorting, a filter row, single or multi-select, resizable and sticky columns,
  windowed rendering), `VirtualList`, `FilterableList`, `TimeSeriesChart`.
- **Status and misc**: `StatusLabel`, `SeverityIcon`, `ProgressBar`, `Meter`, `SegmentBar`,
  `AvailabilityBar`, `HealthIndicator`, `Spinner`, `Icon`, `FieldLabel`, `FieldHint`, `FileSelector`,
  `DropZone`, `ErrorFallback`.
- **Icons**: an outline glyph set, brand marks (GitHub, YouTube, npm, dev.to), and a role registry an
  app extends with `registerIcons`.

### Services

Each is a UECA component the app owns once and every component reaches over the message bus;
`useUecaServices` installs the overlay ones together.

- **Dialogs**: information, warning, error, exception, yes/no, action confirmation, custom content,
  and a choice of several answers (`dialogChoose`).
- **Alerts** (toasts), the **busy display**, the app's one **tooltip**, **local storage**.
- **Theme manager**: light and dark, theme families that keep their pair across the switch, and
  `themeRestoreScript` for a reload with no flash.
- **Browsing history** (path or query addresses, so a page can route from `file://`) and the
  **router**, which shows each route in the layout that owns it.

### Entries

`/styles.css` (every component's CSS, the tokens and the themes in one stylesheet), `/testing`
(`setupUecaTests`, `mount`, `settle`, `stubMessages`, `stubBus`, `takeUecaErrors`), `/code` (`CodeBlock`: a
highlighted listing with a copy button, on refractor, with `registerCodeLanguage` for more
languages), `/markdown` with `/markdown.css` (`MarkdownPreview`), `/charts` (`Chart`, on
Plotly), and `/theme-restore` (the restore script alone, for build tools). The code colours
(`--ueca-code-*`) are theme tokens that `CodeBlock` and the markdown article share.

### Also

- The source ships in the package, so a component's folder can be copied into an app (ejected) and
  compiles there unchanged.
- [The showcase](https://nekutuzov.github.io/ueca-react-components/): every component live in every
  theme, with the code that renders it, and a Playground for Button, TextField and Table.
