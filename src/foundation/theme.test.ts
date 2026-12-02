import { describe, expect, it, vi } from "vitest";
import {
    isThemeId, preferredThemeId, ThemeDescriptor, ThemeId, themeIdForMode, themeMode, THEMES
} from "ueca-react-components";

// themes.css is read from disk because Vitest empties every CSS import, `?raw` included. The test
// tsconfig carries no Node typings, so the one Node API used is typed here.
declare const process: { getBuiltinModule(id: "node:fs"): { readFileSync(path: string, encoding: "utf8"): string } };

function themesCss(): string {
    const dir = (import.meta as ImportMeta & { dirname: string }).dirname;
    return process.getBuiltinModule("node:fs").readFileSync(`${dir}/../styles/themes.css`, "utf8");
}

function preferDark(dark: boolean) {
    return vi.spyOn(window, "matchMedia").mockImplementation(
        (query) => ({ matches: dark && query === "(prefers-color-scheme: dark)", media: query }) as MediaQueryList
    );
}

// An app's own list: a theme the package does not ship, and a second dark one.
const APP_THEMES = [
    { id: "acme-paper", label: "Paper", mode: "light" },
    { id: "ueca-dark", label: "Dark", mode: "dark" },
    { id: "acme-night", label: "Night", mode: "dark" }
] as ThemeDescriptor[];

describe("theme registry", () => {
    it.each([
        ["ueca-light", true],
        ["ueca-dark", true],
        ["light", false],
        ["UECA-DARK", false],
        ["", false]
    ])("isThemeId(%j) is %s", (value, expected) => {
        expect(isThemeId(value)).toBe(expected);
    });

    it("picks the theme for a colour mode", () => {
        expect(themeIdForMode("dark")).toBe("ueca-dark");
        expect(themeIdForMode("light")).toBe("ueca-light");
    });

    it("reads each registered theme's mode, and treats an unknown id as light", () => {
        for (const theme of THEMES) {
            expect(themeMode(theme.id), theme.id).toBe(theme.mode);
        }
        expect(themeMode("ueca-sepia" as ThemeId)).toBe("light");
    });

    it("gives every registered theme its own colour block in themes.css", () => {
        const css = themesCss();

        for (const theme of THEMES) {
            expect(css, theme.id).toContain(`:root[data-theme="${theme.id}"]`);
        }
    });
});

describe("an app's own theme list", () => {
    it("knows only the themes in that list", () => {
        expect(isThemeId("acme-paper", APP_THEMES)).toBe(true);
        expect(isThemeId("ueca-light", APP_THEMES)).toBe(false);
    });

    it("picks the FIRST theme of a mode in list order", () => {
        expect(themeIdForMode("dark", APP_THEMES)).toBe("ueca-dark");
        expect(themeIdForMode("light", APP_THEMES)).toBe("acme-paper");
    });

    it("falls back to the list's first theme when it has none of that mode", () => {
        const darkOnly = APP_THEMES.filter((t) => t.mode === "dark");

        expect(themeIdForMode("light", darkOnly)).toBe("ueca-dark");
    });

    it("reads a mode from that list", () => {
        expect(themeMode("acme-night" as ThemeId, APP_THEMES)).toBe("dark");
        expect(themeMode("acme-paper" as ThemeId, APP_THEMES)).toBe("light");
    });

    it("follows the OS preference within that list", () => {
        preferDark(true);
        expect(preferredThemeId(APP_THEMES)).toBe("ueca-dark");

        preferDark(false);
        expect(preferredThemeId(APP_THEMES)).toBe("acme-paper");
    });
});

describe("preferredThemeId", () => {
    // First visit follows the OS preference.
    it("follows an OS preference for dark", () => {
        const matchMedia = preferDark(true);

        expect(preferredThemeId()).toBe("ueca-dark");
        expect(matchMedia).toHaveBeenCalledWith("(prefers-color-scheme: dark)");
    });

    it("chooses light when the OS does not prefer dark", () => {
        preferDark(false);

        expect(preferredThemeId()).toBe("ueca-light");
    });

    it("chooses light where matchMedia is unavailable", () => {
        vi.stubGlobal("matchMedia", undefined);

        expect(preferredThemeId()).toBe("ueca-light");
    });
});

// A family in two modes: the light one names its pair, the dark one does not, and both directions
// still find each other.
const PAIRED = [
    { id: "ueca-light", label: "Light", mode: "light" },
    { id: "ueca-dark", label: "Dark", mode: "dark" },
    { id: "warm-light", label: "Warm", mode: "light", pair: "warm-dark" },
    { id: "warm-dark", label: "Warm dark", mode: "dark" }
] as ThemeDescriptor[];

describe("paired themes", () => {
    it("go from a theme to its pair, whichever side names it", () => {
        expect(themeIdForMode("dark", PAIRED, "warm-light" as ThemeId)).toBe("warm-dark");
        expect(themeIdForMode("light", PAIRED, "warm-dark" as ThemeId)).toBe("warm-light");
    });

    it("keep a theme that already has the mode asked for", () => {
        expect(themeIdForMode("light", PAIRED, "warm-light" as ThemeId)).toBe("warm-light");
    });

    it("fall back to the first theme of the mode for a theme with no pair", () => {
        expect(themeIdForMode("dark", PAIRED, "ueca-light")).toBe("ueca-dark");
        expect(themeIdForMode("dark", APP_THEMES, "acme-paper" as ThemeId)).toBe("ueca-dark");
    });

    it("ignore a pair of the same mode", () => {
        const odd = [...PAIRED, { id: "odd", label: "Odd", mode: "light", pair: "ueca-light" }] as ThemeDescriptor[];

        expect(themeIdForMode("dark", odd, "odd" as ThemeId)).toBe("ueca-dark");
    });
});
