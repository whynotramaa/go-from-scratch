import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { visit } from "unist-util-visit";
import { slugify } from "./content";
import { CodeBlock } from "@/components/CodeBlock";
import { Margin, Takeaway, Term, Callout, Outcomes } from "@/components/Prose";
import { Mark, SettleHeading } from "@/components/Motion";
import { SliceDiagram, InterfaceDiagram, StackHeapDiagram } from "@/components/diagrams/memory";
import { SchedulerDiagram, ChannelDiagram, GCDiagram, MapDiagram } from "@/components/diagrams/runtime";
import { Flow, UTF8Explorer, Trace } from "@/components/diagrams/flow";
import * as drawings from "@/components/drawings";
import { PMargin, PTakeaway, PTerm, PCallout, PMark, POutcomes, PCode } from "@/components/print/PrintProse";
import { forPrint } from "./format";
import { DeferSketch, CooksSketch, BatonSketch, MasksSketch, AddressSketch } from "@/components/diagrams/sketches";

/* eslint-disable @typescript-eslint/no-explicit-any */

/**
 * Turns fenced code into <CodeBlock>, carrying the fence meta along, and folds
 * an ```output fence into the code block right before it.
 */
function remarkCode() {
  return (tree: any) => {
    visit(tree, (node: any, index: number | undefined, parent: any) => {
      if (!parent || index === undefined || node.type !== "code") return;
      const meta: string = node.meta ?? "";
      if (node.lang === "output") return;
      const title = /title="([^"]+)"/.exec(meta)?.[1];
      const attrs: any[] = [
        { type: "mdxJsxAttribute", name: "code", value: node.value },
        { type: "mdxJsxAttribute", name: "lang", value: node.lang ?? "text" },
        { type: "mdxJsxAttribute", name: "meta", value: meta.replace(/title="[^"]+"/, "").replace(/\brun\b/, "").trim() },
      ];
      if (title) attrs.push({ type: "mdxJsxAttribute", name: "title", value: title });
      const next = parent.children[index + 1];
      if (next && next.type === "code" && next.lang === "output") {
        attrs.push({ type: "mdxJsxAttribute", name: "output", value: next.value });
        parent.children.splice(index + 1, 1);
      }
      parent.children[index] = { type: "mdxJsxFlowElement", name: "CodeBlock", attributes: attrs, children: [] };
    });
  };
}

function textOf(children: React.ReactNode): string {
  if (typeof children === "string") return children;
  if (Array.isArray(children)) return children.map(textOf).join("");
  if (children && typeof children === "object" && "props" in (children as any)) return textOf((children as any).props.children);
  return "";
}

const components = {
  ...drawings,
  CodeBlock,
  h2: ({ children }: { children: React.ReactNode }) => (
    <SettleHeading as="h2" id={slugify(textOf(children))}>
      {children}
    </SettleHeading>
  ),
  h3: ({ children }: { children: React.ReactNode }) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  table: (props: React.ComponentProps<"table">) => (
    <div className="table-scroll" tabIndex={0} role="region" aria-label="Table">
      <table {...props} />
    </div>
  ),
  Margin,
  Takeaway,
  Term,
  Callout,
  Mark,
  Outcomes,
  SliceDiagram,
  InterfaceDiagram,
  StackHeapDiagram,
  SchedulerDiagram,
  ChannelDiagram,
  GCDiagram,
  MapDiagram,
  Flow,
  UTF8Explorer,
  Trace,
  DeferSketch,
  CooksSketch,
  BatonSketch,
  MasksSketch,
  AddressSketch,
};

export async function renderChapter(source: string) {
  const { content } = await compileMDX({
    source,
    components: components as any,
    options: {
      // Chapter MDX is our own content, and figures take array props.
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkGfm, remarkCode] },
    },
  });
  return content;
}

const printComponents = (chapter: number, sections: string[]) => ({
  ...components,
  CodeBlock: PCode,
  h2: ({ children }: { children: React.ReactNode }) => {
    const id = slugify(textOf(children));
    return (
      <h2 id={`${chapter}-${id}`}>
        <span className="pmark" aria-hidden>{`@@s${String(chapter).padStart(2, "0")}x${String(sections.indexOf(id) + 1).padStart(2, "0")}@@`}</span>
        {children}
      </h2>
    );
  },
  table: (props: React.ComponentProps<"table">) => <table {...props} />,
  Margin: PMargin,
  Takeaway: PTakeaway,
  Term: PTerm,
  Callout: PCallout,
  Mark: PMark,
  Outcomes: POutcomes,
});

/** The same chapter, set for paper. */
export async function renderChapterPrint(source: string, chapter: number, sections: string[]) {
  const { content } = await compileMDX({
    source: forPrint(source),
    components: printComponents(chapter, sections) as any,
    options: {
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkGfm, remarkCode] },
    },
  });
  return content;
}
