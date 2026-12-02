import { describe, expect, it, vi } from "vitest";
import {
    AppThemeManager, THEME_STORAGE_KEY, ThemeDescriptor, ThemeId, themeMode, themeRestoreScript, THEMES
} from "ueca-react-components";
import { mount } from "ueca-react-components/testing";

// The restore script runs in index.html before the bundle, and must reach the same theme the manager
// will. Running the real script against the real manager, case by case, is what catches drift in
// the storage key, the ids, the default or the mode mapping.

const html = document.documentElement;

function preferDark(dark: boolean) {
    vi.spyOn(window, "matchMedia").mockImplementation(
        (query) => ({ matches: dark && query === "(prefers-color-scheme: dark)", media: query }) as MediaQueryList
    );
}

function runScript(script: string) {
    new Function(script)();
    const stamped = { theme: html.getAttribute("data-theme"), mode: html.getAttribute("data-color-mode") };
    html.removeAttribute("data-theme");
    html.removeAttribute("data-color-mode");
    return stamped;
}

async function managerChoice(params: Record<string, unknown>) {
    const { model, unmount } = await mount(AppThemeManager, { id: "theme", ...params });
    const themes = (params.themes as ThemeDescriptor[]) ?? THEMES;
    const choice = { theme: model.theme as string, mode: themeMode(model.theme, themes) as string };
    unmount();
    return choice;
}

const ACME_THEMES = [
    { id: "acme-paper", label: "Paper", mode: "light" },
    { id: "acme-night", label: "Night", mode: "dark" }
] as unknown as ThemeDescriptor[];

const ACME = { themes: ACME_THEMES, storageKey: "acme-theme" };

describe("themeRestoreScript", () => {
    it.each(THEMES.map((t) => t.id))("restores the stored %s theme with its mode", (id) => {
        localStorage.setItem(THEME_STORAGE_KEY, id);

        expect(runScript(themeRestoreScript())).toEqual({ theme: id, mode: themeMode(id) });
    });

    // Every case: the script and the manager must land on the same theme.
    it.each([
        ["nothing stored, OS light", {}, null, false],
        ["nothing stored, OS dark", {}, null, true],
        ["an unknown theme stored", {}, "ueca-sepia", true],
        ["a stored theme", {}, "ueca-dark", false],
        ["a default theme, nothing stored", { defaultTheme: "ueca-dark" }, null, false],
        ["a default theme, a stored choice", { defaultTheme: "ueca-dark" }, "ueca-light", false],
        ["an app theme list and key", ACME, "acme-night", false],
        ["an app theme list, nothing stored", ACME, null, true],
        ["an app theme list, a package theme stored", ACME, "ueca-dark", false],
        ["a retired theme stored", { ...ACME, retiredThemes: { "acme-dark": "acme-night" } }, "acme-dark", false],
        ["a theme retired twice stored", { ...ACME, retiredThemes: { "acme-dusk": "acme-dark", "acme-dark": "acme-night" } }, "acme-dusk", false],
        ["a retired theme whose successor is gone too", { ...ACME, retiredThemes: { "acme-dark": "acme-gone" } }, "acme-dark", true]
    ] as const)("agrees with AppThemeManager given %s", async (_case, options, stored, dark) => {
        const key = (options as { storageKey?: string }).storageKey ?? THEME_STORAGE_KEY;
        if (stored) {
            localStorage.setItem(key, stored);
        }
        preferDark(dark);

        const fromScript = runScript(themeRestoreScript(options as { defaultTheme?: ThemeId; retiredThemes?: Record<string, ThemeId> }));
        const fromManager = await managerChoice(options);

        expect(fromScript).toEqual(fromManager);
    });

    it("survives storage that throws on access", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("denied", "SecurityError"); });
        preferDark(true);

        expect(runScript(themeRestoreScript())).toEqual({ theme: "ueca-dark", mode: "dark" });
    });

    it("cannot be closed early by a theme id inside a script element", () => {
        const script = themeRestoreScript({ themes: [{ id: "x</script>" as ThemeId, label: "X", mode: "light" }] });

        expect(script).not.toContain("</script>");
    });
});
