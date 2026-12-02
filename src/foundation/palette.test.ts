import { describe, expect, it } from "vitest";
import { paletteColors, resolvePaletteColor } from "ueca-react-components";

// themes.css is read from disk because Vitest empties every CSS import, `?raw` included. The test
// tsconfig carries no Node typings, so the one Node API used is typed here.
declare const process: { getBuiltinModule(id: "node:fs"): { readFileSync(path: string, encoding: "utf8"): string } };

function themesCss(): string {
    const dir = (import.meta as ImportMeta & { dirname: string }).dirname;
    return process.getBuiltinModule("node:fs").readFileSync(`${dir}/../styles/themes.css`, "utf8");
}

describe("resolvePaletteColor", () => {
    it.each([
        ["primary.main", "var(--ueca-accent)"],
        ["text.secondary", "var(--ueca-ink-dim)"],
        ["border.color", "var(--ueca-border)"],
        ["marker.color", "var(--ueca-marker)"]
    ] as const)("maps the %s token to its theme variable", (token, css) => {
        expect(resolvePaletteColor(token)).toBe(css);
    });

    it.each(["#ff0000", "rgb(0 128 0)", "var(--custom)", "transparent", "primary"])("passes %s through as a CSS colour", (color) => {
        expect(resolvePaletteColor(color)).toBe(color);
    });

    it.each([undefined, ""])("resolves %j to undefined, so no inline colour is written", (color) => {
        expect(resolvePaletteColor(color)).toBeUndefined();
    });

    // Every value is a var(...) reference, so whatever resolves a token follows a theme switch with
    // no re-render. A literal colour here would freeze that one token in one theme.
    it("resolves every token through a theme variable", () => {
        for (const [token, css] of Object.entries(paletteColors)) {
            expect(css, token).toMatch(/var\(--ueca-[\w-]+\)/);
        }
    });

    it("references only variables that themes.css defines", () => {
        const css = themesCss();
        const defined = new Set([...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));

        for (const [token, value] of Object.entries(paletteColors)) {
            for (const [, variable] of value.matchAll(/var\((--[\w-]+)\)/g)) {
                expect(defined.has(variable), `${token} → ${variable}`).toBe(true);
            }
        }
    });
});
