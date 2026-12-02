// "ueca-react-components/code": CodeBlock, a highlighted code listing. Apart from the main entry so
// that an app which shows no code never depends on refractor, the highlighter, an optional peer. Its
// CSS ships in styles.css, and the code colours are theme tokens.
export * from "./codeBlock";
export type { CodeLanguage } from "./highlight";
export { registerCodeLanguage, codeLanguageLabel } from "./highlight";
