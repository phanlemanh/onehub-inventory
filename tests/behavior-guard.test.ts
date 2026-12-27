// decision:state-matrix
// decision:record-panel
// A screen only declares what it needs; the behaviour (record panel, dialogs, loading, empty states, toasts) is
// built once in src/components/candidate and src/components/templates. This guard turns red when a screen file
// builds one of them again from the primitives.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, posix, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

import ts from "typescript";
import { describe, expect, it } from "vitest";
import { FRAME, RIGHT_ALLOWED, USE_FRAME, panelsOnTheRight } from "./support/right-edge";
import { scriptKindOf, sourceFiles } from "./support/source-files";
import { tempDir } from "./support/temp-dir";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

type Forbidden =
  { kind: "file"; target: string; use: string } | { kind: "package"; target: string; use: string };

/**
 * Every source a screen may not import, and the shared piece it must use instead. 14 entries.
 * A file is named by its path in the repository without extension, so every way of writing the import path
 * (alias, relative, with an extension, through an index) resolves to the same target before it is compared.
 */
const FORBIDDEN: readonly Forbidden[] = [
  {
    kind: "file",
    target: "src/components/ui/sheet",
    use: USE_FRAME,
  },
  { kind: "file", target: "src/components/ui/dialog", use: "use useChange for confirmation" },
  { kind: "file", target: "src/components/ui/alert-dialog", use: "use useChange for confirmation" },
  {
    kind: "file",
    target: "src/components/ui/drawer",
    use: USE_FRAME,
  },
  {
    kind: "file",
    target: "src/components/ui/skeleton",
    use: "use DataRegion status loading or PageSkeleton",
  },
  { kind: "file", target: "src/components/ui/empty", use: "use DataRegion states or PageState" },
  { kind: "file", target: "src/components/ui/spinner", use: "use DataRegion status loading" },
  {
    kind: "file",
    target: "src/components/candidate/record-panel",
    use: USE_FRAME,
  },
  { kind: "file", target: "src/components/candidate/region-state", use: "use DataRegion status" },
  { kind: "package", target: "sonner", use: "use useChange or notifyResult" },
  { kind: "package", target: "vaul", use: USE_FRAME },
  { kind: "package", target: "@base-ui/react/dialog", use: "use RecordPanel or useChange" },
  {
    kind: "package",
    target: "@base-ui/react/drawer",
    use: USE_FRAME,
  },
  { kind: "package", target: "@base-ui/react/alert-dialog", use: "use useChange for confirmation" },
];

/** The one file that mounts the toast host. */
const ALLOWED: Readonly<Record<string, readonly string[]>> = {
  "src/app/layout.tsx": ["src/components/ui/sonner"],
};

/** Base UI's barrel: importing Dialog, Drawer or AlertDialog from it is the same as importing their own entry. */
const BARREL = "@base-ui/react";
const BARREL_PARTS: Readonly<Record<string, string>> = {
  Dialog: "@base-ui/react/dialog",
  Drawer: "@base-ui/react/drawer",
  AlertDialog: "@base-ui/react/alert-dialog",
};

/** Screen files: everything under src/app, and the ui folder of every module. */
function screenFiles(root: string): string[] {
  const modules = join(root, "src/modules");
  const moduleUi = (() => {
    try {
      return readdirSync(modules).flatMap((name) => sourceFiles(join(modules, name, "ui")));
    } catch {
      return [];
    }
  })();
  return [...sourceFiles(join(root, "src/app")), ...moduleUi];
}

/**
 * What an import path points at: a repository path without extension or `/index` for the app's own files, the
 * package path otherwise. `file` is the importing file, relative to the repository.
 */
function resolveTarget(file: string, spec: string): string {
  let target: string;
  if (spec.startsWith("@/")) target = `src/${spec.slice(2)}`;
  else if (spec.startsWith("./") || spec.startsWith("../"))
    target = posix.join(posix.dirname(file), spec);
  else return spec;
  return posix
    .normalize(target)
    .replace(/\.(tsx?|jsx?|mjs|cjs)$/, "")
    .replace(/\/index$/, "");
}

function forbiddenFor(target: string): Forbidden | undefined {
  return FORBIDDEN.find((f) =>
    f.kind === "file"
      ? f.target === target
      : target === f.target || target.startsWith(`${f.target}/`),
  );
}

