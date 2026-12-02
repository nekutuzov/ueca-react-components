import { vi } from "vitest";
import { appMessageBus } from "../foundation/utils.js";
function stubBus(answers = {}) {
  const table = { ...answers };
  const calls = [];
  const passThrough = appMessageBus.unicast.bind(appMessageBus);
  vi.spyOn(appMessageBus, "unicast").mockImplementation(((message, payload) => {
    calls.push({ message, payload });
    const handler = table[message];
    if (!handler) {
      return passThrough(message, payload);
    }
    return Promise.resolve().then(() => handler(payload));
  }));
  return {
    calls,
    names: () => calls.map((call) => call.message),
    payloads: (message) => calls.filter((call) => call.message === message).map((call) => call.payload),
    count: (message) => calls.filter((call) => call.message === message).length,
    indexOf: (message) => calls.findIndex((call) => call.message === message),
    answer: (message, handler) => {
      table[message] = handler;
    },
    clear: () => {
      calls.length = 0;
    }
  };
}
export {
  stubBus
};
//# sourceMappingURL=busStub.js.map
