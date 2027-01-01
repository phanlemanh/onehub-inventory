// Which statement of a migration a break is cut into, and whether a later migration replaced it. A break of a body that no longer
// runs changes nothing: its words are still in the file, so asking for them alone lets it pass as good. The same file serves the
// next row's break table. Read by name: two functions of one name with other arguments count as one, which errs on the safe side.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const DIR = "db/migrations";
const HEAD =
  /^[ \t]*(create|drop|alter)\s+(?:or\s+replace\s+)?(?:constraint\s+)?(function|policy|trigger)\s+(?:if\s+exists\s+)?([\w.]+)/gim;
/** What an `alter policy` says anew: the condition itself, not whom it is for or what it is called. */
const CONDITION = /\s(using|with\s+check)\s*\(/i;
const TABLE = /\son\s+(?:public\.)?(\w+)/i;

/**
 * Every function, row rule and trigger a migration makes or drops, and every row rule whose condition it writes again: its name,
 * where it starts and where it ends.
 */
function statements(text) {
  return [...text.matchAll(HEAD)].flatMap((head) => {
    const [, verb, kind, name] = head;
    const rest = text.slice(head.index);
    const isBody = kind.toLowerCase() === "function" && verb.toLowerCase() === "create";
    const quote = isBody && /\sas\s+(\$\w*\$)/i.exec(rest);
    const from = quote
      ? rest.indexOf(quote[1], quote.index + quote[0].length) + quote[1].length
      : 0;
    const end = head.index + rest.indexOf(";", from) + 1;
    if (verb.toLowerCase() === "alter") {
      if (kind.toLowerCase() !== "policy" || !CONDITION.test(text.slice(head.index, end))) return [];
    }
    // A rule or a trigger is known by its table as well.
    const on = kind.toLowerCase() === "function" ? "" : ` on ${TABLE.exec(rest)?.[1] ?? "?"}`;
    return {
      verb: verb.toLowerCase(),
      name: `${kind.toLowerCase()} ${name}${on}`,
      start: head.index,
      end,
    };
  });
}

/** `migrations`: `[file, text]` in the order they run. What the place [at, at + length) of `file` belongs to and a later file remade. */
export function remade(migrations, file, at, length) {
  const order = migrations.map(([name]) => name);
  const mine = order.indexOf(file);
  const said = [];
  const own = statements(migrations[mine][1]);
  for (const cut of own.filter((s) => s.verb !== "drop" && s.start < at + length && at < s.end)) {
    const again = own.find((s) => s.name === cut.name && s.start > cut.start);
    const later = migrations
      .slice(mine + 1)
      .findLast(([, text]) => statements(text).some((s) => s.name === cut.name));
    if (later)
      said.push(
        `${cut.name} is made again by ${later[0]}: the break is cut into a body that no longer runs`,
      );
    else if (again)
      said.push(
        `${cut.name} is made again further down in ${file}: the break is cut into a body that no longer runs`,
      );
  }
  return said;
}

/** The migrations of a tree, as `remade` takes them. */
export const migrationsOf = (root) =>
  readdirSync(join(root, DIR))
    .filter((file) => file.endsWith(".sql"))
    .sort()
    .map((file) => [`${DIR}/${file}`, readFileSync(join(root, DIR, file), "utf8")]);

const FN = (body) =>
  `create function app.f(p uuid) returns int\n  language sql as $f$ select ${body}; $f$;\n`;
/** Written by hand, asked at every `vua`: `[what the later file says, the words the break looks for, whether the break is dead]`. */
const KNOWN = [
  [FN("2").replace("create", "create or replace"), "select 1", true],
  ["drop function app.f(uuid);", "select 1", true],
  [FN("2").replace("app.f(", "app.f_two("), "select 1", false],
  ["-- create or replace function app.f(p uuid)", "select 1", false],
  ["select app.f(null);", "select 1", false],
  [FN("2").replace("create", "create or replace"), "using (true)", false],
  ["drop policy r on t;\ncreate policy r on t using (false);", "using (true)", true],
  ["create policy r on u using (false);", "using (true)", false],
  ["alter policy r on t using (false);", "using (true)", true],
  ["alter policy r on t\n  with check (false);", "using (true)", true],
  ["alter policy r on u using (false);", "using (true)", false],
  ["alter policy r on t to v;", "using (true)", false],
  ["alter policy r on t rename to q;", "using (true)", false],
  ["alter function app.f(uuid) security definer;", "select 1", false],
  [FN("2").replace("create", "create or replace"), "grant select on t to v", false],
];
/** The known cases this file reads wrongly: none, or it can no longer be trusted. */
export const misjudged = () =>
  KNOWN.filter(([later, words, dead]) => {
    const first = `${FN("1")}create policy r on t using (true);\ngrant select on t to v;\n`;
    const files = [
      ["1.sql", first],
      ["2.sql", later],
    ];
    return remade(files, "1.sql", first.indexOf(words), words.length).length > 0 !== dead;
  }).map(([later, words]) => `«${words}» before «${later.split("\n")[0]}»`);