/** One import of a file: its path, the names it brings in (`*` for the whole module) and whether only types come. */
interface ImportOf {
  spec: string;
  names: string[];
  typeOnly: boolean;
}

/**
 * Every import of a file, read from TypeScript's own syntax tree rather than from the text: `import … from`,
 * `import "…"`, `export … from` and `import("…")`, wherever they sit in the file.
 */
function importsOf(
  text: string,
  fileName: string,
  kindOf: (fileName: string) => ts.ScriptKind = scriptKindOf,
): ImportOf[] {
  const source = ts.createSourceFile(
    fileName,
    text,
    ts.ScriptTarget.Latest,
    true,
    kindOf(fileName),
  );
  const found: ImportOf[] = [];
  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause;
      const names: string[] = [];
      let typeOnly = clause?.isTypeOnly ?? false;
      if (clause?.name) names.push("default");
      const bindings = clause?.namedBindings;
      if (bindings && ts.isNamespaceImport(bindings)) names.push("*");
      if (bindings && ts.isNamedImports(bindings)) {
        for (const element of bindings.elements)
          names.push((element.propertyName ?? element.name).text);
        if (
          !clause?.name &&
          bindings.elements.length > 0 &&
          bindings.elements.every((e) => e.isTypeOnly)
        ) {
          typeOnly = true;
        }
      }
      found.push({ spec: node.moduleSpecifier.text, names, typeOnly });
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const clause = node.exportClause;
      const names =
        clause && ts.isNamedExports(clause)
          ? clause.elements.map((e) => (e.propertyName ?? e.name).text)
          : ["*"];
      found.push({ spec: node.moduleSpecifier.text, names, typeOnly: node.isTypeOnly });
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      found.push({ spec: node.arguments[0].text, names: ["*"], typeOnly: false });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The forbidden targets one import reaches; a type-only import brings no behaviour and reaches none. */
function targetsOf(file: string, entry: ImportOf): string[] {
  if (entry.typeOnly) return [];
  if (entry.spec !== BARREL) return [resolveTarget(file, entry.spec)];
  if (entry.names.includes("*")) return Object.values(BARREL_PARTS);
  return Object.entries(BARREL_PARTS)
    .filter(([name]) => entry.names.includes(name))
    .map(([, part]) => part);
}

/** One line per forbidden import of a screen file: `<file>: imports <path> (<target>) — <use>`. */
function rebuiltBehaviour(
  root: string,
  kindOf: (fileName: string) => ts.ScriptKind = scriptKindOf,
): string[] {
  const problems: string[] = [];
  for (const path of screenFiles(root)) {
    const file = relative(root, path).split(sep).join("/");
    for (const entry of importsOf(readFileSync(path, "utf8"), file, kindOf)) {
      for (const target of targetsOf(file, entry)) {
        const rule = forbiddenFor(target);
        if (!rule || ALLOWED[file]?.includes(target)) continue;
        problems.push(`${file}: imports ${entry.spec} (${target}) — ${rule.use}`);
      }
    }
  }
  return problems;
}

/** Every form of statement that brings a module in, each placed between other imports. Written first: 11 forms. */
const STATEMENT_FORMS: readonly ((spec: string) => string)[] = [
  (x) => `import { RecordPanel } from "${x}";`,
  (x) => `import RecordPanel from "${x}";`,
  (x) => `import * as P from "${x}";`,
  (x) => `import P, { RecordPanel } from "${x}";`,
  (x) => `import "${x}";`,
  (x) => `export { RecordPanel } from "${x}";`,
  (x) => `export * from "${x}";`,
  (x) => `export * as P from "${x}";`,
  (x) => `const m = await import("${x}");`,
  (x) => `function load() {\n  return import("${x}");\n}`,
  (x) => `import {\n  RecordPanel,\n  useRecordAddress,\n} from "${x}";`,
];

/** Wraps one statement in a screen with ordinary imports before and after it. */
function screenWith(statement: string): string {
  return [
    'import { useState } from "react";',
    statement,
    'import { DataRegion } from "@/components/candidate/data-region";',
    'export { label } from "@/modules/company-config";',
    "export default function Page() {",
    "  return null;",
    "}",
    "",
  ].join("\n");
}

/** Every way of writing an import path the guard knows of, from a screen at `src/app/man/page.tsx`. Written first. */
function spellings(rule: Forbidden): string[] {
  if (rule.kind === "package") return [rule.target, `${rule.target}/index.js`];
  const inside = rule.target.slice("src/".length);
  return [
    `@/${inside}`,
    `@/${inside}.tsx`,
    `../../${inside}`,
    `../../${inside}.tsx`,
    `../../../src/${inside}`,
    `./../../${inside}`,
  ];
}

describe("screens declare, they do not rebuild behaviour", () => {
  it("lists the 14 forbidden sources", () => {
    expect(FORBIDDEN).toHaveLength(14);
    expect(new Set(FORBIDDEN.map((f) => f.target)).size).toBe(14);
  });

  it("resolves every spelling of a path to the same file", () => {
    const file = "src/app/man/page.tsx";
    for (const spec of spellings(FORBIDDEN[0]!)) {
      expect(resolveTarget(file, spec), spec).toBe("src/components/ui/sheet");
    }
    expect(resolveTarget(file, "@/components/candidate/record-panel/index")).toBe(
      "src/components/candidate/record-panel",
    );
  });

  it("finds no screen file that rebuilds a behaviour", () => {
    expect(screenFiles(ROOT).length).toBeGreaterThan(0);
    expect(rebuiltBehaviour(ROOT)).toEqual([]);
  });

  it("break: a screen importing a forbidden source in any spelling turns the guard red", () => {
    const root = tempDir("behaviour-guard-");
    const dir = join(root, "src/app/man");
    const page = "src/app/man/page.tsx";
    mkdirSync(dir, { recursive: true });
    const write = (code: string) => writeFileSync(join(dir, "page.tsx"), code);
    try {
      let red = 0;
      let cases = 0;
      for (const rule of FORBIDDEN) {
        for (const spec of spellings(rule)) {
          cases += 1;
          write(`import { X } from "${spec}";\nexport default X;\n`);
          const expected = `${page}: imports ${spec} (${resolveTarget(page, spec)}) — ${rule.use}`;
          expect(rebuiltBehaviour(root), spec).toEqual([expected]);
          red += 1;
        }
      }
      // 9 files × 6 spellings + 5 packages × 2 spellings, written before the code.
      expect(cases).toBe(9 * 6 + 5 * 2);
      expect(red).toBe(cases);

      // Every statement form, placed between other imports in one file, turns the guard red exactly once.
      const forbidden = "@/components/candidate/record-panel";
      expect(STATEMENT_FORMS).toHaveLength(11);
      let forms = 0;
      for (const form of STATEMENT_FORMS) {
        const code = screenWith(form(forbidden));
        write(code);
        expect(rebuiltBehaviour(root), code).toEqual([
          `${page}: imports ${forbidden} (src/components/candidate/record-panel) — ${USE_FRAME}`,
        ]);
        forms += 1;
      }
      expect(forms).toBe(11);

      // Base UI's barrel: named, renamed, the whole module, and passed on.
      const BARREL_FORMS = [
        'import { Dialog, Menu } from "@base-ui/react";',
        'import { AlertDialog as Ask } from "@base-ui/react";',
        'import { Drawer } from "@base-ui/react";',
        'import * as Base from "@base-ui/react";',
        'export { Dialog } from "@base-ui/react";',
      ];
      for (const statement of BARREL_FORMS) {
        write(screenWith(statement));
        expect(rebuiltBehaviour(root).length, statement).toBeGreaterThan(0);
      }

      // Controls: the shared pieces themselves, types only, a look-alike name and Base UI's other parts stay green.
      write(
        screenWith(
          [
            'import { useChange } from "@/components/candidate/use-change";',
            'import type { RecordView } from "@/components/candidate/record-panel";',
            'import { type RecordView as View } from "../../components/candidate/record-panel";',
            'export type { RecordView } from "@/components/candidate/record-panel";',
            'import { X } from "@/components/ui/sheetish";',
            'import { Menu } from "@base-ui/react";',
            'import { Y } from "sonnerish";',
            "const text = 'import \"@/components/ui/sheet\"';",
          ].join("\n"),
        ),
      );
      expect(rebuiltBehaviour(root)).toEqual([]);
      rmSync(dir, { recursive: true });

      // A module's ui folder counts as a screen too.
      const ui = join(root, "src/modules/listings/ui");
      mkdirSync(ui, { recursive: true });
      writeFileSync(
        join(ui, "panel.tsx"),
        'import { Sheet } from "../../../components/ui/sheet";\n',
      );
      expect(rebuiltBehaviour(root)).toEqual([
        `src/modules/listings/ui/panel.tsx: imports ../../../components/ui/sheet (src/components/ui/sheet) — ${USE_FRAME}`,
      ]);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe("ts-doc-nhu-typescript", () => {
  const dialog = "@/components/ui/dialog";
  const statement = `import { Dialog } from "${dialog}";`;
  /** Writes one screen file with `before` ahead of the forbidden import, and runs the guard with `kindOf`. */
  function guard(name: string, before: string, kindOf?: (f: string) => ts.ScriptKind): string[] {
    const root = tempDir("behaviour-guard-ts-");
    try {
      const dir = join(root, "src/app/man");
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, name), `${before}\n${statement}\nexport default x;\n`);
      return rebuiltBehaviour(root, kindOf);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
  const expected = (file: string) =>
    `${file}: imports ${dialog} (src/components/ui/dialog) — use useChange for confirmation`;
  // Read as TSX for every file, the guard misses the import of a .ts file (the hole of row 1e).
  const allTsx = () => ts.ScriptKind.TSX;

  it("ts-doc-nhu-typescript: src/app/man/page.ts", () => {
    const found = guard("page.ts", "const x = <T>y;");
    expect(found, "ts-doc-nhu-typescript: src/app/man/page.ts").toEqual([
      expected("src/app/man/page.ts"),
    ]);
  });

  it("ts-doc-nhu-typescript: src/app/man/page.tsx stays TSX", () => {
    const found = guard("page.tsx", "const x = <div />;");
    expect(found, "ts-doc-nhu-typescript: src/app/man/page.tsx").toEqual([
      expected("src/app/man/page.tsx"),
    ]);
  });

  it("break: reading every file as TSX misses the import of the .ts file", () => {
    expect(guard("page.ts", "const x = <T>y;", allTsx)).toEqual([]);
  });
});

describe("one frame on the right of a screen (decision 0024)", () => {
  const page = "src/app/man/page.tsx";
  const sheet = "src/components/candidate/bottom-sheet.tsx";
  const onTheRight = (file: string, tag: string) =>
    `${file}: <${tag}> can open on the right — ${USE_FRAME}`;
  const byHand = (what: string) => `${page}: ${what} to the right by hand — ${USE_FRAME}`;
  const passedOn = (name: string) =>
    `${page}: ${name} is passed on, so the side it opens on cannot be read — ${USE_FRAME}`;
  /** Writes the files under a new root and runs the guard on them; a text alone is the page. */
  function guard(given: string | Record<string, string>): string[] {
    const root = tempDir("one-frame-");
    try {
      for (const [file, text] of Object.entries(
        typeof given === "string" ? { [page]: given } : given,
      )) {
        mkdirSync(dirname(join(root, file)), { recursive: true });
        writeFileSync(join(root, file), text);
      }
      return panelsOnTheRight(root);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  }
  const IMPORT = 'import { BottomSheet } from "@/components/candidate/bottom-sheet";\n';
  const jsx = (element: string) => `${IMPORT}export default () => ${element};\n`;

  it("finds no panel opened on the right without the record frame", () => {
    expect(panelsOnTheRight(ROOT)).toEqual([]);
  });

  it("every place allowed to open one still does", () => {
    for (const [file, tag] of Object.entries(RIGHT_ALLOWED))
      expect(readFileSync(join(ROOT, file), "utf8"), file).toContain(`<${tag}`);
    expect(readFileSync(join(ROOT, FRAME), "utf8")).toMatch(/fixed inset-y-0 right-0/);
  });

  const from = (what: string, rest: string) =>
    `${what} from "@/components/candidate/bottom-sheet";\n${rest}\n`;
  const box = (attributes: string) => `export default () => <aside ${attributes} />;\n`;
  const over = (inside: string) =>
    `export default () => <div className="fixed inset-0 z-50">${inside}</div>;\n`;

  it.each(
    Object.entries({
      "the side written out": jsx('<BottomSheet side="right" />'),
      "written as an expression": jsx('<BottomSheet side={"right"} />'),
      "on a wide screen only": jsx('<BottomSheet side={phone ? "bottom" : "right"} />'),
      "kept in a variable": jsx("<BottomSheet side={where} />"),
      "brought by a spread": jsx("<BottomSheet {...props} />"),
      "in a spread written out": jsx('<BottomSheet {...(wide ? { side: "right" } : {})} />'),
      "the sheet under another name": from(
        "import { BottomSheet as Panel }",
        'export default () => <Panel side="right" />;',
      ),
      "the sheet through its whole module": from(
        "import * as Kit",
        'export default () => <Kit.BottomSheet side="right" />;',
      ),
    }),
  )("break: %s", (_, text) => {
    expect(guard(text)).toEqual([onTheRight(page, "BottomSheet")]);
  });

  it.each(
    Object.entries({
      "kept in a constant": `${IMPORT}const Panel = BottomSheet;\n`,
      "made without JSX": `${IMPORT}createElement(BottomSheet, { side: "right" });\n`,
      "passed on under another name": from("export { BottomSheet as Panel }", ""),
      "loaded late":
        'dynamic(() => import("@/components/candidate/bottom-sheet").then((m) => m.BottomSheet));\n',
      "taken apart under another name": `const { BottomSheet: Panel } = await import("./x");\n`,
    }),
  )("break: the sheet %s", (_, text) => {
    expect(guard(text)).toEqual([passedOn("BottomSheet")]);
  });

  it.each(
    Object.entries({
      "by its classes": [box('className="fixed inset-y-0 right-0 w-96"'), "<aside> is pinned"],
      "below the top bar, on a wide screen": [
        box('className="md:fixed md:top-(--bar) md:right-(--gap) md:bottom-0"'),
        "<aside> is pinned",
      ],
      "by classes put together": [
        box('className={cn("fixed right-0", open && "h-dvh")}'),
        "<aside> is pinned",
      ],
      "by classes in a constant": [
        'const PLACE = "fixed inset-0 left-auto w-96";\n',
        "classes pin a panel",
      ],
      "at the end of a full cover": [
        box('className="fixed inset-0 flex justify-end"'),
        "<aside> is pinned",
      ],
      "by a style": [
        box('style={{ position: "fixed", top: 0, right: 0, bottom: 0 }}'),
        "a style pins a panel",
      ],
      "to the end of the cover it stands in": [
        over('<aside className="ml-auto h-full w-96" />'),
        "<aside> is pinned",
      ],
      "over a cover, deeper inside it": [
        over('<div>{open && <aside className="absolute inset-y-0 right-0 w-96" />}</div>'),
        "<aside> is pinned",
      ],
    }),
  )("break: a box pinned %s", (_, [text, what]) => {
    expect(guard(text!)).toEqual([byHand(what!)]);
  });

  it.each(
    Object.entries({
      "its declarations": ".side {\n  position: fixed;\n  inset-block: 0;\n  right: 0;\n}\n",
      "the classes it applies":
        "@layer components {\n  .side {\n    @apply fixed inset-y-0 right-0;\n  }\n}\n",
    }),
  )("break: a stylesheet that pins a panel by %s", (_, text) => {
    const file = "src/styles/panel.css";
    expect(guard({ [file]: text })).toEqual([
      `${file}: a rule pins a panel to the right by hand — ${USE_FRAME}`,
    ]);
  });

  it("break: the inbox's side column on another screen", () => {
    expect(guard("export default () => <PaneSheet open />;\n")).toEqual([
      onTheRight(page, "PaneSheet"),
    ]);
  });

  it.each<[string, string, string]>([
    [
      "says no side: the kit's sheet opens on the right",
      "<SheetContent />",
      "can open on the right",
    ],
    ["is given one", '<SheetContent side="right" />', "can open on the right"],
    [
      "is stretched into a side panel",
      '<SheetContent side="bottom" className="data-[side=bottom]:left-auto data-[side=bottom]:h-full w-96" />',
      "is pinned to the right by hand",
    ],
  ])("break: a new shared sheet %s", (_, element, what) => {
    const file = "src/components/candidate/side-sheet.tsx";
    const text = `import { SheetContent } from "@/components/ui/sheet";\nexport const SideSheet = () => ${element};\n`;
    expect(guard({ [file]: text })).toEqual([`${file}: <SheetContent> ${what} — ${USE_FRAME}`]);
  });

  it("break: a component that takes its side from outside is found with every place that calls it", () => {
    const panel = "src/modules/listings/ui/panel.tsx";
    const middle = "src/modules/listings/ui/middle.tsx";
    const files = {
      [sheet]:
        'import { SheetContent } from "@/components/ui/sheet";\nexport function BottomSheet({ side = "bottom" }) {\n  return <SheetContent side={side} />;\n}\n',
      [panel]: `${IMPORT}export function Panel({ side }) {\n  return <BottomSheet side={side} />;\n}\n`,
      [middle]:
        'import { Panel as Inner } from "./panel";\nexport const Middle = ({ side }) => <Inner side={side} />;\n',
      [page]:
        'import { Middle } from "@/modules/listings/ui";\nexport default () => <Middle side="right" />;\n',
    };
    expect(guard(files)).toEqual(
      [
        onTheRight(sheet, "SheetContent"),
        onTheRight(panel, "BottomSheet"),
        onTheRight(middle, "Panel"),
        onTheRight(page, "Middle"),
      ].sort(),
    );
  });

  it("the frame, a sheet from below and what only looks like a panel stay green", () => {
    const record =
      'import { DataRegion } from "@/components/candidate/data-region";\nexport default () => <DataRegion record={record} />;\n';
    const fine: Record<string, string> = {
      "the record frame": record,
      "a sheet from below": jsx("<BottomSheet open title={title} />"),
      "a sheet from below that says so": jsx(
        '<BottomSheet side="bottom" {...(door ? { door } : {})} />',
      ),
      "a menu beside its button": 'export default () => <DropdownMenuContent side="right" />;\n',
      "a bar along the bottom":
        'export default () => <nav className="fixed inset-x-0 bottom-0 h-14" />;\n',
      "a cover over everything": 'export default () => <div className="fixed inset-0 z-50" />;\n',
      "a button in a corner":
        'export default () => <button className="fixed right-4 bottom-4" />;\n',
      "a mark on the edge of a cell":
        'export default () => <td className="table-fixed"><i className="absolute inset-y-0 right-0 w-1" /></td>;\n',
      "a dialog in the middle":
        'export default () => <DialogContent className="h-full sm:max-w-lg" />;\n',
      "a type alone":
        'import type { BottomSheetProps } from "@/components/candidate/bottom-sheet";\nexport type P = BottomSheetProps;\n',
    };
    for (const [name, text] of Object.entries(fine)) expect(guard(text), name).toEqual([]);
    const inbox = "src/modules/messaging/ui/inbox/inbox-screen.tsx";
    expect(guard({ [inbox]: "export const Inbox = () => <PaneSheet open />;\n" })).toEqual([]);
    const elsewhere = 'export default () => <SheetContent side="right" />;\n';
    expect(
      guard({ "src/components/ui/sidebar.tsx": elsewhere, "src/app/(app)/proto/a.tsx": elsewhere }),
    ).toEqual([]);
  });
});

/** The behaviour decisions this row makes checkable, and the record panel it adds. Written first: 7 entries. */
const CHECKED = [
  "edit-in-cell",
  "undo-or-confirm",
  "feedback-by-delay",
  "state-matrix",
  "notification-channel",
  "read-only-cell",
  "record-panel",
] as const;

/** The `check` of each decision in design/decisions.yaml (block style, one key per line). */
function checksOf(ledger: string): Map<string, string> {
  const checks = new Map<string, string>();
  let current: string | null = null;
  for (const line of ledger.split("\n")) {
    const id = /^\s*-\s+id:\s*(\S+)/.exec(line);
    if (id) current = id[1] ?? null;
    const check = /^\s+check:\s*"?([^"\s]+)"?/.exec(line);
    if (check && current) checks.set(current, check[1] ?? "");
  }
  return checks;
}

describe("every behaviour decision names a check that exists", () => {
  it("has a check pointing to a file that names the decision", () => {
    const checks = checksOf(readFileSync(join(ROOT, "design/decisions.yaml"), "utf8"));
    expect(CHECKED).toHaveLength(7);
    for (const id of CHECKED) {
      const check = checks.get(id);
      expect(check, id).toMatch(/^(test|e2e):/);
      const path = join(ROOT, check!.slice(check!.indexOf(":") + 1));
      expect(readFileSync(path, "utf8"), id).toMatch(new RegExp(`decision:${id}(?![\\w-])`));
    }
  });

  it("break: a decision without a check is found", () => {
    const checks = checksOf('  - id: a\n    layer: patterns\n  - id: b\n    check: "test:x.ts"\n');
    expect(checks.get("a")).toBeUndefined();
    expect(checks.get("b")).toBe("test:x.ts");
  });
});
