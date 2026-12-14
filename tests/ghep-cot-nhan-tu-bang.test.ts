// E5 of ghep-cot-noi-ro-ly-do-chan (AC-7): the import screen takes the words «Trường riêng» and «Chủ nhà của căn» from
// ontology/labels.yaml. (1) No string or JSX text of the screen's code writes them by hand. (2) When the labels change,
// every sentence of the column step and of the wizard that carried them changes with them.
import fs from "node:fs";
import path from "node:path";

import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

const ROOTS = ["src/modules/imports/ui", "src/app/(app)/nhap-tep"];
const HAND = /trường riêng|chủ nhà/;
const lower = (s: string) => s.normalize("NFC").toLocaleLowerCase("vi");

function filesUnder(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? filesUnder(p) : /\.tsx?$/.test(e.name) ? [p] : [];
  });
}

/** Every piece of text the file writes: string literals, template parts and JSX text. Comments are not nodes. */
function textsOf(file: string): { line: number; text: string }[] {
  const src = ts.createSourceFile(
    file,
    fs.readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const out: { line: number; text: string }[] = [];
  const visit = (n: ts.Node) => {
    if (
      ts.isStringLiteral(n) ||
      ts.isNoSubstitutionTemplateLiteral(n) ||
      ts.isTemplateHead(n) ||
      ts.isTemplateMiddle(n) ||
      ts.isTemplateTail(n) ||
      ts.isJsxText(n)
    )
      out.push({ line: src.getLineAndCharacterOfPosition(n.getStart()).line + 1, text: n.text });
    ts.forEachChild(n, visit);
  };
  visit(src);
  return out;
}

/** Every sentence of a copy object, keyed by its path; a function is called with the arguments it takes. */
function sentences(obj: unknown, at = ""): Map<string, string> {
  const out = new Map<string, string>();
  const put = (k: string, v: unknown) => {
    if (typeof v === "string") out.set(k, v);
    else if (typeof v === "function") {
      for (const args of [[2, 1], [["Giá chào", "Lưu ý"]], ["Giá chào"]]) {
        try {
          const r = (v as (...a: unknown[]) => unknown)(...args);
          if (typeof r === "string") {
            out.set(k, r);
            return;
          }
        } catch {
          // the next set of arguments
        }
      }
    } else if (v && typeof v === "object") for (const [kk, vv] of sentences(v, k)) out.set(kk, vv);
  };
  if (Array.isArray(obj)) obj.forEach((v, i) => put(`${at}[${i}]`, v));
  else if (obj && typeof obj === "object")
    for (const [k, v] of Object.entries(obj)) put(at ? `${at}.${k}` : k, v);
  return out;
}

describe("ghep-cot-noi-ro-ly-do-chan — the screen's concept words come from the label table", () => {
  afterEach(() => {
    vi.doUnmock("@/modules/company-config");
    vi.resetModules();
  });

  it("(1) no text of the screen writes «trường riêng» or «chủ nhà» by hand", () => {
    const files = ROOTS.flatMap(filesUnder);
    expect(files.length).toBeGreaterThan(0);
    expect(files.some((f) => f.endsWith(path.join("imports", "ui", "copy.ts")))).toBe(true);
    const hand = files.flatMap((f) =>
      textsOf(f)
        .filter((t) => HAND.test(lower(t.text)))
        .map((t) => `${f}:${t.line} «${t.text.trim()}»`),
    );
    expect(hand, "hand-written concept word").toEqual([]);
  });

  it("(2) a new label reaches every sentence that carried the old one", async () => {
    vi.resetModules();
    const real = await import("@/modules/imports/ui/copy");
    const before = new Map([
      ...sentences(real.MAPPING_COPY, "MAPPING_COPY"),
      ...sentences(real.IMPORT_COPY, "IMPORT_COPY"),
    ]);
    const carried = [...before].filter(([, s]) => HAND.test(lower(s)));
    expect(carried.length, "no sentence carries the two concepts").toBeGreaterThan(0);

    vi.resetModules();
    vi.doMock("@/modules/company-config", async (orig) => {
      const mod = await orig<typeof import("@/modules/company-config")>();
      const swap: Record<string, string> = { CustomField: "Ô Lạ Một", OwnersOfListing: "Ô Lạ Hai" };
      return { ...mod, label: (c: Parameters<typeof mod.label>[0]) => swap[c] ?? mod.label(c) };
    });
    const swapped = await import("@/modules/imports/ui/copy");
    const after = new Map([
      ...sentences(swapped.MAPPING_COPY, "MAPPING_COPY"),
      ...sentences(swapped.IMPORT_COPY, "IMPORT_COPY"),
    ]);
    const stale = carried
      .map(([k]) => [k, after.get(k) ?? ""] as const)
      .filter(([, s]) => HAND.test(lower(s)) || !/ô lạ (một|hai)/.test(lower(s)));
    expect(stale, "hand-written concept word").toEqual([]);
  });
});
