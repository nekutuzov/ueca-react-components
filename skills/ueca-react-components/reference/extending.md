# When the package does not have it: compose, preset, eject

In order of preference. Each keeps the app on the installed package; only ejecting takes code over.

## Compose

A new component built from package components, the standard UECA way: child models for the parts the
new component addresses, inline elements for the rest, the package's base hook underneath.

```tsx
import * as UECA from "ueca-react";
import {
    Col, RefreshButton, Row, SearchFieldModel, TableModel, UIBaseModel, UIBaseParams, UIBaseStruct,
    useSearchField, useTable, useUIBase
} from "ueca-react-components";

type OrderListStruct = UIBaseStruct<{
    props: { orders: Order[] };
    children: { search: SearchFieldModel; table: TableModel<Order> };
    events: { onReload: () => UECA.MaybePromise };
}>;

function useOrderList(params?: UIBaseParams<OrderListStruct>): UIBaseModel<OrderListStruct> {
    const struct: OrderListStruct = {
        props: { id: useOrderList.name, orders: [] },

        children: {
            search: useSearchField({ ariaLabel: "Search orders", onSearch: (text) => { model.table.filters = { customer: text }; } }),
            table: useTable<Order>({ rows: () => model.orders, columns: ORDER_COLUMNS, rowKeyField: "id", virtualized: true })
        },

        View: () =>
            <Col id={model.htmlId()} fill spacing="small">
                <Row spacing="small" verticalAlign="center">
                    <model.search.View />
                    <RefreshButton id="reload" onClick={() => model.onReload?.()} />
                </Row>
                <model.table.View />
            </Col>
    };

    const model = useUIBase(struct, params);
    return model;
}

const OrderList = UECA.getFC(useOrderList);
```

A component that is an input or holds inputs builds on `useEditBase` and lists them in
`modelsToValidate`; a routed screen on `useScreenBase`. `*View` props of package components (a
Dialog's `contentView`, a Table column's `cellView`) are the slots to compose into.

## Preset

A package component with different defaults, as the package's own tool buttons are made: a hook that
calls the package's hook with its defaults first, then the caller's params.

```tsx
function useExportButton(params?: ButtonParams): ButtonModel {
    return useButton({
        contentView: "Export",
        variant: "outlined",
        startIconView: <Icon name="exportFile" size="sm" />,
        ...params
    });
}

const ExportButton = UECA.getFC(useExportButton);
```

A preset with options of its own (DeleteButton's `showDialog`) types its element by hand, because
`getFC` types params from the model the hook returns and would drop them:

```tsx
type ArchiveButtonParams = ButtonParams & { confirm?: boolean };

function useArchiveButton(params?: ArchiveButtonParams): ButtonModel { /* ... */ }

const ArchiveButton: (params: ArchiveButtonParams) => UECA.ReactElement = UECA.getFC(useArchiveButton);
```

To add props, events or methods to a package component, extend its hook with
`UECA.useExtendedComponent` (the `ueca-app-development` skill's extension pattern); the package's base
chain is built that way.

## Eject

Copy the component's folder into the app and change it freely. For a change that composing cannot
make: a different structure, behaviour the component does not expose.

```bash
npx ueca-react-components eject button              # into src/components/button/
npx ueca-react-components eject SaveButton --dest src/ui --prefix acme --no-tests
npx ueca-react-components eject --list              # what can be ejected
```

1. **What it copies.** The folder that holds the name: a folder name (`button`, `dateTimePicker`) or
   anything the folder exports (`SaveButton` is in `toolButtons`, `PasswordField` in `textField`,
   `useTable` in `table`). The folder is `node_modules/ueca-react-components/src/...`, the path the
   catalogue names, and it holds the `.tsx`, its `.css`, its test and any private helpers. Every
   component folder and every service can be ejected; the layout primitives, Router and the base chain
   cannot (they share a folder, or everything is built on them): compose or extend those.
2. **It compiles against the installed package.** The copy imports what it shares (`useUIBase`,
   `Palette`, `Icon`...) from `"ueca-react-components"`, and its test from
   `"ueca-react-components/testing"`. What the folder exports itself is imported from its own file
   instead (`import { Button } from "./button"`), so its test tests the copy, not the original.
3. **Its own classes are renamed**, `ueca-*` to `app-*` (`--prefix` picks another): the classes its
   CSS targets and its code applies, `ueca-button-${variant}` included. The package's stylesheet is
   still loaded, because other package components use the original, and its rules would otherwise
   style the copy as well. Kept as they are: classes the theme styles (`ueca-label`, `ueca-caption`),
   classes the stylesheet of a package component the copy renders relies on (TabsContainer's
   `ueca-tabs-vertical`, which tab.css reads), and the `var(--ueca-...)` tokens. The command prints
   what it renamed.
4. **Import the copy by its own path** in the app's code. Package components that use the original
   internally (Dialog's buttons use the package Button) keep using it; only the app's own uses change.
   A package component's CSS that styles the original inside it (Breadcrumbs' rule for a disabled
   NavLink) does not reach the copy.
5. **Run its test** in the app (testing.md has the setup: jest-dom, user-event, `restoreMocks`).
   Then change it.

It refuses to overwrite a folder that exists. The copy no longer gets the package's fixes for that
component; read the package's CHANGELOG when upgrading. The package checks every release this way:
each unit is ejected into an app on the release tarball, type-checked there and its tests run.
