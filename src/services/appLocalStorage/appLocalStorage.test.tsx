import { describe, expect, it } from "vitest";
import { AppLocalStorage, appMessageBus } from "ueca-react-components";
import { mount } from "ueca-react-components/testing";

// An app's keys. Registered through Register["storageKey"] in an app; plain strings here.
const KEYS = {
    userContext: "user-context",
    lastUsedRoute: "last-used-route"
} as const;

describe("AppLocalStorage", () => {
    it("reads a stored value and yields an empty string for a missing key", async () => {
        localStorage.setItem(KEYS.userContext, "stored");
        const { model } = await mount(AppLocalStorage, { id: "storage" });

        expect(model.read(KEYS.userContext)).toBe("stored");
        // Never null: callers JSON.parse or compare the result without a null check.
        expect(model.read(KEYS.lastUsedRoute)).toBe("");
    });

    it("writes and clears a key without touching the others", async () => {
        const { model } = await mount(AppLocalStorage, { id: "storage" });

        model.write(KEYS.userContext, "a");
        model.write(KEYS.lastUsedRoute, "b");
        model.clear(KEYS.userContext);

        expect(localStorage.getItem(KEYS.userContext)).toBeNull();
        expect(localStorage.getItem(KEYS.lastUsedRoute)).toBe("b");
    });

    it("answers App.LocalStorage.Read/Write/Clear over the bus", async () => {
        await mount(AppLocalStorage, { id: "storage" });

        await appMessageBus.unicast("App.LocalStorage.Write", { key: KEYS.lastUsedRoute, value: "/home" });
        expect(localStorage.getItem(KEYS.lastUsedRoute)).toBe("/home");
        expect(await appMessageBus.unicast("App.LocalStorage.Read", KEYS.lastUsedRoute)).toBe("/home");

        await appMessageBus.unicast("App.LocalStorage.Clear", KEYS.lastUsedRoute);
        expect(await appMessageBus.unicast("App.LocalStorage.Read", KEYS.lastUsedRoute)).toBe("");
    });

    // A key the app stopped honouring must not sit in a browser indefinitely.
    it("sweeps the retired keys it is given on init and keeps the live ones", async () => {
        localStorage.setItem("retired-record", "old");
        localStorage.setItem("another-retired-record", "old");
        localStorage.setItem(KEYS.userContext, "live");

        await mount(AppLocalStorage, { id: "storage", retiredKeys: ["retired-record", "another-retired-record"] });

        expect(localStorage.getItem("retired-record")).toBeNull();
        expect(localStorage.getItem("another-retired-record")).toBeNull();
        expect(localStorage.getItem(KEYS.userContext)).toBe("live");
    });

    it("sweeps nothing when the retired keys are left unset", async () => {
        localStorage.setItem("retired-record", "old");

        await mount(AppLocalStorage, { id: "storage", retiredKeys: undefined });

        expect(localStorage.getItem("retired-record")).toBe("old");
    });

    it("sweeps nothing when no keys are retired", async () => {
        localStorage.setItem("retired-record", "old");

        await mount(AppLocalStorage, { id: "storage" });

        expect(localStorage.getItem("retired-record")).toBe("old");
    });

    it("stops answering the bus once unmounted", async () => {
        localStorage.setItem(KEYS.userContext, "stored");
        const { unmount } = await mount(AppLocalStorage, { id: "storage" });

        unmount();

        expect(await appMessageBus.unicast("App.LocalStorage.Read", KEYS.userContext)).toBeUndefined();
    });
});
