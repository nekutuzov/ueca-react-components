#!/usr/bin/env node
// The package's command line: `npx ueca-react-components <command>`.
//
//   skills   copies the agent skill shipped in this package into a project, where an AI coding agent
//            finds it: .claude/skills/ueca-react-components/ by default.
//   eject    copies one component's or service's source folder into the app, to change it freely.
//
// SKILLS. The package installs nothing on its own: there is no postinstall hook. The skill arrives when
// this command runs, or from a postinstall the app writes itself, where --auto means "never fail the
// install". That is ueca-react's rule for its own skills (`ueca-react-skills`), for the same reason: a
// library writing agent instructions into a project as a side effect of `npm install` is what
// supply-chain tooling blocks, and --ignore-scripts, pnpm and Bun skip it anyway. The copy is
// GENERATED: the skill's directory is removed before it is written, so a file dropped in a later
// release does not linger. Only that directory is touched.
//
// EJECT. A unit is a folder under src/components or src/services whose main file is named after it
// (button/button.tsx), holding everything private to it: its CSS, its test, its helpers. It imports
// what it shares from "ueca-react-components", so the copy compiles against the installed package
// unchanged. What the copy needs is its own class names: the package's stylesheet is still loaded
// (other package components use the original), and its rules would style the copy too. So a class the
// folder's CSS targets AND the folder's code applies is renamed, ueca-x to <prefix>-x, in every copied
// file; `ueca-button-${variant}` counts as applying every ueca-button-* class. A class the code applies
// but the CSS does not target (ueca-label, styled by the theme) and a class the CSS targets but the
// code does not apply (another component's, styled from here) keep their names, as do those that the
// shared styles or a rendered package component's CSS rely on (see classPlan). And what the folder
// exports is imported from its own files, not the package, so its test tests the copy.

import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const PKG = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const [command, ...argv] = process.argv.slice(2);
const auto = argv.includes("--auto");

const HELP = `
  ueca-react-components <command>

  Commands
    skills                      copy this package's agent skill into ./.claude/skills
    skills --dest <path>        copy it into <path> instead (another agent's directory)
    skills --auto               never exit non-zero, for a postinstall of your own

    eject <name>                copy a component's or service's folder into ./src/components/<folder>
    eject <name> --dest <path>  copy it into <path>/<folder> instead
    eject <name> --prefix <p>   rename its own classes ueca-* to <p>-* (default: app)
    eject <name> --no-tests     leave its tests behind
    eject --list                list what can be ejected

  The skill (ueca-react-components) is an index of every component and service, the conventions
  they share, and how to theme, test, compose and eject them. It builds on ueca-react's own skills,
  which "npx ueca-react-skills" installs. The copy is generated: re-run it after upgrading rather
  than editing it, or keep it in step with a postinstall in your package.json:

    "postinstall": "ueca-react-skills --auto && ueca-react-components skills --auto"

  Eject takes a folder name or anything the folder exports: "button", "SaveButton", "useTable",
  "PasswordField". The copy compiles against the installed package, keeps its test, and gets class
  names of its own so the package's stylesheet leaves it alone. Import it by its path in your code;
  the package's own components keep using the original. Compose or extend first: a copy no longer
  gets the package's fixes.
`;

if (!command || command === "--help" || command === "-h" || argv.includes("--help") || argv.includes("-h")) {
    console.log(HELP);
    process.exit(0);
}

// --auto must never fail an install.
function done(code) {
    process.exit(auto ? 0 : code);
}

function fail(message) {
    console.error(`ueca-react-components: ${message}`);
    done(1);
}

// --dest <path> or --dest=<path>
function flag(name) {
    const eq = argv.find((a) => a.startsWith(`${name}=`));
    if (eq) {
        return eq.slice(name.length + 1);
    }
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
}

// A flag with no value fails rather than falling back to the default: a postinstall written as
// "--auto --dest" would otherwise keep a directory nobody asked for.
function flagValue(name, fallback, example) {
    const given = argv.some((a) => a === name || a.startsWith(`${name}=`));
    const value = flag(name);
    if (given && (!value || value.startsWith("-"))) {
        fail(`${name} needs a value, e.g. ${name} ${example}`);
    }
    return value ?? fallback;
}

// The destination directory, resolved from the project root (npm runs a project's scripts there, so a
// manual run and a postinstall agree). Never inside the package: the next copy would copy a copy.
function destination(fallback, example) {
    const dest = flagValue("--dest", fallback, example);
    const target = isAbsolute(dest) ? dest : resolve(process.cwd(), dest);
    const inside = relative(PKG, target);
    if (!inside || (!inside.startsWith("..") && !isAbsolute(inside))) {
        fail(`refusing to write inside the package itself (${target}).`);
    }
    return { dest, target };
}

