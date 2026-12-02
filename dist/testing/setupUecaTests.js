import { beforeEach, afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { installBrowserStubs } from "./browserStubs.js";
import { installUecaErrorCollector, assertNoUecaErrors } from "./uecaErrors.js";
function setupUecaTests(options) {
  const startUrl = options?.startUrl ?? "/";
  installBrowserStubs();
  beforeEach(() => {
    installUecaErrorCollector();
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    localStorage.clear();
    sessionStorage.clear();
    document.title = "";
    document.head.querySelectorAll("base").forEach((base) => base.remove());
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.removeAttribute("data-color-mode");
    window.history.replaceState(null, "", startUrl);
    assertNoUecaErrors();
  });
}
export {
  setupUecaTests
};
//# sourceMappingURL=setupUecaTests.js.map
