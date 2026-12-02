import { describe, expect, it } from "vitest";

// The package's version, held to its rule (CHANGELOG.md): MAJOR.MINOR is the ueca-react line
// the package is built and tested against, PATCH is the package's own. Read from disk, as
// styles.test.ts reads the CSS: the test tsconfig carries no Node typings, so the API is typed here.
declare const process: {
    getBuiltinModule(id: "node:fs"): {
        readFileSync(path: string, encoding: "utf8"): string;
    };
};

type Manifest = {
    version: string;
    peerDependencies: Record<string, string>;
    devDependencies: Record<string, string>;
};

const ROOT = `${(import.meta as ImportMeta & { dirname: string }).dirname}/..`;
const manifest: Manifest = JSON.parse(process.getBuiltinModule("node:fs").readFileSync(`${ROOT}/package.json`, "utf8"));

// "~3.2.1" -> "3.2": the one line a tilde range admits.
function line(range: string): string {
    const match = /^~(\d+)\.(\d+)\.\d+$/.exec(range);
    return match ? `${match[1]}.${match[2]}` : undefined;
}

describe("package.json", () => {
    it("has a release version, or a beta of one", () => {
        expect(manifest.version).toMatch(/^\d+\.\d+\.\d+(-beta\.\d+)?$/);
    });

    // A tilde range: an app runs the package only on the ueca-react line it was tested against. A
    // caret range (3.2.0 had ^3.2.1) let npm pair it with any later 3.x, unchecked. The cost is that a
    // new ueca-react minor needs a package release of its own before an app can take it.
    it("takes ueca-react as a tilde range", () => {
        expect(line(manifest.peerDependencies["ueca-react"])).toBeDefined();
    });

    it("follows the ueca-react line its peer range starts from", () => {
        const [major, minor] = manifest.version.split(".");

        expect(`${major}.${minor}`).toBe(line(manifest.peerDependencies["ueca-react"]));
    });

    // The tests run on the line the package promises, not on a newer one it has never been checked on.
    it("is tested against the ueca-react line it names", () => {
        expect(line(manifest.devDependencies["ueca-react"])).toBe(line(manifest.peerDependencies["ueca-react"]));
    });

    // The range above says what may be installed; this is what the suite actually runs on.
    it("runs on an installed ueca-react of that line", () => {
        const installed: { version: string } = JSON.parse(process.getBuiltinModule("node:fs")
            .readFileSync(`${ROOT}/node_modules/ueca-react/package.json`, "utf8"));
        const [major, minor] = installed.version.split(".");

        expect(`${major}.${minor}`).toBe(line(manifest.peerDependencies["ueca-react"]));
    });
});
