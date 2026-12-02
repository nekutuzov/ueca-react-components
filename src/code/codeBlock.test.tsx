import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import python from "refractor/python";
import { mount, settle } from "ueca-react-components/testing";
import { CodeBlock, registerCodeLanguage } from "ueca-react-components/code";

const TSX = 'const label = "Save";\n<Button id="save" contentView={label} disabled />';

function listing(): HTMLElement {
    return document.querySelector(".ueca-code-block-body code");
}

function title(): HTMLElement {
    return document.querySelector(".ueca-code-block-title");
}

function stubClipboard() {
    const writeText = vi.fn(async (_text: string) => { });
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    return writeText;
}

describe("CodeBlock", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("shows the code exactly as given, highlighted token by token, under the language's name", async () => {
        await mount(CodeBlock, { id: "listing", code: TSX });

        expect(document.getElementById("listing")).toHaveClass("ueca-code-block");
        expect(title()).toHaveTextContent(/^TSX$/);
        expect(listing().textContent).toBe(TSX);
        expect(listing().querySelector(".ueca-code-keyword")).toHaveTextContent("const");
        expect(listing().querySelector(".ueca-code-string")).toHaveTextContent('"Save"');
        expect(listing().querySelector(".ueca-code-tag")).toHaveTextContent(/^<Button/);
        expect(listing().querySelector(".ueca-code-attr-name")).toHaveTextContent("id");
    });

    // Prism's own classes stay out: an app's Prism stylesheet targets .token, and would recolour the block.
    it("names every token under the package's prefix, never Prism's .token", async () => {
        await mount(CodeBlock, { id: "listing", code: TSX });

        const classes = [...listing().querySelectorAll("span")].flatMap((span) => [...span.classList]);
        expect(classes.length).toBeGreaterThan(0);
        expect(classes.filter((name) => !name.startsWith("ueca-code-"))).toEqual([]);
    });

    it.each([
        ["ts", "TypeScript", "type Id = string;", ".ueca-code-keyword", "type"],
        ["css", "CSS", ".card { color: red; }", ".ueca-code-selector", ".card"],
        ["json", "JSON", '{ "name": "ueca", "count": 2 }', ".ueca-code-property", '"name"'],
        ["bash", "Shell", "npm install ueca-react", ".ueca-code-function", "npm"]
    ])("highlights %s", async (language, label, code, token, text) => {
        await mount(CodeBlock, { id: "listing", code, language });

        expect(title()).toHaveTextContent(label);
        expect(listing().textContent).toBe(code);
        expect(listing().querySelector(token)).toHaveTextContent(text);
    });

    it("shows a language it does not know as plain text, under the name given", async () => {
        await mount(CodeBlock, { id: "listing", code: "IDENTIFICATION DIVISION.", language: "cobol" });

        expect(title()).toHaveTextContent("cobol");
        expect(listing().textContent).toBe("IDENTIFICATION DIVISION.");
        expect(listing().querySelector("span")).toBeNull();
    });

    it("learns another language from refractor's grammars", async () => {
        registerCodeLanguage("python", python, "Python");
        await mount(CodeBlock, { id: "listing", code: "def greet(name):\n    return name", language: "python" });

        expect(title()).toHaveTextContent("Python");
        expect(listing().querySelector(".ueca-code-keyword")).toHaveTextContent("def");
    });

    // Built as React nodes, never as an HTML string, so markup in the code stays text.
    it("shows markup in the code as text", async () => {
        const code = '<script>alert("x")</script><img src=x onerror=alert(1)>';
        await mount(CodeBlock, { id: "listing", code, language: "css" });

        expect(listing().textContent).toBe(code);
        expect(listing().querySelector("script, img")).toBeNull();
    });

    it("follows a change of code or language", async () => {
        const { model } = await mount(CodeBlock, { id: "listing", code: "let a = 1;", language: "ts" });

        model.code = '{ "a": 1 }';
        model.language = "json";
        await settle();

        expect(title()).toHaveTextContent("JSON");
        expect(listing().textContent).toBe('{ "a": 1 }');
        expect(listing().querySelector(".ueca-code-property")).toHaveTextContent('"a"');
    });

    it("takes a title of its own, or no header at all", async () => {
        const { model } = await mount(CodeBlock, { id: "listing", code: TSX, title: "app.tsx" });
        expect(title()).toHaveTextContent("app.tsx");

        model.header = false;
        await settle();

        expect(document.querySelector(".ueca-code-block-header")).toBeNull();
        expect(screen.queryByRole("button")).toBeNull();
        expect(listing().textContent).toBe(TSX);
    });

    it("can leave the copy button out", async () => {
        await mount(CodeBlock, { id: "listing", code: TSX, copyable: false });

        expect(title()).toHaveTextContent("TSX");
        expect(screen.queryByRole("button")).toBeNull();
    });

    it("copies the code as given, then says so for a moment", async () => {
        const writeText = stubClipboard();
        const { model } = await mount(CodeBlock, { id: "listing", code: TSX });

        fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
        await settle();

        expect(writeText).toHaveBeenCalledExactlyOnceWith(TSX);
        expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();

        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        await model.copy();
        expect(model._copied).toBe(true);
        vi.advanceTimersByTime(2000);
        expect(model._copied).toBe(false);
    });

    it("copies the code as it is when the button is pressed, not as it was at start", async () => {
        const writeText = stubClipboard();
        const { model } = await mount(CodeBlock, { id: "listing", code: "old" });

        model.code = "new";
        await settle();
        fireEvent.click(screen.getByRole("button", { name: "Copy code" }));
        await settle();

        expect(writeText).toHaveBeenCalledWith("new");
    });

    it("speaks the app's own words", async () => {
        stubClipboard();
        await mount(CodeBlock, { id: "listing", code: TSX, labels: { copy: "Copier", copied: "Copié" } });

        fireEvent.click(screen.getByRole("button", { name: "Copier" }));
        await settle();

        expect(screen.getByRole("button", { name: "Copié" })).toBeInTheDocument();
    });

    // A listing wider than the block scrolls inside it, and the keyboard can reach that scroll.
    it("lets the keyboard reach the listing", async () => {
        await mount(CodeBlock, { id: "listing", code: TSX });

        expect(document.querySelector(".ueca-code-block-body")).toHaveAttribute("tabindex", "0");
    });
});