function shown(dest, target) {
    return isAbsolute(dest) ? target : relative(process.cwd(), target) || ".";
}

function countFiles(dir) {
    return readdirSync(dir, { withFileTypes: true })
        .reduce((n, e) => n + (e.isDirectory() ? countFiles(join(dir, e.name)) : 1), 0);
}

// ---------------------------------------------------------------------------------------- skills

function skills() {
    const source = join(PKG, "skills");
    const skillNames = existsSync(source)
        ? readdirSync(source, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name)
        : [];
    if (!skillNames.length) {
        fail("this package ships no skills/ directory.");
    }
    const { dest, target } = destination(join(".claude", "skills"), ".cursor/rules");

    try {
        mkdirSync(target, { recursive: true });
        const report = [];
        for (const name of skillNames) {
            const to = join(target, name);
            const existed = existsSync(to);
            // Removed first, so a file dropped in a later release does not survive the upgrade. Only
            // the skill's own directory, never the destination itself.
            if (existed) {
                rmSync(to, { recursive: true, force: true });
            }
            cpSync(join(source, name), to, { recursive: true });
            report.push(`  ${name.padEnd(24)} ${existed ? "updated" : "installed"}  (${countFiles(to)} files)`);
        }

        const version = JSON.parse(readFileSync(join(PKG, "package.json"), "utf8")).version;
        console.log(`\nueca-react-components ${version} skill -> ${shown(dest, target)}`);
        report.forEach((line) => console.log(line));
        console.log(`
  The copy is generated: re-run this after upgrading rather than editing it in place.
  Point your agent instructions at it, beside ueca-react's skills.
`);
    } catch (error) {
        fail(error.message);
    }
}

// ----------------------------------------------------------------------------------------- eject

// Where units live, and the folders there that are shared code rather than a unit.
const EJECT_ROOTS = ["src/components", "src/services"];
const SHARED = {
    base: "the base chain every component extends: build on it (useUIBase, useEditBase, useScreenBase) instead"
};

// A class name in code or CSS: "ueca-button", or "ueca-button-" where a template goes on
// (`ueca-button-${variant}`). Not a custom property (--ueca-x) and not part of a longer name.
const CLASS_TOKEN = /(?<![\w$-])ueca-[a-z0-9]+(?:-[a-z0-9]+)*-?/g;
const CSS_CLASS = /\.(ueca-[a-z0-9]+(?:-[a-z0-9]+)*)/g;

const isTest = (file) => /\.(test|testUtils)\.tsx?$/.test(file);
const isCode = (file) => /\.tsx?$/.test(file);
const key = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

function exportsOf(file) {
    const text = readFileSync(file, "utf8");
    const names = new Set();
    for (const m of text.matchAll(/export\s*(?:type\s*)?\{([^}]*)\}/g)) {
        for (const part of m[1].split(",")) {
            const name = part.trim().replace(/^type\s+/, "").split(/\s+as\s+/).pop().trim();
            if (name) {
                names.add(name);
            }
        }
    }
    for (const m of text.matchAll(/export\s+(?:default\s+)?(?:async\s+)?(?:function|const|let|class|type|interface|enum)\s+(\w+)/g)) {
        names.add(m[1]);
    }
    return names;
}

// Every unit, and every other source file under the roots (with what each exports), so a name that is
// not a unit can be explained.
function survey() {
    const units = [];
    const loose = [];
    function walk(dir) {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const path = join(dir, entry.name);
            if (!entry.isDirectory()) {
                if (isCode(entry.name) && !isTest(entry.name)) {
                    loose.push({ file: path, exports: exportsOf(path) });
                }
                continue;
            }
            const isUnit = !SHARED[entry.name] && [`${entry.name}.tsx`, `${entry.name}.ts`].some((f) => existsSync(join(path, f)));
            if (isUnit) {
                const exports = new Set(readdirSync(path)
                    .filter((f) => isCode(f) && !isTest(f))
                    .flatMap((f) => [...exportsOf(join(path, f))]));
                units.push({ name: entry.name, path, exports });
            } else {
                walk(path);
            }
        }
    }
    EJECT_ROOTS.forEach((root) => walk(join(PKG, root)));
    return { units: units.sort((a, b) => a.name.localeCompare(b.name)), loose };
}

