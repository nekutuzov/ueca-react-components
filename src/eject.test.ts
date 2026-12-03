import { afterEach, beforeEach, describe, expect, it } from "vitest";

// `npx ueca-react-components eject`, run for real against this repository's source, as an app runs it
// against the installed package's. Before a release every unit is ejected into an app built on the
// release tarball, its copy type-checked and its tests run there; this pins the command's own rules.
//
// The test tsconfig carries no Node typings, so the little of the API used is typed here.
type SpawnResult = { status: number; stdout: string; stderr: string };

declare const process: {
    execPath: string;
    getBuiltinModule(id: "node:fs"): {
        readFileSync(path: string, encoding: "utf8"): string;
        existsSync(path: string): boolean;
        readdirSync(path: string): string[];
        mkdtempSync(prefix: string): string;
        mkdirSync(path: string, options: { recursive: boolean }): void;
        rmSync(path: string, options: { recursive: boolean; force: boolean }): void;
    };
    getBuiltinModule(id: "node:os"): { tmpdir(): string };
    getBuiltinModule(id: "node:child_process"): {
        spawnSync(command: string, args: string[], options: { cwd: string; encoding: "utf8" }): SpawnResult;
    };
};

const fs = process.getBuiltinModule("node:fs");
const { spawnSync } = process.getBuiltinModule("node:child_process");
const ROOT = `${(import.meta as ImportMeta & { dirname: string }).dirname}/..`;
const BIN = `${ROOT}/bin/ueca-react-components.mjs`;

let app: string;

beforeEach(() => {
    app = fs.mkdtempSync(`${process.getBuiltinModule("node:os").tmpdir()}/ueca-eject-`);
});

afterEach(() => {
    fs.rmSync(app, { recursive: true, force: true });
});

function eject(...args: string[]): SpawnResult {
    return spawnSync(process.execPath, [BIN, "eject", ...args], { cwd: app, encoding: "utf8" });
}

const copied = (path: string): string => fs.readFileSync(`${app}/${path}`, "utf8");
const original = (path: string): string => fs.readFileSync(`${ROOT}/src/${path}`, "utf8");

describe("npx ueca-react-components eject", () => {
    it("copies a folder into src/components with its CSS and test, and renames its own classes", () => {
        expect(eject("button").status).toBe(0);

        expect(fs.readdirSync(`${app}/src/components/button`).sort()).toEqual(["button.css", "button.test.tsx", "button.tsx"]);
        expect(copied("src/components/button/button.css")).toContain(".app-button-contained");
        expect(copied("src/components/button/button.css")).not.toMatch(/\.ueca-button/);
        expect(copied("src/components/button/button.tsx")).toContain("app-button-${model.variant}");
        expect(copied("src/components/button/button.test.tsx")).not.toMatch(/[".]ueca-button/);
        // Still built on the installed package.
        expect(copied("src/components/button/button.tsx")).toContain("from \"ueca-react-components\"");
    });

    it("imports what the folder exports from the folder, so the test tests the copy", () => {
        expect(eject("button").status).toBe(0);
        const test = copied("src/components/button/button.test.tsx");

        expect(test).toMatch(/import \{ Button \} from "\.\/button";/);
        expect(test).toMatch(/import \{ abort \} from "ueca-react-components";/);
    });

    it("renames what a template makes wherever it is written, though no rule targets it", () => {
        expect(eject("select").status).toBe(0);

        expect(copied("src/components/select/select.tsx")).toContain("app-select-${model.size}");
        expect(copied("src/components/select/select.test.tsx")).toContain("app-select-medium");
        expect(copied("src/components/select/select.test.tsx")).not.toContain("ueca-select-medium");
    });

    it("changes nothing but the prefix of those classes", () => {
        expect(eject("button").status).toBe(0);

        // Either prefix read as one: the copy differs only where ueca- became app-. (The test's imports
        // change too, above.)
        const unprefixed = (text: string) => text.replace(/\b(?:app|ueca)-/g, "x-");
        for (const file of ["button.tsx", "button.css"]) {
            const source = original(`components/buttons/button/${file}`);
            const copy = copied(`src/components/button/${file}`);
            expect(copy).not.toBe(source);
            expect(unprefixed(copy)).toBe(unprefixed(source));
        }
    });

    it("finds a folder by anything it exports", () => {
        expect(eject("SaveButton").status).toBe(0);
        expect(eject("PasswordField").status).toBe(0);
        expect(eject("useTable").status).toBe(0);

        expect(fs.readdirSync(`${app}/src/components`).sort()).toEqual(["table", "textField", "toolButtons"]);
    });

    it("keeps a class the code applies but its CSS leaves to the theme", () => {
        expect(eject("table").status).toBe(0);

        expect(copied("src/components/table/table.tsx")).toContain("ueca-caption");
        expect(copied("src/components/table/table.tsx")).toContain("app-table-cell");
    });

    it("keeps the classes a stylesheet still styling the copy relies on", () => {
        expect(eject("tabsContainer").status).toBe(0);
        const code = copied("src/components/tabsContainer/tabsContainer.tsx");

        // base.css's utility, and tab.css's `.ueca-tabs-vertical .ueca-tab` for the package Tabs it renders.
        expect(code).toContain("ueca-focus-bleed");
        expect(code).toContain("ueca-tabs-vertical");
        expect(code).toContain("app-tabs-container");
    });

    it("does not count a class named in a comment as applied", () => {
        expect(eject("menu").status).toBe(0);

        expect(copied("src/components/menu/menu.css")).toContain(".ueca-popover-menu");
        expect(copied("src/components/menu/menu.tsx")).toContain("app-menulist");
    });

    it("takes --dest, --prefix and --no-tests", () => {
        expect(eject("checkbox", "--dest", "src/ui", "--prefix=acme", "--no-tests").status).toBe(0);

        expect(fs.readdirSync(`${app}/src/ui/checkbox`).sort()).toEqual(["checkbox.css", "checkbox.tsx"]);
        expect(copied("src/ui/checkbox/checkbox.css")).toMatch(/\.acme-checkbox/);
    });

    it("lists what can be ejected, components and services, and not the shared folders", () => {
        const list = eject("--list").stdout.split(/\r?\n/).filter(Boolean);

        expect(list).toEqual(expect.arrayContaining(["button", "table", "dateTimePicker", "appRouter", "appTooltipManager"]));
        expect(list).not.toContain("base");
        expect(list).not.toContain("layout");
        expect(list.length).toBeGreaterThan(50);
    });

    it("refuses what is not a unit of its own, and says why", () => {
        const block = eject("Block");
        const base = eject("useUIBase");
        const nothing = eject("Gizmo");

        expect(block.status).toBe(1);
        expect(block.stderr).toContain("src/components/layout/block.tsx");
        expect(base.status).toBe(1);
        expect(base.stderr).toContain("base chain");
        expect(nothing.status).toBe(1);
        expect(nothing.stderr).toContain("--list");
        expect(fs.existsSync(`${app}/src`)).toBe(false);
    });

    it("refuses to overwrite a copy, a prefix of ueca, and a path inside the package", () => {
        fs.mkdirSync(`${app}/src/components/button`, { recursive: true });

        expect(eject("button").status).toBe(1);
        expect(eject("switch", "--prefix", "ueca").status).toBe(1);
        expect(eject("switch", "--prefix", "Bad").status).toBe(1);
        expect(eject("switch", `--dest=${ROOT}/src`).status).toBe(1);
        expect(fs.readdirSync(`${app}/src/components/button`)).toEqual([]);
    });
});
