import { jsx } from "react/jsx-runtime";
import { refractor } from "refractor/core";
import bash from "refractor/bash";
import css from "refractor/css";
import json from "refractor/json";
import tsx from "refractor/tsx";
import typescript from "refractor/typescript";
const LANGUAGES = {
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
function registerCodeLanguage(name, syntax, label) {
  refractor.register(syntax);
  LANGUAGES[name] = { grammar: syntax.displayName, label: label ?? name.toUpperCase() };
}
function codeLanguageLabel(language) {
  return LANGUAGES[language]?.label ?? language;
}
function highlightCode(code, language) {
  const grammar = LANGUAGES[language]?.grammar;
  if (!grammar || !refractor.registered(grammar)) {
    return code;
  }
  const tree = refractor.highlight(code, grammar);
  return _toReact(tree.children ?? []);
}
function _toReact(nodes) {
  return nodes.map((node, index) => node.type === "element" ? /* @__PURE__ */ jsx("span", { className: _classes(node.properties?.className), children: _toReact(node.children ?? []) }, index) : node.value ?? "");
}
function _classes(names = []) {
  return names.filter((name) => name !== "token").map((name) => `ueca-code-${name}`).join(" ");
}
export {
  codeLanguageLabel,
  highlightCode,
  registerCodeLanguage
};
//# sourceMappingURL=highlight.js.map
