"use client";

import { useEffect, useRef } from "react";
import { EditorState } from "@codemirror/state";
import {
  EditorView,
  keymap,
  lineNumbers,
  highlightActiveLine,
  highlightActiveLineGutter,
  drawSelection,
} from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { HighlightStyle, syntaxHighlighting, bracketMatching, indentUnit } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { go } from "@codemirror/lang-go";
import { tags as t } from "@lezer/highlight";

// Same palette as the static Shiki theme, so code looks identical when it becomes editable.
const highlight = HighlightStyle.define([
  { tag: [t.comment, t.lineComment, t.blockComment], color: "#6F7378", fontStyle: "italic" },
  { tag: [t.keyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword, t.operatorKeyword], color: "#E3A8FF" },
  { tag: [t.string, t.special(t.string)], color: "#B7D88C" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "#F2B482" },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: "#7FD3EA" },
  { tag: [t.typeName, t.standard(t.typeName)], color: "#8CC7FF" },
  { tag: [t.propertyName], color: "#C3CEDA" },
  { tag: [t.operator, t.punctuation, t.bracket, t.separator], color: "#9AA0A6" },
  { tag: [t.variableName, t.definition(t.variableName)], color: "#D6D6D6" },
]);

const theme = EditorView.theme(
  {
    "&": { backgroundColor: "#121212", color: "#D6D6D6", fontSize: "14.5px", height: "100%" },
    ".cm-scroller": { fontFamily: "var(--font-mono)", lineHeight: "1.6", padding: "20px 0" },
    ".cm-gutters, .cm-gutterElement": { fontFamily: "var(--font-mono)", lineHeight: "1.6" },
    ".cm-content": { caretColor: "#00ADD8", padding: "0 24px 0 8px" },
    ".cm-gutters": { backgroundColor: "#121212", color: "#4a4a4a", border: "none", paddingLeft: "12px" },
    ".cm-activeLine": { backgroundColor: "transparent" },
    "&.cm-focused .cm-activeLine": { backgroundColor: "rgba(255,255,255,0.035)" },
    ".cm-activeLineGutter": { backgroundColor: "transparent", color: "#8a8a8a" },
    "&.cm-focused": { outline: "none" },
    ".cm-cursor": { borderLeftColor: "#00ADD8", borderLeftWidth: "2px" },
    "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": {
      backgroundColor: "rgba(0, 173, 216, 0.22) !important",
    },
    ".cm-matchingBracket": { backgroundColor: "rgba(255,255,255,0.08)", outline: "none" },
  },
  { dark: true },
);

export function Editor({
  value,
  onChange,
  onRun,
  onFormat,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun: () => void;
  onFormat: () => void;
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const handlers = useRef({ onChange, onRun, onFormat });
  handlers.current = { onChange, onRun, onFormat };

  useEffect(() => {
    if (!host.current) return;
    const v = new EditorView({
      parent: host.current,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(),
          highlightActiveLine(),
          highlightActiveLineGutter(),
          drawSelection(),
          history(),
          bracketMatching(),
          closeBrackets(),
          indentUnit.of("\t"),
          EditorState.tabSize.of(4),
          go(),
          syntaxHighlighting(highlight),
          theme,
          keymap.of([
            { key: "Mod-Enter", run: () => (handlers.current.onRun(), true) },
            { key: "Mod-s", run: () => (handlers.current.onFormat(), true), preventDefault: true },
            ...closeBracketsKeymap,
            ...defaultKeymap,
            ...historyKeymap,
            indentWithTab,
          ]),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) handlers.current.onChange(u.state.doc.toString());
          }),
          EditorView.contentAttributes.of({ "aria-label": label }),
        ],
      }),
    });
    view.current = v;
    // Line heights were measured with the fallback font; measure again once the real one is in.
    document.fonts?.ready.then(() => v.requestMeasure());
    return () => v.destroy();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // External value changes (reset, gofmt) replace the document.
  useEffect(() => {
    const v = view.current;
    if (v && v.state.doc.toString() !== value) {
      v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
    }
  }, [value]);

  return <div ref={host} className="min-h-[280px] overflow-hidden" />;
}