function find(name, { units, loose }) {
    const k = key(name);
    const byFolder = units.find((u) => key(u.name) === k);
    if (byFolder) {
        return byFolder;
    }
    const byExport = units.filter((u) => [...u.exports].some((e) => key(e) === k));
    if (byExport.length === 1) {
        return byExport[0];
    }
    if (byExport.length > 1) {
        fail(`"${name}" is exported by several folders (${byExport.map((u) => u.name).join(", ")}): name the folder.`);
    }
    const where = (path) => relative(PKG, path).split("\\").join("/");
    const folder = loose.map((l) => dirname(l.file)).find((dir) => key(basename(dir)) === k);
    if (folder) {
        fail(SHARED[basename(folder)]
            ? `${where(folder)}/ is ${SHARED[basename(folder)]}.`
            : `${where(folder)}/ holds several components rather than one, so it cannot be ejected: compose or extend them instead, or copy a file by hand.`);
    }
    const home = loose.find((l) => [...l.exports].some((e) => key(e) === k));
    if (home) {
        const shared = SHARED[basename(dirname(home.file))];
        fail(shared
            ? `${name} is in ${where(home.file)}, ${shared}.`
            : `${name} is in ${where(home.file)}, beside other components rather than in a folder of its own, so it cannot be ejected: compose or extend it instead, or copy that file by hand.`);
    }
    fail(`nothing called "${name}" can be ejected. "npx ueca-react-components eject --list" lists what can.`);
}

