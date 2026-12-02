import { describe, expect, it } from "vitest";
import { cssColor, mergeUnder, plainCopy, srgbToRgba } from "./chartTheme";

describe("srgbToRgba", () => {
    // What a browser answers for a color-mix() in srgb, which Plotly 3 cannot read.
    it.each([
        ["color(srgb 1 0.5 0)", "rgba(255, 128, 0, 1)"],
        ["color(srgb 0.886 0.902 0.925 / 0.7)", "rgba(226, 230, 236, 0.7)"],
        ["color(srgb 0 0 1 / 25%)", "rgba(0, 0, 255, 0.25)"],
        ["COLOR(SRGB 1 1 1)", "rgba(255, 255, 255, 1)"],
        ["color(srgb 1.2 -0.1 0.5)", "rgba(255, 0, 128, 1)"]
    ])("rewrites %s as %s", (color, rgba) => {
        expect(srgbToRgba(color)).toBe(rgba);
    });

    it.each(["rgb(1, 2, 3)", "#ffffff", "color(display-p3 1 0 0)", "color(srgb none 0 0)", "", undefined])(
        "leaves %s to the caller",
        (color) => {
            expect(srgbToRgba(color)).toBeUndefined();
        }
    );
});

describe("cssColor", () => {
    it("answers in the form the browser resolves a colour to", () => {
        const probe = document.createElement("span");
        document.body.appendChild(probe);

        expect(cssColor(probe, "#ff8800")).toBe("rgb(255, 136, 0)");
        expect(cssColor(probe, "")).toBeUndefined();
        // Not a colour the browser knows: Plotly gets it as it is, and decides.
        expect(cssColor(probe, "not-a-colour")).toBe("not-a-colour");

        probe.remove();
    });
});

describe("mergeUnder", () => {
    it("merges plain objects key by key, the top one winning", () => {
        const base = { font: { family: "Sans", color: "black" }, margin: { t: 32 }, colorway: ["red", "blue"] };
        const over = { font: { color: "white" }, colorway: ["green"], title: { text: "T" } };

        expect(mergeUnder(base, over)).toEqual({
            font: { family: "Sans", color: "white" },
            margin: { t: 32 },
            colorway: ["green"],
            title: { text: "T" }
        });
        expect(base).toEqual({ font: { family: "Sans", color: "black" }, margin: { t: 32 }, colorway: ["red", "blue"] });
    });

    it("keeps the base where the top is undefined, and lets null replace it", () => {
        expect(mergeUnder({ a: 1, b: 2 }, { a: undefined, b: null })).toEqual({ a: 1, b: null });
        expect(mergeUnder({ a: 1 }, undefined)).toEqual({ a: 1 });
    });

    it("never lets a JSON __proto__ key replace the result's prototype", () => {
        const merged = mergeUnder({ a: 1 }, JSON.parse('{ "__proto__": { "polluted": true }, "b": 2 }')) as Record<string, unknown>;

        expect(merged).toEqual({ a: 1, b: 2 });
        expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
        expect(merged.polluted).toBeUndefined();
    });
});

describe("plainCopy", () => {
    it("copies arrays and plain objects all the way down, and passes everything else as it is", () => {
        const values = new Float64Array([1, 2]);
        const when = new Date(0);
        const figure = [{ x: [when], y: values, marker: { color: ["red"] } }];

        const copy = plainCopy(figure);

        expect(copy).toEqual(figure);
        expect(copy).not.toBe(figure);
        expect(copy[0]).not.toBe(figure[0]);
        expect(copy[0].x).not.toBe(figure[0].x);
        expect(copy[0].marker.color).not.toBe(figure[0].marker.color);
        expect(copy[0].y).toBe(values);
        expect(copy[0].x[0]).toBe(when);
    });

    it("drops a JSON __proto__ key", () => {
        const copy = plainCopy(JSON.parse('{ "__proto__": { "polluted": true }, "a": 1 }')) as Record<string, unknown>;

        expect(copy).toEqual({ a: 1 });
        expect(copy.polluted).toBeUndefined();
    });
});
