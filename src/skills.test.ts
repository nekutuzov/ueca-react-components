import { afterEach, describe, expect, it } from "vitest";
import * as main from "ueca-react-components";
import * as charts from "ueca-react-components/charts";
import * as code from "ueca-react-components/code";
import * as markdown from "ueca-react-components/markdown";

// The agent skill (skills/ueca-react-components/) held to the code it describes: the catalogue names
// every component the entries export and nothing they do not, its paths and showcase pages exist, the
// services reference names every bus message, and the icon roles are the registry's. A new component
// fails here until it has its entry. The command that installs the skill (bin/) is run for real.
//
// Read from disk as manifest.test.ts reads package.json: the test tsconfig carries no Node typings,
// so the little of the API used is typed here.
type SpawnResult = { status: number; stdout: string; stderr: string };

declare const process: {
    execPath: string;
    getBuiltinModule(id: "node:fs"): {
        readFileSync(path: string, encoding: "utf8"): string;
        writeFileSync(path: string, text: string): void;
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
const ROOT = `${(import.meta as ImportMeta & { dirname: string }).dirname}/..`;
const SKILL = `${ROOT}/skills/ueca-react-components`;
const read = (path: string): string => fs.readFileSync(`${ROOT}/${path}`, "utf8");

const catalog = read("skills/ueca-react-components/reference/catalog.md");

// What counts as a component among an entry's exports: a UECA component (an element with its use*
// hook), or a plain React function or class component. Not a glyph (`DeleteIcon`: the Icon entry
// covers them), and not a class that is no component (DetailedError, AppURL).
function components(entry: Record<string, unknown>): string[] {
    return Object.entries(entry)
        .filter(([name, value]) => /^[A-Z]/.test(name) && typeof value === "function")
        .filter(([name, value]) => {
            if (typeof entry[`use${name}`] === "function") {
                return true;
            }
            if (name !== "Icon" && name.endsWith("Icon")) {
                return false;
            }
            const isClass = Function.prototype.toString.call(value).startsWith("class");
            return !isClass || !!(value as { prototype?: { isReactComponent?: unknown } }).prototype?.isReactComponent;
        })
        .map(([name]) => name);
}

const ENTRIES: Record<string, unknown>[] = [main, charts, code, markdown];
const exported = new Set(ENTRIES.flatMap((entry) => Object.keys(entry)));

// "### SaveButton, CancelButton" -> ["SaveButton", "CancelButton"]
const catalogued = [...catalog.matchAll(/^### (.+)$/gm)].flatMap((m) => m[1].split(", ").map((s) => s.trim()));

describe("the skill's catalogue", () => {
    it("has an entry for every component the entries export", () => {
        const found = ENTRIES.flatMap(components);

        // Some 80 (UECA, plain and the other entries' components); fewer means the search broke.
        expect(found.length).toBeGreaterThan(75);
        expect(found.filter((name) => !catalogued.includes(name))).toEqual([]);
    });

    it("names only what the entries export, once", () => {
        expect(catalogued.filter((name) => !exported.has(name))).toEqual([]);
        expect(catalogued.filter((name, i) => catalogued.indexOf(name) !== i)).toEqual([]);
    });

    it("points at source that exists", () => {
        const paths = [...catalog.matchAll(/`(src\/[^`]+)`/g)].map((m) => m[1]);

        expect(paths.length).toBeGreaterThan(50);
        expect(paths.filter((path) => !fs.existsSync(`${ROOT}/${path}`))).toEqual([]);
    });

    it("points at showcase pages that exist", () => {
        const routes = [...read("showcase/src/routes.tsx").matchAll(/^\s*"(\/[^"]*)":/gm)].map((m) => m[1]);
        const pages = [...catalog.matchAll(/(?:page|Playground) `(\/[^`]*)`/g)].map((m) => m[1]);

        expect(pages.length).toBeGreaterThan(50);
        expect(pages.filter((page) => !routes.includes(page))).toEqual([]);
    });
});

describe("the skill's references", () => {
    it("SKILL.md is named for its folder and links every reference, each of which exists", () => {
        const skill = fs.readFileSync(`${SKILL}/SKILL.md`, "utf8");
        const linked = [...skill.matchAll(/\]\(reference\/([^)]+)\)/g)].map((m) => m[1]);

        expect(skill).toMatch(/^---\r?\nname: ueca-react-components\r?\ndescription: >/);
        expect(fs.readdirSync(`${SKILL}/reference`).sort()).toEqual([...new Set(linked)].sort());
    });

    it("the services reference names every message of the package's contract", () => {
        const messages = [...read("src/foundation/messages.ts").matchAll(/^\s*"([A-Z][A-Za-z]*(?:\.[A-Za-z]+)+)":/gm)].map((m) => m[1]);
        const services = read("skills/ueca-react-components/reference/services.md");

        expect(messages.length).toBeGreaterThan(40);
        expect(messages.filter((message) => !services.includes(`\`${message}\``))).toEqual([]);
    });

    it("the theming reference lists the registry's icon roles", () => {
        const theming = read("skills/ueca-react-components/reference/theming.md");
        const listed = /The package's roles:\s*`([^`]+)`/.exec(theming)[1].split(/\s+/);

        expect(listed.sort()).toEqual(Object.keys(main.ICONS).sort());
    });
});

describe("npx ueca-react-components skills", () => {
    const { spawnSync } = process.getBuiltinModule("node:child_process");
    const BIN = `${ROOT}/bin/ueca-react-components.mjs`;
    let scratch: string;

    function run(...args: string[]): SpawnResult {
        return spawnSync(process.execPath, [BIN, ...args], { cwd: scratch, encoding: "utf8" });
    }

    afterEach(() => {
        fs.rmSync(scratch, { recursive: true, force: true });
    });

    function newScratch() {
        scratch = fs.mkdtempSync(`${process.getBuiltinModule("node:os").tmpdir()}/ueca-skills-`);
    }

    it("copies the skill into .claude/skills, and replaces it on the next run", () => {
        newScratch();
        fs.mkdirSync(`${scratch}/.claude/skills/own-skill`, { recursive: true });

        expect(run("skills").status).toBe(0);
        const copied = `${scratch}/.claude/skills/ueca-react-components`;
        expect(fs.readFileSync(`${copied}/SKILL.md`, "utf8")).toBe(fs.readFileSync(`${SKILL}/SKILL.md`, "utf8"));
        expect(fs.existsSync(`${copied}/reference/catalog.md`)).toBe(true);

        fs.writeFileSync(`${copied}/stale.md`, "dropped in a later release");
        expect(run("skills").status).toBe(0);
        expect(fs.existsSync(`${copied}/stale.md`)).toBe(false);
        // The project's own skills are left alone.
        expect(fs.existsSync(`${scratch}/.claude/skills/own-skill`)).toBe(true);
    });

    it("writes where --dest says", () => {
        newScratch();

        expect(run("skills", "--dest", "agent/rules").status).toBe(0);
        expect(fs.existsSync(`${scratch}/agent/rules/ueca-react-components/SKILL.md`)).toBe(true);
    });

    it("refuses a --dest with no path, and inside the package", () => {
        newScratch();

        expect(run("skills", "--dest").status).toBe(1);
        expect(run("skills", `--dest=${ROOT}/skills`).status).toBe(1);
        expect(fs.existsSync(`${scratch}/.claude`)).toBe(false);
    });

    it("never fails with --auto, for an app's postinstall", () => {
        newScratch();

        expect(run("skills", "--auto", "--dest").status).toBe(0);
    });

    it("prints its help without a command, and fails on an unknown one", () => {
        newScratch();

        expect(run().stdout).toContain("ueca-react-components <command>");
        expect(run("eject").status).toBe(1);
    });
});