function targetedBy(cssFile) {
    const text = readFileSync(cssFile, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    return [...text.matchAll(CSS_CLASS)].map((m) => m[1]);
}

// Which classes the copy renames: those the folder's CSS targets and its code applies, except the ones
// a stylesheet that still styles the copy relies on: the package's shared styles (ueca-focus-bleed),
// and the CSS of the package components the copy renders, which may style them in the copy's context
// (tab.css's `.ueca-tabs-vertical .ueca-tab`, for TabsContainer's copy, which renders package Tabs).
function classPlan(unit, files, { units }) {
    const targeted = new Set();
    const applied = new Set();
    const prefixes = new Set();
    const imported = new Set();
    for (const file of files) {
        const text = readFileSync(join(unit.path, file), "utf8");
        if (file.endsWith(".css")) {
            targetedBy(join(unit.path, file)).forEach((c) => targeted.add(c));
        } else if (isCode(file) && !isTest(file)) {
            // A class named in a comment ("host it in a Popover with ueca-popover-menu") is not one
            // the code applies. "://" in a string is not a comment.
            const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(?<!:)\/\/.*$/gm, "");
            for (const [token] of code.matchAll(CLASS_TOKEN)) {
                (token.endsWith("-") ? prefixes : applied).add(token);
            }
            for (const m of code.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*["']ueca-react-components["']/g)) {
                m[1].split(",").map((n) => n.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim()).filter(Boolean).forEach((n) => imported.add(n));
            }
        }
    }

    const keep = new Set();
    const cssIn = (dir) => readdirSync(dir).filter((f) => f.endsWith(".css")).map((f) => join(dir, f));
    const styles = join(PKG, "src", "styles");
    const children = units.filter((u) => u !== unit && [...u.exports].some((e) => imported.has(e)));
    [...(existsSync(styles) ? cssIn(styles) : []), ...children.flatMap((u) => cssIn(u.path))]
        .forEach((file) => targetedBy(file).forEach((c) => keep.add(c)));

    // A template renames all it makes or nothing: `ueca-icon-${position}` cannot rename -top and keep -end.
    const templates = new Set([...prefixes].filter((p) =>
        [...targeted].some((c) => c.startsWith(p)) && ![...keep].some((c) => c.startsWith(p))));
    const blocked = [...prefixes].filter((p) => !templates.has(p));
    const classes = new Set([...targeted].filter((c) => !keep.has(c)
        && !blocked.some((p) => c.startsWith(p))
        && (applied.has(c) || [...templates].some((p) => c.startsWith(p)))));

    // What a template makes is renamed wherever it is written out, a test's "ueca-select-medium"
    // included, though no rule targets it; not a class another stylesheet of the package styles.
    const elsewhere = new Set();
    const walkCss = (dir) => readdirSync(dir, { withFileTypes: true }).forEach((e) => {
        const path = join(dir, e.name);
        if (e.isDirectory()) {
            if (path !== unit.path) {
                walkCss(path);
            }
        } else if (e.name.endsWith(".css")) {
            targetedBy(path).forEach((c) => elsewhere.add(c));
        }
    });
    walkCss(join(PKG, "src"));
    const made = (token) => !elsewhere.has(token) && !keep.has(token) && [...templates].some((p) => token.startsWith(p));
    return { classes, templates, made };
}

// The package's own files import everything by the package's name, a component's test its component
// included (`import { Button } from "ueca-react-components"`). In a copy that name is the installed
// package, so a test would test the original. Whatever the folder itself exports comes from its own
// file instead (`import { Button } from "./button"`); the rest still comes from the package.
const PACKAGE_IMPORT = /import\s*(type\s+)?\{([^}]*)\}\s*from\s*(["'])ueca-react-components\3;?/g;

function ownModules(dir, files) {
    const modules = new Map();
    for (const file of files.filter((f) => isCode(f) && !isTest(f))) {
        exportsOf(join(dir, file)).forEach((name) => modules.set(name, `./${file.replace(/\.tsx?$/, "")}`));
    }
    return modules;
}

function localiseImports(text, modules, self) {
    return text.replace(PACKAGE_IMPORT, (statement, typeOnly, list, quote) => {
        const specifiers = list.split(",").map((s) => s.trim()).filter(Boolean);
        const imported = (s) => s.replace(/^type\s+/, "").split(/\s+as\s+/)[0].trim();
        const local = new Map();
        const kept = [];
        for (const specifier of specifiers) {
            const module = modules.get(imported(specifier));
            if (module && module !== self) {
                local.set(module, [...(local.get(module) ?? []), specifier]);
            } else {
                kept.push(specifier);
            }
        }
        if (!local.size) {
            return statement;
        }
        const type = typeOnly ? "type " : "";
        const lines = kept.length ? [`import ${type}{ ${kept.join(", ")} } from ${quote}ueca-react-components${quote};`] : [];
        for (const [module, names] of local) {
            lines.push(`import ${type}{ ${names.join(", ")} } from ${quote}${module}${quote};`);
        }
        return lines.join("\n");
    });
}

function renameClasses(text, plan, prefix) {
    return text.replace(CLASS_TOKEN, (token) => {
        const own = token.endsWith("-") ? plan.templates.has(token) : plan.classes.has(token) || plan.made(token);
        return own ? `${prefix}-${token.slice("ueca-".length)}` : token;
    });
}

function eject() {
    const catalogue = survey();

    if (argv.includes("--list")) {
        catalogue.units.forEach((u) => console.log(u.name));
        return;
    }

    // The name: the first argument that is neither a flag nor a flag's value.
    const name = argv.find((a, i) => !a.startsWith("-") && !["--dest", "--prefix"].includes(argv[i - 1]));
    if (!name) {
        console.log("\n  npx ueca-react-components eject <name> [--dest <path>] [--prefix <p>] [--no-tests]\n");
        console.log(`  Units: ${catalogue.units.map((u) => u.name).join(", ")}\n`);
        done(1);
        return;
    }

    const prefix = flagValue("--prefix", "app", "acme");
    if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(prefix) || prefix === "ueca") {
        fail(`--prefix must be a lowercase CSS name other than "ueca", such as "app" (got "${prefix}").`);
    }
    const unit = find(name, catalogue);
    const { dest, target: parent } = destination(join("src", "components"), "src/ui");
    const target = join(parent, unit.name);
    if (existsSync(target)) {
        fail(`${shown(dest, target)} already exists. Remove it first, or eject into another --dest.`);
    }

    const noTests = argv.includes("--no-tests");
    const files = readdirSync(unit.path).filter((f) => statSync(join(unit.path, f)).isFile());
    const plan = classPlan(unit, files, catalogue);
    const modules = ownModules(unit.path, files);
    const copied = files.filter((f) => !(noTests && isTest(f)));

    try {
        mkdirSync(target, { recursive: true });
        for (const file of copied) {
            if (isCode(file) || file.endsWith(".css")) {
                let text = renameClasses(readFileSync(join(unit.path, file), "utf8"), plan, prefix);
                if (isCode(file)) {
                    // CRLF in, CRLF out: the joined import lines take the file's own line ending.
                    const eol = text.includes("\r\n") ? "\r\n" : "\n";
                    text = localiseImports(text, modules, `./${file.replace(/\.tsx?$/, "")}`).replace(/\r?\n/g, eol);
                }
                writeFileSync(join(target, file), text);
            } else {
                copyFileSync(join(unit.path, file), join(target, file));
            }
        }
    } catch (error) {
        fail(error.message);
    }

    const from = relative(PKG, unit.path).split("\\").join("/");
    const renamed = [...plan.classes].sort();
    console.log(`\nEjected ${unit.name} (${from}) into ${shown(dest, target)}:`);
    console.log(`  ${copied.join(", ")}`);
    console.log(renamed.length
        ? `  ${renamed.length} class${renamed.length === 1 ? "" : "es"} renamed ueca-* -> ${prefix}-*: ${renamed.join(", ")}`
        : "  no classes of its own to rename");
    console.log(`
  It compiles against the installed package. Import it from there in your own code; the package's
  components that use it internally keep the original. It no longer gets the package's fixes:
  read the CHANGELOG when you upgrade.
`);
}

// ------------------------------------------------------------------------------------------- run

if (command === "skills") {
    skills();
} else if (command === "eject") {
    eject();
} else {
    console.error(`ueca-react-components: unknown command "${command}".`);
    console.log(HELP);
    done(1);
}
