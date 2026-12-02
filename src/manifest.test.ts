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

// "^3.2.1" -> "3.2": the line a caret range starts from.
function line(range: string): string {
    const match = /^\^(\d+)\.(\d+)\.\d+$/.exec(range);
    return match ? `${match[1]}.${match[2]}` : undefined;
}

describe("package.json", () => {
    it("has a release version, or a beta of one", () => {
        expect(manifest.version).toMatch(/^\d+\.\d+\.\d+(-beta\.\d+)?$/);
    });

    // A caret range, so an app need not wait for a package release to take a new ueca-react minor.
    it("takes ueca-react as a caret range", () => {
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
});
