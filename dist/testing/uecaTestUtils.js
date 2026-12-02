import { jsx } from "react/jsx-runtime";
import * as UECA from "ueca-react";
import { render, act } from "@testing-library/react";
import { takeUecaErrors } from "./uecaErrors.js";
const MOUNT_TIMEOUT_MS = 3e3;
async function mount(Component, params, options) {
  let model;
  let resolveMounted;
  const mounted = new Promise((resolve) => {
    resolveMounted = resolve;
  });
  const init = async (m) => {
    model = m;
    await current?.init?.(m);
  };
  const mountHook = async (m) => {
    await current?.mount?.(m);
    resolveMounted();
  };
  let current = params;
  const element = () => /* @__PURE__ */ jsx(Component, { ...current, init, mount: mountHook });
  const result = render(element(), options);
  await _waitFor(mounted, `${Component.name || "component"} did not mount`);
  await settle();
  return {
    ...result,
    model,
    update: async (next) => {
      current = next;
      await act(async () => {
        result.rerender(element());
      });
      await settle();
    }
  };
}
async function settle(ms = 0) {
  await act(async () => {
    await UECA.sleep(ms);
  });
}
let stubCount = 0;
async function stubMessages(handlers) {
  function useMessageStub(params) {
    const struct = {
      props: {
        id: useMessageStub.name
      },
      messages: handlers,
      View: () => null
    };
    const model = UECA.useComponent(struct, params);
    return model;
  }
  const MessageStub = UECA.getFC(useMessageStub);
  await mount(MessageStub, { id: `messageStub${++stubCount}` });
  return handlers;
}
async function _waitFor(promise, failure) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const errors = takeUecaErrors().map((e) => e?.message).join("; ");
      reject(new Error(`${failure} within ${MOUNT_TIMEOUT_MS}ms${errors ? ` — UECA errors: ${errors}` : ""}`));
    }, MOUNT_TIMEOUT_MS);
  });
  try {
    await act(async () => {
      await Promise.race([promise, timeout]);
    });
  } finally {
    clearTimeout(timer);
  }
}
export {
  mount,
  settle,
  stubMessages
};
//# sourceMappingURL=uecaTestUtils.js.map
