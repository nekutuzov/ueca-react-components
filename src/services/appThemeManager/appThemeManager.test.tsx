import { describe, expect, it, vi } from "vitest";
import { AppThemeManager, appMessageBus, THEME_STORAGE_KEY, ThemeDescriptor, ThemeId, THEMES } from "ueca-react-components";
import { mount, settle, stubMessages } from "ueca-react-components/testing";

const html = document.documentElement;

function preferDark(prefersDark: boolean) {
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
        matches: prefersDark && query === "(prefers-color-scheme: dark)",
        media: query
    }) as MediaQueryList);
}

describe("AppThemeManager", () => {
    describe("startup", () => {
        // Resolved in constr, not init: another model's init may ask for the mode before an async
        // init would have run.
        it("restores the stored theme and stamps <html> already in constr", async () => {
            localStorage.setItem(THEME_STORAGE_KEY, "ueca-dark");
            let atConstr: { theme: string; stamp: string; mode: string };

            const { model } = await mount(AppThemeManager, {
                id: "theme",
                constr: (m) => {
                    atConstr = { theme: m.theme, stamp: html.getAttribute("data-theme"), mode: html.getAttribute("data-color-mode") };
                }
            });

            expect(atConstr).toEqual({ theme: "ueca-dark", stamp: "ueca-dark", mode: "dark" });
            expect(model.theme).toBe("ueca-dark");
        });

        it.each([
            [true, "ueca-dark", "dark"],
            [false, "ueca-light", "light"]
        ] as const)("follows the OS preference (dark: %s) when nothing is stored", async (prefersDark, theme, mode) => {
            preferDark(prefersDark);

            const { model } = await mount(AppThemeManager, { id: "theme" });

            expect(model.theme).toBe(theme);
            expect(html).toHaveAttribute("data-theme", theme);
            expect(html).toHaveAttribute("data-color-mode", mode);
        });

        it("ignores a stored value that is not a known theme", async () => {
            localStorage.setItem(THEME_STORAGE_KEY, "ueca-sepia");
            preferDark(true);

            const { model } = await mount(AppThemeManager, { id: "theme" });

            expect(model.theme).toBe("ueca-dark");
        });

        // Private browsing and blocked site data throw on access rather than returning null.
        it("falls back to the OS preference when storage cannot be read", async () => {
            vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("denied", "SecurityError"); });
            preferDark(true);

            const { model } = await mount(AppThemeManager, { id: "theme" });

            expect(model.theme).toBe("ueca-dark");
        });

        it("does not persist or announce the theme it restored", async () => {
            preferDark(true);
            const bus = await stubMessages({ "App.Theme.Changed": vi.fn(async () => { }) });

            await mount(AppThemeManager, { id: "theme" });

            expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
            expect(bus["App.Theme.Changed"]).not.toHaveBeenCalled();
        });
    });

    describe("apply", () => {
        it("stamps <html>, persists the choice and broadcasts App.Theme.Changed", async () => {
            preferDark(false);
            const bus = await stubMessages({ "App.Theme.Changed": vi.fn(async () => { }) });
            const { model } = await mount(AppThemeManager, { id: "theme" });

            await model.apply("ueca-dark");

            expect(model.theme).toBe("ueca-dark");
            expect(html).toHaveAttribute("data-theme", "ueca-dark");
            expect(html).toHaveAttribute("data-color-mode", "dark");
            expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("ueca-dark");
            expect(bus["App.Theme.Changed"]).toHaveBeenCalledExactlyOnceWith({ theme: "ueca-dark", mode: "dark" });
        });

        it("ignores an unknown theme id entirely", async () => {
            preferDark(false);
            const bus = await stubMessages({ "App.Theme.Changed": vi.fn(async () => { }) });
            const { model } = await mount(AppThemeManager, { id: "theme" });

            await model.apply("ueca-sepia" as never);

            expect(model.theme).toBe("ueca-light");
            expect(html).toHaveAttribute("data-theme", "ueca-light");
            expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
            expect(bus["App.Theme.Changed"]).not.toHaveBeenCalled();
        });

        it("still switches the theme when storage refuses the write", async () => {
            preferDark(false);
            vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("full", "QuotaExceededError"); });
            const bus = await stubMessages({ "App.Theme.Changed": vi.fn(async () => { }) });
            const { model } = await mount(AppThemeManager, { id: "theme" });

            await model.apply("ueca-dark");

            expect(model.theme).toBe("ueca-dark");
            expect(html).toHaveAttribute("data-theme", "ueca-dark");
            expect(bus["App.Theme.Changed"]).toHaveBeenCalledOnce();
        });

        it("toggle flips the mode each time and returns the theme it switched to", async () => {
            preferDark(false);
            const { model } = await mount(AppThemeManager, { id: "theme" });

            expect(await model.toggle()).toBe("ueca-dark");
            expect(model.theme).toBe("ueca-dark");
            expect(await model.toggle()).toBe("ueca-light");
            expect(html).toHaveAttribute("data-color-mode", "light");
        });
    });

    describe("messages", () => {
        it("answers the theme queries", async () => {
            localStorage.setItem(THEME_STORAGE_KEY, "ueca-dark");
            await mount(AppThemeManager, { id: "theme" });

            expect(await appMessageBus.unicast("App.Theme.GetTheme")).toBe("ueca-dark");
            expect(await appMessageBus.unicast("App.Theme.GetMode")).toBe("dark");
            expect(await appMessageBus.unicast("App.Theme.ListThemes")).toEqual(THEMES);
        });

        it("SetTheme, SetMode and ToggleTheme change the active theme", async () => {
            preferDark(false);
            const { model } = await mount(AppThemeManager, { id: "theme" });

            await appMessageBus.unicast("App.Theme.SetTheme", "ueca-dark");
            expect(model.theme).toBe("ueca-dark");

            await appMessageBus.unicast("App.Theme.SetMode", "light");
            expect(model.theme).toBe("ueca-light");

            expect(await appMessageBus.unicast("App.Theme.ToggleTheme")).toBe("ueca-dark");
            await settle();
            expect(html).toHaveAttribute("data-theme", "ueca-dark");
        });
    });
});

