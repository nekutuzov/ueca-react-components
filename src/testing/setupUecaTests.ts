import { afterEach, beforeEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import { installBrowserStubs } from "./browserStubs";
import { assertNoUecaErrors, installUecaErrorCollector } from "./uecaErrors";

type UecaTestOptions = {
    // The address the app is served from, put back after every test so routing tests start from
    // the same place. Use the same path as the app's <base href>. Default "/".
    startUrl?: string;
};

// Call once from a Vitest setup file, after importing Testing Library's matchers:
//
//     import "@testing-library/jest-dom/vitest";
//     import { setupUecaTests } from "ueca-react-components/testing";
//     setupUecaTests({ startUrl: "/my-app/" });
//
// It stubs the browser APIs jsdom lacks, fails a test that left a UECA error unreported (a throwing
// View renders as nothing; this turns "the element is missing" into the actual error), and resets
// what a UECA app leaves behind after each test.
function setupUecaTests(options?: UecaTestOptions): void {
    const startUrl = options?.startUrl ?? "/";

    installBrowserStubs();

    beforeEach(() => {
        installUecaErrorCollector();
    });

    afterEach(() => {
        // Unmount first: unmounting releases bus subscriptions, and its hooks can report errors too.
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

export { UecaTestOptions, setupUecaTests };
