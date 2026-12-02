import { refractor } from "refractor/core";
import type { Syntax } from "refractor/core";
import bash from "refractor/bash";
import css from "refractor/css";
import json from "refractor/json";
import tsx from "refractor/tsx";
import typescript from "refractor/typescript";

// Syntax highlighting for CodeBlock: Prism's grammars through refractor, which hands back a tree
// instead of an HTML string, so React builds the spans and escapes the text itself. Five grammars
// ship (tsx brings jsx and typescript with it), about 18 KB gzipped; an app adds others with
// registerCodeLanguage.

// The languages CodeBlock knows from the start. Any other name an app has registered works too.
type CodeLanguage = "tsx" | "ts" | "css" | "json" | "bash" | (string & {});

type CodeLanguageEntry = {
    // The grammar's name in refractor.
    grammar: string;
    // The name a reader knows the language by, for the block's header.
    label: string;
};

const LANGUAGES: Record<string, CodeLanguageEntry> = {
    tsx: { grammar: "tsx", label: "TSX" },
    ts: { grammar: "typescript", label: "TypeScript" },
    css: { grammar: "css", label: "CSS" },
    json: { grammar: "json", label: "JSON" },
    bash: { grammar: "bash", label: "Shell" }
};

refractor.register(tsx);
refractor.register(typescript);
refractor.register(css);
refractor.register(json);
refractor.register(bash);

// Teaches CodeBlock another language, from refractor's grammars:
//
//     import python from "refractor/python";
//     registerCodeLanguage("python", python, "Python");
//
// The name is what `language` then takes; the label is what the header shows (the name, upper-cased,
// when none is given). Registering a name again replaces it.
function registerCodeLanguage(name: string, syntax: Syntax, label?: string): void {
    refractor.register(syntax);
    LANGUAGES[name] = { grammar: syntax.displayName, label: label ?? name.toUpperCase() };
}

// What the header calls a language: its label, or the name as given for one never registered.
function codeLanguageLabel(language: CodeLanguage): string {
    return LANGUAGES[language]?.label ?? language;
}

// The code as React nodes. A language CodeBlock does not know is shown as plain text.
function highlightCode(code: string, language: CodeLanguage): React.ReactNode {
    const grammar = LANGUAGES[language]?.grammar;
    if (!grammar || !refractor.registered(grammar)) {
        return code;
    }
    const tree = refractor.highlight(code, grammar) as unknown as HighlightNode;
    return _toReact(tree.children ?? []);
}

export { CodeLanguage, registerCodeLanguage, codeLanguageLabel, highlightCode };


// Private helpers
// The two kinds of node refractor produces: a token's span with its classes, and plain text.
type HighlightNode = {
    type: string;
    value?: string;
    properties?: { className?: string[] };
    children?: HighlightNode[];
};

function _toReact(nodes: HighlightNode[]): React.ReactNode[] {
    return nodes.map((node, index) => node.type === "element"
        ? <span key={index} className={_classes(node.properties?.className)}>{_toReact(node.children ?? [])}</span>
        : node.value ?? "");
}

// Prism's classes ("token keyword", "token attr-name") under the package's prefix ("ueca-code-keyword",
// "ueca-code-attr-name"): every class the package styles is ueca-*, and an app's own Prism
// stylesheet, which targets .token, cannot reach into the block.
function _classes(names: string[] = []): string {
    return names.filter((name) => name !== "token").map((name) => `ueca-code-${name}`).join(" ");
}
