import {
  transformerNotationDiff,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerMetaHighlight,
} from "@shikijs/transformers";
import { highlighter } from "@/lib/shiki";
import { CodeFrame } from "./CodeFrame";

const ANN = /\s*\/\/ \[!ann\]\s*(.*)$/;
const NOTATION = /\s*\/\/ \[!code [^\]]+\]/g;

/** Remove every authoring notation so copy/paste and verification see clean Go. */
export function cleanCode(code: string) {
  return code
    .split("\n")
    .map((l) => l.replace(ANN, "").replace(NOTATION, ""))
    .join("\n");
}

const LANG_LABEL: Record<string, string> = {
  go: "Go",
  bash: "Shell",
  sh: "Shell",
  shell: "Shell",
  text: "Text",
  json: "JSON",
  yaml: "YAML",
  js: "JavaScript",
  javascript: "JavaScript",
  py: "Python",
  python: "Python",
  ts: "TypeScript",
  diff: "Diff",
  sql: "SQL",
};

type CodeProps = {
  code: string;
  lang?: string;
  title?: string;
  meta?: string;
  output?: string;
  numbers?: boolean;
};

export async function CodeBlock(props: CodeProps) {
  const h = await highlightCode(props);
  return (
    <CodeFrame
      html={h.html}
      copyText={h.copyText}
      title={props.title}
      langLabel={h.langLabel}
      numbers={h.numbers}
      notes={h.notes}
      output={h.output}
    />
  );
}

/** Highlighted HTML plus the pieces a frame needs, shared by the site and the printed book. */
export async function highlightCode({ code, lang = "text", meta = "", output, numbers }: CodeProps) {
  const src = code.replace(/\n$/, "");
  const notes: { line: number; text: string }[] = [];
  const lines = src.split("\n").map((l, i) => {
    const m = ANN.exec(l);
    if (!m) return l;
    notes.push({ line: i + 1, text: m[1] });
    return l.replace(ANN, "");
  });
  const withoutAnn = lines.join("\n");
  const language = lang === "sh" ? "bash" : lang === "js" ? "javascript" : lang === "py" ? "python" : lang;
  const showNumbers = numbers ?? (language === "go" && lines.length > 4);

  const h = await highlighter();
  const html = h.codeToHtml(withoutAnn, {
    lang: h.getLoadedLanguages().includes(language) ? language : "text",
    theme: "ground-dark",
    meta: { __raw: meta },
    transformers: [
      transformerNotationDiff({ matchAlgorithm: "v3" }),
      transformerNotationHighlight({ matchAlgorithm: "v3" }),
      transformerNotationFocus({ matchAlgorithm: "v3" }),
      transformerMetaHighlight(),
      {
        name: "annotations",
        line(node, line) {
          const idx = notes.findIndex((n) => n.line === line);
          if (idx === -1) return;
          node.properties["data-ann"] = String(idx + 1);
          node.children.push({
            type: "element",
            tagName: "span",
            properties: { className: ["ann-marker"], "aria-hidden": "true" },
            children: [{ type: "text", value: String(idx + 1) }],
          });
        },
      },
    ],
  });

  return {
    html,
    copyText: cleanCode(withoutAnn),
    langLabel: LANG_LABEL[lang] ?? lang.toUpperCase(),
    numbers: showNumbers,
    notes: notes.map((n) => n.text),
    output: output?.replace(/\n$/, ""),
  };
}
