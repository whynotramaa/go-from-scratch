// Prints /book from a running server to a PDF.
//   node scripts/build-book.mjs [baseUrl] [out.pdf]
// The first pass finds which page each chapter and section landed on (from
// hidden markers in the text), fills in the contents, and prints again.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const { chromium } = createRequire(import.meta.url)("playwright");
const base = process.argv[2] ?? "http://localhost:3100";
const out = path.resolve(process.argv[3] ?? "public/go-ground-up.pdf");
const tmp = mkdtempSync(path.join(tmpdir(), "book-"));

function folios(file) {
  const text = execFileSync("pdftotext", [file, "-"], { maxBuffer: 1 << 28 }).toString();
  const pages = text.split("\f");
  const found = {};
  pages.forEach((p, i) => {
    for (const m of p.matchAll(/@@([\w-]+)@@/g)) found[m[1]] ??= i + 1;
  });
  return { found, count: pages.length - 1 };
}

const browser = await chromium.launch();
const page = await browser.newPage();
page.setDefaultTimeout(300_000);
await page.goto(`${base}/book`, { waitUntil: "networkidle" });
await page.waitForFunction(() => document.documentElement.dataset.bookReady === "1", null, { timeout: 300_000 });
await page.emulateMedia({ media: "print" });
await page.evaluate(async () => {
  await document.fonts.ready;
  await new Promise((r) => setTimeout(r, 800));
  await Promise.all([...document.images].map((img) => (img.complete ? null : new Promise((r) => (img.onload = img.onerror = r)))));
});

const print = (file) =>
  page.pdf({ path: file, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });

let previous = "";
let result;
const passes = process.env.FAST ? 1 : 3;
for (let pass = 1; pass <= passes; pass++) {
  const file = path.join(tmp, `pass${pass}.pdf`);
  await print(file);
  result = folios(file);
  const key = JSON.stringify(result.found);
  const missing = await page.evaluate((found) => {
    const gone = [];
    document.querySelectorAll("[data-folio]").forEach((el) => {
      const n = found[el.dataset.folio];
      if (n === undefined) gone.push(el.dataset.folio);
      el.textContent = n === undefined ? "?" : String(n);
    });
    return gone;
  }, result.found);
  console.log(`pass ${pass}: ${result.count} pages, ${Object.keys(result.found).length} markers${missing.length ? `, missing ${missing.join(", ")}` : ""}`);
  if (key === previous) break;
  previous = key;
}

await print(out);
await browser.close();
rmSync(tmp, { recursive: true, force: true });
console.log(`${out} (${(statSync(out).size / 1e6).toFixed(1)} MB)`);
