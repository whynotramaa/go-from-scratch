import { createHighlighter, type Highlighter, type ThemeRegistration } from "shiki";

/** A dark theme tuned to the book palette: quiet greys, one cool and one warm note. */
export const groundTheme: ThemeRegistration = {
  name: "ground-dark",
  type: "dark",
  colors: {
    "editor.background": "#121212",
    "editor.foreground": "#D6D6D6",
  },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#6F7378", fontStyle: "italic" } },
    { scope: ["keyword", "storage", "keyword.control", "keyword.operator.new", "storage.type"], settings: { foreground: "#E3A8FF" } },
    { scope: ["keyword.operator", "punctuation.separator", "punctuation.terminator"], settings: { foreground: "#9AA0A6" } },
    { scope: ["string", "string.quoted", "string.template", "punctuation.definition.string"], settings: { foreground: "#B7D88C" } },
    { scope: ["constant.character.escape", "constant.other.placeholder"], settings: { foreground: "#E6C07B" } },
    { scope: ["constant.numeric", "constant.language", "constant.other"], settings: { foreground: "#F2B482" } },
    { scope: ["entity.name.function", "support.function", "meta.function-call entity.name.function"], settings: { foreground: "#7FD3EA" } },
    { scope: ["entity.name.type", "support.type", "storage.type.numeric.go", "storage.type.string.go", "storage.type.boolean.go", "storage.type.byte.go", "storage.type.error.go", "storage.type.rune.go", "storage.type.uintptr.go", "entity.name.type.package"], settings: { foreground: "#8CC7FF" } },
    { scope: ["entity.name.package", "entity.name.import.go"], settings: { foreground: "#C9C9C9" } },
    { scope: ["variable", "variable.other", "variable.parameter"], settings: { foreground: "#D6D6D6" } },
    { scope: ["variable.other.property", "variable.other.field", "entity.other.attribute-name"], settings: { foreground: "#C3CEDA" } },
    { scope: ["punctuation", "meta.brace"], settings: { foreground: "#8C8C8C" } },
    { scope: ["markup.inserted"], settings: { foreground: "#7FD3EA" } },
    { scope: ["markup.deleted"], settings: { foreground: "#D9776F" } },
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
