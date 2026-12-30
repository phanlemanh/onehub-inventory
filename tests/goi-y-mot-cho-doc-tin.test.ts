// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E12): whatever is read of a conversation for a suggestion passes the one door
// that lets in the owner's side alone, src/modules/messaging/reply/owner-lines.ts. This reads the code: a new query, a new
// function of the database or a reader borrowed from the inbox goes red here until somebody has looked at which side it reads.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { APART_MS } from "@/modules/messaging/reply/burst";
import { READING_FILES } from "@/modules/messaging/reply/reading-hash";

const ROOT = join(import.meta.dirname, "..");
const REPLY = "src/modules/messaging/reply";
const DOOR = `${REPLY}/owner-lines.ts`;
/** What makes a suggestion and stands outside the folder. */
const BESIDE = [
  "src/modules/messaging/reply-http.ts",
  "src/modules/listings/reply-units.ts",
  "src/ai/owner-reply.ts",
];
const FILES = [
  ...readdirSync(join(ROOT, REPLY), { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.test\.tsx?$/.test(file))
    .map((file) => `${REPLY}/${file}`),
  ...BESIDE,
];

/** The functions of the database these files may call. None hands out what was said. */
const FUNCTIONS = new Set([
  ...["allowed", "current_company_id", "listing_kept_by_me", "owner_has_unit_elsewhere"],
  ...["conversation_units", "conversation_lock", "reply_names_to_hide", "reply_all_owners"],
]);
/** What their queries may name after `from`, `join`, `into` or `update`; a view or a table of later code is not among them. */
const RELATIONS = new Set([
  ...["owner_reply_suggestions", "owner_reply_records", "owner_reply_dismissals"],
  ...["owner_reply_call_days", "owner_reply_switches", "conversations"],
  ...["listings", "listing_owners", "listing_events", "owner_calls"],
]);

/** What these files may take from outside the folder, by file and name. None of it hands out what was said in a conversation. */
const BORROWED = new Set(
  (
    [
      ["server-only", ["no name"]],
      ["zod", ["z"]],
      ["@anthropic-ai/sdk/helpers/zod", ["zodOutputFormat"]],
      ["src/ai/llm", ["LLMRefusedError", "checked", "makeClient", "modelName"]],
      ["src/ai/owner-reply", ["ReplyInvalidError", "askOwnerReply"]],
      ["src/modules/contacts/server", ["readContactBriefs"]],
      ["src/modules/identity/server", ["sessionMemberName"]],
      ["src/modules/imports", ["NUMBER_GAP", "REDACT_MARKS", "redactText"]],
      ["src/modules/listings", ["hasUnreadPrice", "priceAsksAgain", "priceBeside", "pricesIn"]],
      [
        "src/modules/listings/server",
        [
          "REPLY_TRANSACTION",
          "ReplyCallBody",
          "keepsListing",
          "listingUnitCodes",
          "ownerHasUnitElsewhere",
          "readReplyUnits",
          "readUnkeptUnits",
          "saveChange",
        ],
      ],
      ["src/modules/listings/unit-codes", ["listingUnitCodes"]],
      [
        "src/modules/messaging/inbox-http",
        ["Id", "Nothing", "json", "nothing", "personDoor", "personDoorApart"],
      ],
    ] as const
  ).flatMap(([file, names]) => names.map((name) => `${file}#${name}`)),
);

/** The words of one text of the code, whole: what is put into a template stands as `${its code}`. */
function textOf(node: ts.Node): string | null {
  if (ts.isStringLiteralLike(node)) return node.text;
  if (!ts.isTemplateExpression(node)) return null;
  const parts = node.templateSpans.map((s) => `\${${s.expression.getText()}}${s.literal.text}`);
  return node.head.text + parts.join("");
}

/** What one query reads that nobody has looked at. `trusted` says whether OWNER_LINES is the door's own in this file. */
function unknownIn(sql: string, trusted: boolean): string[] {
  const found = [...sql.matchAll(/\b([a-z_]+)\.([a-z_]+)\s*\(/gi)]
    .filter(([, schema, name]) => schema !== "app" || !FUNCTIONS.has(name!))
    .map(([, schema, name]) => `calls ${schema}.${name}`);
  const NAME = String.raw`(?:only\s+|lateral\s+)?(?:\$\{[^}]*\}|"?[a-z_][\w.]*"?)`;
  const named = sql
    .replace(/\bdistinct\s+from\b|\bdo\s+update\s+set\b|\bfor\s+(no\s+key\s+)?update\b/gi, " ")
    // One table, or several with commas between them, each with or without another name.
    .matchAll(
      new RegExp(
        String.raw`\b(?:from|join|into|update|using)\s+(${NAME}(?:(?:\s+(?:as\s+)?[a-z_]\w*)?\s*,\s*${NAME})*)(\s*\()?`,
        "gi",
      ),
    );
  for (const [, list, call] of named) {
    const names = list!.split(",").map(
      (one) =>
        one
          .trim()
          .replace(/^(?:only|lateral)\s+/i, "")
          .match(/^(?:\$\{[^}]*\}|\S+)/)![0],
    );
    for (const [at, name] of names.entries()) {
      const plain = name.replaceAll('"', "").replace(/^public\./i, "");
      if ((plain === "${OWNER_LINES}" && trusted) || RELATIONS.has(plain.toLowerCase())) continue;
      if (call && at === names.length - 1 && plain.startsWith("app.")) continue;
      found.push(`reads ${plain}`);
    }
  }
  return found;
}

const pathOf = (file: string, from: string): string =>
  from.startsWith(".") ? join(dirname(file), from) : from.replace(/^@\//, "src/");

/** Whether OWNER_LINES is, in this file, the one of the door: brought in from there under its own name, or the door itself. */
function hasOwnerLines(file: string, source: ts.SourceFile): boolean {
  let made = 0;
  const count = (node: ts.Node): void => {
    if (
      (ts.isVariableDeclaration(node) || ts.isParameter(node) || ts.isBindingElement(node)) &&
      node.name.getText() === "OWNER_LINES"
    )
      made += 1;
    ts.forEachChild(node, count);
  };
  count(source);
  if (file === DOOR) return made === 1;
  const brought = source.statements.some(
    (node) =>
      ts.isImportDeclaration(node) &&
      `${pathOf(file, (node.moduleSpecifier as ts.StringLiteral).text)}.ts` === DOOR &&
      node.importClause?.namedBindings !== undefined &&
      ts.isNamedImports(node.importClause.namedBindings) &&
      node.importClause.namedBindings.elements.some(
        (one) => one.name.text === "OWNER_LINES" && one.propertyName === undefined,
      ),
  );
  return brought && made === 0;
}

/** What a file takes from another, types aside: where from, and by what names; no name when it takes all there is. */
function borrowed(node: ts.Node): { from: string; names: string[] } | null {
  if (ts.isImportDeclaration(node)) {
    const from = (node.moduleSpecifier as ts.StringLiteral).text;
    const clause = node.importClause;
    if (!clause) return { from, names: ["no name"] };
    if (clause.isTypeOnly) return null;
    const inside = clause.namedBindings;
    if (clause.name || (inside && ts.isNamespaceImport(inside))) return { from, names: [] };
    const names = (inside as ts.NamedImports).elements
      .filter((one) => !one.isTypeOnly)
      .map((one) => (one.propertyName ?? one.name).text);
    return names.length > 0 ? { from, names } : null;
  }
  if (ts.isExportDeclaration(node) && node.moduleSpecifier && !node.isTypeOnly)
    return { from: (node.moduleSpecifier as ts.StringLiteral).text, names: [] };
  if (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword) {
    const [where] = node.arguments;
    return { from: ts.isStringLiteralLike(where!) ? where.text : "somewhere unknown", names: [] };
  }
  return null;
}

/** Every way past the door in one file, in the words of whoever has to look at it. */
function past(file: string, code: string): string[] {
  const found: string[] = [];
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true);
  const trusted = hasOwnerLines(file, source);
  const visit = (node: ts.Node): void => {
    const text = textOf(node);
    if (text !== null) {
      if (/conversation_(entries|sides)/i.test(text)) found.push("reads the lines itself");
      if (
        /\b(select|insert|update|delete|merge|table)\b[\s\S]*\b(from|into|set|as|using)\b/i.test(
          text,
        )
      )
        found.push(
          ...unknownIn(text, trusted).filter((what) => !/conversation_(entries|sides)/i.test(what)),
        );
    }
    const taken = borrowed(node);
    if (taken !== null) {
      const path = pathOf(file, taken.from);
      if (!path.startsWith(`${REPLY}/`))
        found.push(
          ...(taken.names.length > 0 ? taken.names : ["all"])
            .filter((name) => !BORROWED.has(`${path}#${name}`))
            .map((name) => `borrows ${name} from ${taken.from}`),
        );
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return file === DOOR ? found.filter((what) => what !== "reads the lines itself") : found;
}

describe("the one door to what was said", () => {
  it("is where every file of the suggestion reads the lines", () => {
    expect(FILES).toContain(DOOR);
    expect(FILES).toContain(`${REPLY}/store.ts`);
    expect(
      FILES.flatMap((file) =>
        past(file, readFileSync(join(ROOT, file), "utf8")).map((what) => `${file} ${what}`),
      ),
    ).toEqual([]);
  });

  const READER = "@/modules/messaging/server";
  it.each([
    ["a query", "`select text from conversation_entries where id = $1`", "reads the lines itself"],
    [
      "one under another name",
      "`select x.text from public.conversation_entries x`",
      "reads the lines itself",
    ],
    ["one in quotes", '`select text from "conversation_entries"`', "reads the lines itself"],
    [
      "one put together from parts",
      "`select ${A} from conversation_entries e where ${B}`",
      "reads the lines itself",
    ],
    ["a view", "`select text from said_lines where talk = $1`", "reads said_lines"],
    [
      "a joined view",
      "`select s.text from conversations c join said_lines s on true`",
      "reads said_lines",
    ],
    ["a table named elsewhere", "`select text from ${LINES} where id = $1`", "reads ${LINES}"],
    ["a function", '"select * from app.messaging_said($1)"', "calls app.messaging_said"],
    ["a function of another schema", '"select identity.said($1) as said"', "calls identity.said"],
    [
      "a reader of the inbox",
      'import { read } from "../conversation-store";',
      "borrows read from ../conversation-store",
    ],
    ["one by its long name", `import { read } from "${READER}";`, `borrows read from ${READER}`],
    ["one handed on", 'export { read } from "../ask-store";', "borrows all from ../ask-store"],
    ["one taken late", 'await import("../ask-store");', "borrows all from ../ask-store"],
    [
      "a reader of another module",
      'import { said } from "@/modules/contacts/server";',
      "borrows said from @/modules/contacts/server",
    ],
    [
      "one under a name that is known",
      'import { said as readContactBriefs } from "@/modules/contacts/server";',
      "borrows said from @/modules/contacts/server",
    ],
    [
      "a whole module",
      'import * as contacts from "@/modules/contacts/server";',
      "borrows all from @/modules/contacts/server",
    ],
    ["a query in capitals", "`SELECT TEXT FROM SAID_LINES`", "reads SAID_LINES"],
    [
      "a second table after a comma",
      "`select 1 from conversations c, said_lines s`",
      "reads said_lines",
    ],
    [
      "a third one, with no other names",
      "`select 1 from listings, conversations, said_lines`",
      "reads said_lines",
    ],
    [
      "lines of its own under the name of the door",
      "const OWNER_LINES = `(${ALL})`; const q = `select text from ${OWNER_LINES} s where id = $1`;",
      "reads ${OWNER_LINES}",
    ],
    [
      "other lines brought in under the name of the door",
      'import { ALL as OWNER_LINES } from "./owner-lines"; const q = `select text from ${OWNER_LINES} s`;',
      "reads ${OWNER_LINES}",
    ],
    [
      "the name of the door from another file",
      'import { OWNER_LINES } from "./view"; const q = `select text from ${OWNER_LINES} s`;',
      "reads ${OWNER_LINES}",
    ],
  ])("sees %s that goes past it", (_name, code, said) => {
    expect(past(`${REPLY}/new.ts`, code)).toEqual([said]);
  });

  it("borrows nothing it does not use, and from no module that reads the lines but the inbox itself", () => {
    const taken = new Set(
      FILES.flatMap((file) => {
        const all: string[] = [];
        const visit = (node: ts.Node): void => {
          const one = borrowed(node);
          if (one) all.push(...one.names.map((name) => `${pathOf(file, one.from)}#${name}`));
          ts.forEachChild(node, visit);
        };
        const code = readFileSync(join(ROOT, file), "utf8");
        visit(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true));
        return all;
      }),
    );
    expect([...BORROWED].filter((one) => !taken.has(one))).toEqual([]);
    const readers = readdirSync(join(ROOT, "src"), { recursive: true, encoding: "utf8" })
      .map((file) => `src/${file}`)
      // What is generated names the tables for the table of rights, and asks nothing of them.
      .filter(
        (file) => /\.tsx?$/.test(file) && !/^src\/(modules\/messaging|generated)\//.test(file),
      )
      .filter((file) =>
        /conversation_(entries|sides)/i.test(readFileSync(join(ROOT, file), "utf8")),
      );
    expect(readers).toEqual([]);
  });

  it("lets the lines of the door through where they are the door's", () => {
    const code =
      'import { OWNER_LINES } from "./owner-lines"; const q = `select text from ${OWNER_LINES} s`;';
    expect(past(`${REPLY}/new.ts`, code)).toEqual([]);
  });

  it("hashes the text the database runs: no later migration writes the question anew", () => {
    const writes = readdirSync(join(ROOT, "db/migrations"))
      .filter((file) => file.endsWith(".sql"))
      .filter((file) =>
        /function\s+app\.reply_all_owners/i.test(
          readFileSync(join(ROOT, "db/migrations", file), "utf8").replace(/--.*$/gm, ""),
        ),
      )
      .map((file) => `db/migrations/${file}`);
    expect(writes).toHaveLength(1);
    expect(READING_FILES).toEqual(expect.arrayContaining([...writes, DOOR]));
  });

  // The database cuts off what is too old to be a part of a reply as burst.ts does: one number, written in two languages.
  it("the migration and the code take the same time for two answers", () => {
    const migration = READING_FILES.find((file) => file.startsWith("db/migrations/"))!;
    const hours = [
      ...readFileSync(join(ROOT, migration), "utf8").matchAll(/interval '(\d+) hours'/g),
    ].map((found) => Number(found[1]));
    expect(hours).toEqual([APART_MS / (60 * 60 * 1000)]);
  });

  // THREE THINGS THIS CANNOT SEE, so do not count on it for them:
  //   1. the name of the table cut in two and put together again;
  //   2. a reader handed in as an argument;
  //   3. a function or a table allowed above whose insides a later migration changes.
  // The first two are cases below. For all three it is the cases on Postgres (tests/db/khach-goi-y) that hold the behaviour, and
  // for the third also whoever reviews the migration.
  it.each([
    ["the name of the table cut in two", '"select text from conv" + "ersation_entries"'],
    ["a reader that is handed in", "deps.readLines(client, talkId)"],
  ])("does not see %s", (_name, code) => {
    expect(past(`${REPLY}/new.ts`, code).filter((what) => /entries|borrows/.test(what))).toEqual(
      [],
    );
  });
});
