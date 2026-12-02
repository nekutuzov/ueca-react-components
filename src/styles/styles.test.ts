import { describe, expect, it } from "vitest";

// Package-wide checks over the CSS and the markup, read from disk: Vitest empties every CSS import,
// and there is no glob over the tree. The test tsconfig carries no Node typings, so the Node API
// used is typed here.
declare const process: {
    getBuiltinModule(id: "node:fs"): {
        readFileSync(path: string, encoding: "utf8"): string;
        readdirSync(path: string, options: { recursive: true }): string[];
    };
};

const SRC = `${(import.meta as ImportMeta & { dirname: string }).dirname}/..`;
const SEPARATOR = String.fromCharCode(92);

// The markdown article re-dresses a third party's stylesheet, so its class and property names are
// that library's, not ours.
const MARKDOWN_CSS = "markdown/markdown.css";

function sources(...extensions: string[]): { path: string; text: string }[] {
    const fs = process.getBuiltinModule("node:fs");
    return fs.readdirSync(SRC, { recursive: true })
        .map((path) => path.split(SEPARATOR).join("/"))
        .filter((path) => extensions.some((ext) => path.endsWith(ext)) && !path.includes(".test."))
        .map((path) => ({ path, text: fs.readFileSync(`${SRC}/${path}`, "utf8") }));
}

