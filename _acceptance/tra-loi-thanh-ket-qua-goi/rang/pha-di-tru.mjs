// Breaks one rule of the database where it is defined LAST: a later migration may write a function, a read rule or a
// grant again, and a break of the older text would leave the suite green. From the root of the repository:
//   node …/rang/pha-di-tru.mjs tim  <ham|luat|quyen> <name>
//   node …/rang/pha-di-tru.mjs pha  <ham|luat|quyen> <name> --tu <text> --thanh <text>    then  … tra
//   node …/rang/pha-di-tru.mjs sql  <ham|luat> <name> --tu <text> --thanh <text> --vao <folder>
// `pha` edits the migration and `tra` puts its bytes back. `sql` is for a database already built, as the browser runs use:
// pha.sql breaks it, tra.sql restores the very text of the last migration. <name> is «app.f» for a function, the policy for
// a rule, «update owner_reply_records» for a grant.
// Exit: 0 done, 1 refused: not there, dropped since, or the text to replace does not stand in it exactly once.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const MIGRATIONS = "db/migrations";
const KEPT = ".acceptance-runs/tra-loi-thanh-ket-qua-goi/pha-di-tru.json";

const refuse = (why) => {
  throw new Error(`refused: ${why}`);
};

/** The statements of a file, comments and quoted text passed over: where each begins and ends, its semicolon in. */
export function statements(sql) {
  const out = [];
  const token = /--[^\n]*|\/\*[\s\S]*?\*\/|'(?:[^']|'')*'|"[^"]*"|\$(\w*)\$[\s\S]*?\$\1\$|;/g;
  let from = 0;
  const push = (to) => {
    const lead = /^(?:\s+|--[^\n]*\n|\/\*[\s\S]*?\*\/)*/.exec(sql.slice(from, to))[0].length;
    if (from + lead < to) out.push({ at: from + lead, end: to, text: sql.slice(from + lead, to) });
    from = to;
  };
  for (const m of sql.matchAll(token)) if (m[0] === ";") push(m.index + 1);
  if (sql.slice(from).trim()) push(sql.length);
  return out;
}

const escape = (s) => s.replace(/[\\^$.*+?()[\]{}|]/g, "\\$&");

/** What defines a thing, and what takes it away. */
function shapes(kind, name) {
  const n = escape(name);
  if (kind === "ham")
    return {
      makes: new RegExp(`^create\\s+(?:or\\s+replace\\s+)?function\\s+${n}\\s*\\(`, "i"),
      drops: new RegExp(`^drop\\s+function\\s+(?:if\\s+exists\\s+)?${n}(?![\\w.])`, "i"),
    };
  if (kind === "luat")
    return {
      makes: new RegExp(`^(?:create|alter)\\s+policy\\s+${n}\\s+on\\s`, "i"),
      drops: new RegExp(`^drop\\s+policy\\s+(?:if\\s+exists\\s+)?${n}\\s+on\\s`, "i"),
    };
  if (kind !== "quyen") refuse(`no such kind: ${kind}`);
  const [right, table] = name.split(/\s+/);
  if (!table) refuse("a grant is named by its right and its table: «update owner_reply_records»");
  const of = (verb) =>
    new RegExp(
      `^${verb}\\s+(?=[^;]*?\\b(?:${escape(right)}|all)\\b[^;]*?\\son\\s)[^;]*?\\son\\s+(?:table\\s+)?[^;]*?(?<![\\w.])${escape(table)}(?!\\w)[^;]*?\\s${verb === "grant" ? "to" : "from"}\\s`,
      "i",
    );
  return { makes: of("grant"), drops: of("revoke") };
}

/** The last word of the migrations on it. */
export function lastOf(kind, name, folder = MIGRATIONS) {
  const { makes, drops } = shapes(kind, name);
  let last;
  for (const file of readdirSync(folder)
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    const path = join(folder, file);
    const sql = readFileSync(path, "utf8");
    for (const s of statements(sql))
      if (makes.test(s.text) || drops.test(s.text))
        last = { ...s, path, sql, dropped: !makes.test(s.text) };
  }
  if (!last) refuse(`no migration defines ${kind} ${name}`);
  if (last.dropped) refuse(`${kind} ${name} is taken away last, in ${last.path}`);
  return last;
}

/** Its statement with the text replaced, once. */
export function broken(found, from, to) {
  if (!from || to === undefined || from === to) refuse("--tu and --thanh are needed, and differ");
  const times = found.text.split(from).length - 1;
  if (times !== 1)
    refuse(`the text to replace stands ${times} times in its last definition, ${found.path}`);
  return found.text.replace(from, () => to);
}

function main([verb, kind, name, ...rest]) {
  const value = (flag) => {
    const i = rest.indexOf(flag);
    return i < 0 ? undefined : rest[i + 1];
  };
  if (verb === "tra") {
    if (!existsSync(KEPT)) refuse("nothing is broken");
    const kept = JSON.parse(readFileSync(KEPT, "utf8"));
    if (readFileSync(kept.path, "utf8") !== kept.after)
      refuse(`${kept.path} changed since the break; its text before is in ${KEPT}`);
    writeFileSync(kept.path, kept.before);
    rmSync(KEPT);
    return console.log(`restored: ${kept.path}`);
  }
  if (!["tim", "pha", "sql"].includes(verb) || !kind || !name) refuse("tim, pha, tra or sql");
  const found = lastOf(kind, name);
  const line = found.sql.slice(0, found.at).split("\n").length;
  if (verb === "tim") return console.log(`${found.path}:${line}\n${found.text}`);
  const text = broken(found, value("--tu"), value("--thanh"));
  if (verb === "pha") {
    if (existsSync(KEPT)) refuse("something is broken already: run «tra» first");
    const after = found.sql.slice(0, found.at) + text + found.sql.slice(found.end);
    mkdirSync(dirname(KEPT), { recursive: true });
    writeFileSync(KEPT, JSON.stringify({ path: found.path, before: found.sql, after }));
    writeFileSync(found.path, after);
    return console.log(`broken: ${found.path}:${line}`);
  }
  if (kind === "quyen") refuse("a grant adds to the ones before it: break it in the file, with «pha»");
  if (/^alter/i.test(found.text)) refuse(`${name} is altered last: break it in the file, with «pha»`);
  const folder = value("--vao") ?? refuse("--vao is needed");
  const again = (body) => {
    if (kind === "ham")
      return body.replace(/^create\s+(?:or\s+replace\s+)?function/i, "create or replace function");
    const table = /\son\s+([\w.]+)/i.exec(body)[1];
    return `drop policy ${name} on ${table};\n${body}`;
  };
  mkdirSync(folder, { recursive: true });
  writeFileSync(join(folder, "pha.sql"), `${again(text)}\n`);
  writeFileSync(join(folder, "tra.sql"), `${again(found.text)}\n`);
  console.log(`written from ${found.path}:${line}: pha.sql, tra.sql`);
}

if (process.argv[1]?.endsWith("pha-di-tru.mjs"))
  try {
    main(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