// An app list: a theme the package does not ship, and a second dark one. Registered through
// Register["themeId"] in an app; cast here, where nothing is registered.
const ACME_THEMES = [
    { id: "acme-paper", label: "Paper", mode: "light" },
    { id: "ueca-dark", label: "Dark", mode: "dark" },
    { id: "acme-night", label: "Night", mode: "dark" }
] as ThemeDescriptor[];

describe("AppThemeManager with a theme list of the app", () => {
    it("restores a stored theme of that list under the storage key of the app", async () => {
        localStorage.setItem("acme-theme", "acme-night");

        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES, storageKey: "acme-theme" });

        expect(model.theme).toBe("acme-night");
        expect(html).toHaveAttribute("data-theme", "acme-night");
        expect(html).toHaveAttribute("data-color-mode", "dark");
    });

    it("does not read the package storage key when given its own", async () => {
        localStorage.setItem(THEME_STORAGE_KEY, "ueca-dark");
        preferDark(false);

        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES, storageKey: "acme-theme" });

        expect(model.theme).toBe("acme-paper");
    });

    it("refuses a theme that is not in the list", async () => {
        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES });

        await model.apply("ueca-light" as ThemeId);

        expect(model.theme).not.toBe("ueca-light");
    });

    it("persists under the key it was given and lists the themes it was given", async () => {
        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES, storageKey: "acme-theme" });

        await model.apply("acme-paper" as ThemeId);

        expect(localStorage.getItem("acme-theme")).toBe("acme-paper");
        expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
        expect(await appMessageBus.unicast("App.Theme.ListThemes")).toEqual(ACME_THEMES);
    });

    it("toggles to the first theme of the other mode in the list", async () => {
        localStorage.setItem("acme-theme", "acme-night");
        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES, storageKey: "acme-theme" });

        expect(await model.toggle()).toBe("acme-paper");
        expect(await model.toggle()).toBe("ueca-dark");
    });

    it("starts a first visit on defaultTheme instead of the OS preference", async () => {
        preferDark(true);

        const { model } = await mount(AppThemeManager, { id: "theme", themes: ACME_THEMES, defaultTheme: "acme-paper" as ThemeId });

        expect(model.theme).toBe("acme-paper");
    });

    // A reader who chose a theme the app has since renamed keeps a theme of the same kind; it fell
    // back to the default or the OS preference, so a dark choice could come back light.
    it("reads a stored retired theme as the theme that took its place, and stores that", async () => {
        localStorage.setItem("acme-theme", "acme-dark");
        preferDark(false);

        const { model } = await mount(AppThemeManager, {
            id: "theme", themes: ACME_THEMES, storageKey: "acme-theme", retiredThemes: { "acme-dark": "acme-night" as ThemeId }
        });

        expect(model.theme).toBe("acme-night");
        expect(html).toHaveAttribute("data-color-mode", "dark");
        expect(localStorage.getItem("acme-theme")).toBe("acme-night");
    });

    it("applies a retired theme asked for as its successor", async () => {
        const { model } = await mount(AppThemeManager, {
            id: "theme", themes: ACME_THEMES, retiredThemes: { "acme-dark": "acme-night" as ThemeId }
        });

        await appMessageBus.unicast("App.Theme.SetTheme", "acme-dark" as ThemeId);

        expect(model.theme).toBe("acme-night");
    });

    it("lets a stored choice win over defaultTheme", async () => {
        localStorage.setItem(THEME_STORAGE_KEY, "ueca-dark");

        const { model } = await mount(AppThemeManager, { id: "theme", defaultTheme: "ueca-light" });

        expect(model.theme).toBe("ueca-dark");
    });
});

describe("AppThemeManager with paired themes", () => {
    const PAIRED = [
        { id: "ueca-light", label: "Light", mode: "light" },
        { id: "ueca-dark", label: "Dark", mode: "dark" },
        { id: "warm-light", label: "Warm", mode: "light", pair: "warm-dark" },
        { id: "warm-dark", label: "Warm dark", mode: "dark" }
    ] as ThemeDescriptor[];

    it("toggles within the family", async () => {
        localStorage.setItem(THEME_STORAGE_KEY, "warm-light");
        const { model } = await mount(AppThemeManager, { id: "theme", themes: PAIRED });

        expect(await model.toggle()).toBe("warm-dark");
        expect(await model.toggle()).toBe("warm-light");
    });

    it("keeps the family when a mode is set, and keeps the theme when it already has that mode", async () => {
        localStorage.setItem(THEME_STORAGE_KEY, "warm-light");
        const { model } = await mount(AppThemeManager, { id: "theme", themes: PAIRED });

        await appMessageBus.unicast("App.Theme.SetMode", "dark");
        expect(model.theme).toBe("warm-dark");

        await appMessageBus.unicast("App.Theme.SetMode", "dark");
        expect(model.theme).toBe("warm-dark");
    });
});