function withoutComments(css: string): string {
    return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

// Every selector in a stylesheet: the text before each "{", minus at-rule preludes and keyframe steps.
function selectors(css: string): string[] {
    return withoutComments(css).split("}").flatMap((chunk) => chunk.split("{").slice(0, -1))
        .map((selector) => selector.trim())
        .filter((selector) => selector && !selector.startsWith("@") && !/^(from|to|[\d.]+%)(\s*,\s*(from|to|[\d.]+%))*$/.test(selector));
}

describe("CSS custom properties", () => {
    // Our names carry the prefix so an app's own --border or --bg can never collide with them.
    it("are all --ueca-*, apart from the markdown preview's own --color-*", () => {
        const offenders: string[] = [];
        for (const { path, text } of sources(".css")) {
            for (const [, name] of withoutComments(text).matchAll(/(?<![\w-])--([a-zA-Z][\w-]*)/g)) {
                if (!name.startsWith("ueca-") && !(path === MARKDOWN_CSS && name.startsWith("color-"))) {
                    offenders.push(`${path}: --${name}`);
                }
            }
        }
        for (const { path, text } of sources(".ts", ".tsx")) {
            for (const [, name] of text.matchAll(/(?:var\(|["'`])--([a-zA-Z][\w-]*)/g)) {
                if (!name.startsWith("ueca-")) {
                    offenders.push(`${path}: --${name}`);
                }
            }
        }

        expect(offenders).toEqual([]);
    });

    // A renamed or mistyped token fails quietly in the browser: the property falls back to nothing.
    // A read with a fallback - var(--ueca-tab-strip-gap, 0px) - is a hook an app may set, and is fine.
    it("are all defined somewhere, unless the reader supplies a fallback", () => {
        const defined = new Set<string>();
        for (const { text } of sources(".css")) {
            for (const [, name] of withoutComments(text).matchAll(/(--ueca-[\w-]+)\s*:/g)) {
                defined.add(name);
            }
        }
        for (const { text } of sources(".ts", ".tsx")) {
            for (const [, name] of text.matchAll(/["'](--ueca-[\w-]+)["']\s*:/g)) {
                defined.add(name);
            }
        }

        const undefinedReads: string[] = [];
        for (const { path, text } of [...sources(".css"), ...sources(".ts", ".tsx")]) {
            const body = path.endsWith(".css") ? withoutComments(text) : text;
            for (const [, name] of body.matchAll(/var\((--ueca-[\w-]+)\)/g)) {
                if (!defined.has(name)) {
                    undefinedReads.push(`${path}: ${name}`);
                }
            }
        }

        expect([...new Set(undefinedReads)]).toEqual([]);
    });
});

describe("CSS classes", () => {
    // Bare class names (.hidden, .active, .selected) are exactly the ones a CSS framework in the app
    // also styles. Ours all carry the prefix.
    it("are all ueca-*, apart from the markdown preview's own", () => {
        const offenders: string[] = [];
        for (const { path, text } of sources(".css").filter(({ path }) => path !== MARKDOWN_CSS)) {
            for (const selector of selectors(text)) {
                for (const [, name] of selector.replace(/\[[^\]]*\]/g, "").matchAll(/\.([a-zA-Z_][\w-]*)/g)) {
                    if (!name.startsWith("ueca-")) {
                        offenders.push(`${path}: .${name} in "${selector}"`);
                    }
                }
            }
        }

        expect(offenders).toEqual([]);
    });

    // A rule for a class no component ever applies is dead, and usually the sign of a rename that
    // reached the stylesheet but not the markup. Component stylesheets only: the typography classes
    // in tokens.css are utilities for apps to apply.
    it("in a component stylesheet are all applied by some component", () => {
        const code = sources(".ts", ".tsx").map(({ text }) => text).join(" ");
        const quote = "[\"'` ]";
        const orphans: string[] = [];
        for (const { path, text } of sources(".css").filter(({ path }) => path.startsWith("components/"))) {
            for (const selector of selectors(text)) {
                for (const [, name] of selector.replace(/\[[^\]]*\]/g, "").matchAll(/\.(ueca-[\w-]+)/g)) {
                    // Followed by a quote or a space, or by ${ when a template goes on: ueca-radio-item${disabled ? ...}
                    const literal = new RegExp(quote + name + "(" + quote + "|[$][{])").test(code);
                    // Built at run time: from a longer prefix (ueca-select-${size} gives ueca-select-small), or as
                    // ueca-${value} where the value appears as a literal (orientation "vertical" gives ueca-vertical).
                    const parts = name.split("-");
                    const fromPrefix = parts.some((_, i) => i > 1 && code.includes(parts.slice(0, i).join("-") + "-${"));
                    const fromValue = code.includes("ueca-${") && new RegExp(quote + name.slice("ueca-".length) + quote).test(code);
                    const built = fromPrefix || fromValue;
                    if (!literal && !built) {
                        orphans.push(`${path}: .${name}`);
                    }
                }
            }
        }

        expect([...new Set(orphans)]).toEqual([]);
    });
});

// base.css's .ueca-focus-bleed pads a clipping box by the ring's reach and pulls it back out with the
// same negative margin, which leaves the content where it was only while the box's width can follow
// the margins. Col's `fill` writes `width: 100%` inline, and against that the margins shift the box
// left instead, taking twice the bleed off its content on the right: the tab panel lost 10px that
// way. The markup is scanned, so a new wearer cannot bring it back.
describe("the focus bleed utility", () => {
    it("lets a fill Col that wears it stretch, rather than shifting it left", () => {
        const wearers = sources(".tsx").flatMap(({ path, text }) =>
            (text.match(/<Col\b[^>]*className="ueca-focus-bleed"[^>]*>/g) ?? []).map((tag) => ({ path, tag })));
        const offenders = wearers
            .filter(({ tag }) => /\sfill[\s>]/.test(tag) && !/\swidth=\{?"auto"\}?[\s>]/.test(tag))
            .map(({ path, tag }) => `${path}: ${tag}`);

        expect(wearers.map(({ path }) => path)).toContain("components/tabs/tabsContainer/tabsContainer.tsx");
        expect(offenders).toEqual([]);
    });
});

// The focus-indicator policy, from an audit of every focusable control. Each rule started as a real
// defect: Button and IconButton suppressed the browser's ring and drew nothing in its
// place; Checkbox and RadioGroup keyed off bare :focus and painted a keyboard ring on a mouse click;
// and `transition: all` animated outline-color out of currentColor, which flashed the ring in the
// body ink, near-white under a dark theme. These are style rules, so nothing else in the suite can
// catch a regression: the build and the types are happy while a control stops saying where the
// keyboard is. The markdown article is a third party's stylesheet and is left out.
describe("the focus indicator", () => {
    const sheets = sources(".css")
        .filter(({ path }) => path !== MARKDOWN_CSS)
        .map(({ path, text }) => ({ path, css: withoutComments(text) }));

    // One entry per rule block, so a violation names the selector that caused it.
    const blocks = sheets.flatMap(({ path, css }) => css.split("}").map((chunk) => {
        const [selector, body] = chunk.split("{");
        return { path, selector: selector ?? "", body: body ?? "" };
    }));

    it("finds the stylesheets it guards", () => {
        expect(sheets.length).toBeGreaterThan(20);
    });

    // Suppressing the browser's ring is allowed only where a replacement is supplied.
    it("is never suppressed without a replacement", () => {
        const offenders = sheets
            .filter(({ css }) => /outline:\s*none/.test(css))
            .filter(({ css }) => !/:focus-visible|:focus-within/.test(css))
            .map(({ path }) => path);

        expect(offenders).toEqual([]);
    });

    // :focus-visible, never bare :focus. The browser's own heuristic is the design: it matches on a
    // mouse click for text entry, where the caret needs a home, and withholds it for buttons,
    // checkboxes and links. Bare :focus overrides that and indicates on every pointer click.
    // :focus-within is the sanctioned exception, a wrapper painting for a descendant input; and
    // `:-webkit-autofill:focus` is not an indicator at all, it keeps Chrome's autofill wash steady.
    it("keys off :focus-visible rather than bare :focus", () => {
        const offenders = blocks
            .filter(({ selector }) => /:focus(?![-\w(])/.test(selector) && !/-webkit-autofill/.test(selector))
            .map(({ path, selector }) => `${path}: ${selector.trim()}`);

        expect(offenders).toEqual([]);
    });

    // `transition: all` includes outline-color, whose resting value is currentColor, so a rule that
    // turns the outline on animates the ring FROM the text colour.
    it("is never animated by `transition: all`", () => {
        const offenders = sheets
            .filter(({ css }) => /transition:\s*all\b/.test(css))
            .map(({ path }) => path);

        expect(offenders).toEqual([]);
    });

    // --ueca-focus is a 30% wash, the `selected` tint, about 1.4:1 against the paper; the ring is
    // --ueca-focus-ring, the accent at full strength, which clears WCAG 2.4.11's 3:1.
    it("paints with --ueca-focus-ring, never the --ueca-focus wash", () => {
        const offenders = blocks
            .filter(({ selector }) => /:focus-visible|:focus-within/.test(selector))
            .filter(({ body }) => /var\(--ueca-focus\)/.test(body))
            .map(({ path, selector }) => `${path}: ${selector.trim()}`);

        expect(offenders).toEqual([]);
    });

    // Focus may share a rule with hover, but the same file must also style one of those elements on
    // focus alone. Sharing alone made menu rows and triggers look the same focused as under a
    // resting pointer, and invisible where an `.open` state used the same colour.
    it("is never only the hover state", () => {
        const classesIn = (selector: string) => new Set(selector.match(/\.[\w-]+/g) ?? []);
        const offenders = blocks
            .filter(({ selector }) => /:hover/.test(selector) && /:focus-visible|:focus-within/.test(selector))
            .filter(({ path, selector }) => {
                const shared = classesIn(selector);
                return !blocks.some((other) =>
                    other.path === path
                    && /:focus-visible|:focus-within/.test(other.selector)
                    && !/:hover/.test(other.selector)
                    && [...classesIn(other.selector)].some((name) => shared.has(name)));
            })
            .map(({ path, selector }) => `${path}: ${selector.replace(/\s+/g, " ").trim()}`);

        expect(offenders).toEqual([]);
    });
});

describe("Code colours", () => {
    // Keyed on the mode as well as on the package's own dark theme: an app's dark theme kept the
    // light palette on its dark ground. CodeBlock and the markdown article both read them.
    it("give every dark theme the dark palette", () => {
        const css = withoutComments(sources(".css").find(({ path }) => path === "styles/themes.css").text);
        const dark = css.split("}").find((chunk) => chunk.split("{")[0].includes(':root[data-color-mode="dark"]'));

        expect(dark).toMatch(/--ueca-code-keyword\s*:/);
    });
});
