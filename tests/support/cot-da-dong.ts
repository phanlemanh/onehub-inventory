// The columns migration 083 took from the API role (row ZL-8a), and a search for SQL that still reads one. Git reports no conflict when
// another row reads a column this one closes, and a test that fakes the read does not see it either: only the SQL itself tells.
// Where a piece of SQL names one of the tables beside another, a closed column without a table's name is reported too: it may be the
// other table's, and giving it that table's name settles it. Not seen: a column in a text of its own that carries no table's name, a
// table whose name is put in by a variable, and the functions of the migrations, which tests/db/khach-doc.db.test.ts holds.
import ts from "typescript";

/** Each would tell a buyer's agent about the owner side, or the other way round. tests/db/khach-doc.db.test.ts holds this to the real grants. */
export const CLOSED: Readonly<Record<string, readonly string[]>> = {
  conversations: [
    ...["status", "last_entry_at", "last_in_seq", "last_delivered_seq", "started_at"],
    ...["assigned_to", "assigned_by", "assigned_at", "assignment", "assignment_seen_at"],
    ...["earlier_contact_ids", "left_merge_at", "stood_before"],
  ],
  conversation_entries: ["side_set_by", "side_set_at"],
  messaging_relations: ["invited_by", "looked_by"],
};

const NOT_ALIASES =
  "where|on|set|join|left|right|inner|cross|full|order|group|limit|for|using|returning|union|as|natural|lateral|values|select|window|having|offset|and|do|default";
type Text = { text: string; line: number };

/** Every string and template of a file; what a template puts in stands as `${}`. */
function textsOf(source: ts.SourceFile): Text[] {
  const found: Text[] = [];
  const add = (node: ts.Node, text: string) =>
    found.push({
      text,
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
    });
  const visit = (node: ts.Node) => {
    if (ts.isStringLiteralLike(node)) add(node, node.text);
    if (ts.isTemplateExpression(node))
      add(
        node,
        node.head.text + node.templateSpans.map((span) => `\${}${span.literal.text}`).join(""),
      );
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

/** The SQL without what is no read: the words of a value, the columns an insert lists, the column a `set` writes to. */
function readsOf(text: string): string {
  const sql = text
    .toLowerCase()
    .replace(/'[^'\n]*'/g, "''")
    .replaceAll('"', "")
    .replace(/(\binsert\s+into\s+[\w.]+(?:\s+as\s+\w+)?\s*)\([^()]*\)/g, "$1()");
  let kept = "";
  let at = 0;
  for (const { index, 0: word } of sql.matchAll(/\bset\s+/g)) {
    if (index < at) continue;
    kept += sql.slice(at, index + word.length);
    at = index + word.length;
    let depth = 0;
    let starts = true;
    while (at < sql.length) {
      const rest = sql.slice(at);
      if (depth === 0 && /^\b(?:where|from|returning)\b/.test(rest)) break;
      const target = depth === 0 && starts ? /^\s*\w+\s*=/.exec(rest) : null;
      starts = false;
      if (target) {
        kept += " =";
        at += target[0].length;
        continue;
      }
      const sign = rest[0]!;
      if (sign === "(") depth += 1;
      if (sign === ")") depth -= 1;
      if (depth < 0) break;
      if (sign === "," && depth === 0) starts = true;
      kept += sign;
      at += 1;
    }
  }
  return kept + sql.slice(at);
}

/** Which table each name stands for in one piece of SQL; a table without another name stands for itself. */
function namesIn(sql: string): Map<string, Set<string>> {
  const names = new Map<string, Set<string>>();
  const other = `(?:\\s+(?:as\\s+)?(?!(?:${NOT_ALIASES})\\b)([a-z_]+))?`;
  const add = (pattern: string) => {
    for (const [, table, alias] of sql.matchAll(new RegExp(pattern + other, "g"))) {
      const name = alias ?? table!;
      names.set(name, (names.get(name) ?? new Set()).add(table!));
    }
  };
  add("\\b(?:from|join|update|into)\\s+(?:only\\s+)?(?:public\\.)?([a-z_]+)\\b");
  // After a comma, where a list of columns looks the same: only the tables this is about.
  if (names.size > 0) add(`,\\s*(?:public\\.)?(${Object.keys(CLOSED).join("|")})\\b(?!\\.)`);
  return names;
}

/** Every column of the table at once: a star, or the row itself. */
function wholeRow(name: string, isAlias: boolean): RegExp {
  const row = `\\(\\s*${name}\\s*(?:\\)|order\\b)|\\bselect\\s+${name}\\s*(?:,|\\bfrom\\b)`;
  const later = isAlias ? `|,\\s*${name}\\s*(?:,|\\bfrom\\b)` : "";
  return new RegExp(`\\b${name}\\.\\*|${row}${later}`);
}
const EVERY_COLUMN = /(?:\bselect|\breturning|,)\s*\*\s*(?:,|\bfrom\b|$)/;

/**
 * The reads of a closed column in one file, as `line: table.column`. A piece of SQL that names no table itself (a list of columns
 * kept apart) is read with the names of the whole file.
 */
export function closedReads(file: string, code: string): string[] {
  const texts = textsOf(ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true)).map(
    ({ text, line }) => ({ text: readsOf(text), line }),
  );
  const ofFile = new Map<string, Set<string>>();
  for (const { text } of texts)
    for (const [name, tables] of namesIn(text))
      ofFile.set(name, new Set([...(ofFile.get(name) ?? []), ...tables]));
  const found = texts.flatMap(({ text, line }) => {
    const here = namesIn(text);
    return Object.entries(CLOSED).flatMap(([table, columns]) => {
      const names = [...ofFile.keys()].filter((name) =>
        (here.get(name) ?? ofFile.get(name))!.has(table),
      );
      const named = [...here.values()].some((tables) => tables.has(table));
      const bare = (column: string) =>
        named && new RegExp(`(?<![.\\w]|\\bas\\s+)${column}\\b`).test(text);
      return [
        ...(named && EVERY_COLUMN.test(text) ? [`${line}: ${table}.*`] : []),
        ...names
          .filter((name) => wholeRow(name, name !== table).test(text))
          .map(() => `${line}: ${table}.*`),
        ...columns
          .filter(
            (column) =>
              bare(column) ||
              names.some((name) => new RegExp(`\\b${name}\\.${column}\\b`).test(text)),
          )
          .map((column) => `${line}: ${table}.${column}`),
      ];
    });
  });
  return [...new Set(found)];
}
