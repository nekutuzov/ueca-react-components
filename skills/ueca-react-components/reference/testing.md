# Testing with ueca-react-components/testing

The helpers the package's own suite runs on, for Vitest on jsdom with Testing Library (optional peers:
`vitest`, `@testing-library/react`). The `testing` reference of `ueca-app-development` covers testing
UECA components in general; this is what the package adds.

## Setup

```ts
// setupTests.ts, the Vitest setupFiles entry
import "@testing-library/jest-dom/vitest";
import { setupUecaTests } from "ueca-react-components/testing";

setupUecaTests({ startUrl: "/" });   // the app's <base href> path
```

It stubs what jsdom lacks (`matchMedia`, `ResizeObserver`, scrolling), and after each test unmounts
everything, restores real timers, clears localStorage, sessionStorage, the title, `<html data-theme>`
and the address, and **fails the test if a UECA error went unreported**: a View that throws renders as
nothing, and this turns "the element is missing" into the error itself. `takeUecaErrors()` collects the
errors a test expects, so they do not fail it.

The Vitest config the package's own suite runs with, which an ejected component's test expects too:

```ts
test: {
    environment: "jsdom",
    setupFiles: ["./src/setupTests.ts"],
    restoreMocks: true,     // stubBus spies on the bus; this puts it back after each test
    unstubGlobals: true
}
```

The package's tests also use `@testing-library/user-event` and jest-dom's matchers
(`@testing-library/jest-dom`). An app whose tests render `MarkdownPreview` or mock Plotly for `Chart`
needs the package processed by Vitest: `server: { deps: { inline: ["ueca-react-components"] } }`.

## Mounting

```tsx
import { mount, settle } from "ueca-react-components/testing";

it("filters the list", async () => {
    const { model, getByRole } = await mount(OrderScreen, { id: "orders" });

    model.search = "cedar";
    await settle();

    expect(getByRole("grid")).toHaveTextContent("Cedar Creek");
});
```

- A UECA component draws nothing on its first render. `mount(Component, params, options?)` waits for
  it to mount and returns Testing Library's result plus `model` and `update(params)` (a re-render with
  new params). `{ reactStrictMode: true }` renders under React.StrictMode.
- `settle(ms?)` lets model changes, bus answers and re-renders finish. Await it after every change a
  test makes, before asserting.

## The bus

A model's dialogs, toasts, routing and storage are bus messages, so a test answers the messages it
cares about:

```tsx
import { mount, settle, stubMessages, stubBus } from "ueca-react-components/testing";

it("asks before deleting", async () => {
    const bus = await stubMessages({ "Dialog.ActionConfirmation": vi.fn(async () => true) });
    const { model } = await mount(OrderScreen, { id: "orders" });

    await model.deleteOrder("order-1");
    await settle();

    expect(bus["Dialog.ActionConfirmation"]).toHaveBeenCalledOnce();
});

it("tells the API, then the user", async () => {
    const bus = stubBus({ "Api.Orders.Delete": () => undefined });
    const { model } = await mount(OrderScreen, { id: "orders" });
    await settle();
    bus.clear();

    await model.deleteOrder("order-1");

    expect(bus.names()).toEqual(["Dialog.ActionConfirmation", "Api.Orders.Delete", "Alert.Success"]);
});
```

- `stubMessages(handlers)` mounts a stand-in that answers those messages. A message has one answerer,
  so it cannot stand in for one message of a service the test also mounts.
- `stubBus(answers)` mounts nothing: it answers the messages it names, passes every other message to
  whatever answers it, and records every call: `calls`, `names()`, `payloads(message)`,
  `count(message)`, `indexOf(message)`, `answer(message, handler)`, `clear()`. A handler that throws
  reaches the caller as a rejection: "the server refused".
- An unanswered `unicast` resolves undefined, so a model quietly takes its "no" branch. Stub every
  message the path under test sends, or mount the real service (a `useUecaServices()` owner) when the
  test is about what the user sees.

## Rules the package's own tests keep

- Reset everything a test changes; `setupUecaTests` does the app-wide part.
- A known bug is pinned as `it.fails(...)` with a `// BUG:` comment, so fixing it turns the test red
  and someone removes the pin.
- Assert on what the user meets (roles, names, text) before internals; a model's state is fine for
  what has no view.

The package's own tests sit beside each component's source, under
`node_modules/ueca-react-components/src/`, and use these helpers the same way.
