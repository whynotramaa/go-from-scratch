import { createHighlighter, type Highlighter, type ThemeRegistration } from "shiki";

/**
 * The book's syntax theme. Colours are CSS variables (see globals.css), so the
 * same highlighted HTML works in dark and light mode, and matches the editor.
 */
export const groundTheme: ThemeRegistration = {
  name: "ground-dark",
  type: "dark",
  colors: {
    "editor.background": "var(--code)",
    "editor.foreground": "var(--syn-fg)",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "var(--syn-comment)", fontStyle: "italic" } },
    { scope: ["keyword", "storage", "keyword.control", "keyword.operator.new", "storage.type"], settings: { foreground: "var(--syn-keyword)" } },
    { scope: ["keyword.operator", "punctuation.separator", "punctuation.terminator"], settings: { foreground: "var(--syn-op)" } },
    { scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"], settings: { foreground: "var(--syn-string)" } },
    { scope: ["constant.character.escape", "constant.other.placeholder"], settings: { foreground: "var(--syn-escape)" } },
    { scope: ["constant.numeric", "constant.language", "constant.other"], settings: { foreground: "var(--syn-number)" } },
    { scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function"], settings: { foreground: "var(--syn-func)" } },
    { scope: ["entity.name.type", "support.type", "storage.type.numeric.go", "storage.type.string.go", "storage.type.boolean.go", "storage.type.byte.go", "storage.type.error.go", "storage.type.rune.go", "storage.type.uintptr.go", "entity.name.type.package"], settings: { foreground: "var(--syn-type)" } },
    { scope: ["entity.name.package", "entity.name.import.go"], settings: { foreground: "var(--syn-pkg)" } },
    { scope: ["variable", "variable.other", "variable.parameter"], settings: { foreground: "var(--syn-fg)" } },
    { scope: ["variable.other.property", "variable.other.field", "entity.other.attribute-name"], settings: { foreground: "var(--syn-prop)" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: "var(--syn-punct)" } },
    { scope: ["markup.inserted"], settings: { foreground: "var(--syn-func)" } },
    { scope: ["markup.deleted"], settings: { foreground: "var(--fail)" } },
  ],
};

let hl: Promise<Highlighter> | null = null;

export function highlighter() {
  hl ??= createHighlighter({
    themes: [groundTheme],
    langs: ["go", "bash", "shell", "json", "text", "diff", "yaml", "javascript", "python", "typescript", "sql", "makefile"],
  });
  return hl;
}
