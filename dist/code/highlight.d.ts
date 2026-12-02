import { Syntax } from 'refractor/core';
type CodeLanguage = "tsx" | "ts" | "css" | "json" | "bash" | (string & {});
declare function registerCodeLanguage(name: string, syntax: Syntax, label?: string): void;
declare function codeLanguageLabel(language: CodeLanguage): string;
declare function highlightCode(code: string, language: CodeLanguage): React.ReactNode;
export { CodeLanguage, registerCodeLanguage, codeLanguageLabel, highlightCode };
