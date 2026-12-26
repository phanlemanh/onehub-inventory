// Row ZL-6: a break of a database rule lands where the rule is defined last, or says it could not.
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

import { beforeEach, describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const TOOL = resolve("_acceptance/tra-loi-thanh-ket-qua-goi/rang/pha-di-tru.mjs");
const FIRST = `-- create policy notes_read on notes: only told of here
create function app.mine(p uuid) returns boolean language sql as $$ select p = app.me(); $$;
create policy notes_read on notes for select using (app.mine(owner));
grant select, insert on notes, labels to web;
grant update (body) on notes to web;
`;
const LATER = `create or replace function app.mine(p uuid) returns boolean language sql as $$ select p = app.me() and app.on(); $$;
drop policy notes_read on notes;
create policy notes_read on notes for select using (app.mine(owner) or app.lead());
grant update (body, title) on notes to web;
`;

let dir = "";
const run = (...args: string[]) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [TOOL, ...args], {
    cwd: dir,
    encoding: "utf8",
  });
  return { status, said: stdout + stderr };
};
const at = (file: string) => join(dir, "db/migrations", file);
const read = (file: string) => readFileSync(at(file), "utf8");

beforeEach(() => {
  dir = tempDir("pha-di-tru-");
  mkdirSync(join(dir, "db/migrations"), { recursive: true });
  writeFileSync(at("001_a.sql"), FIRST);
  writeFileSync(at("002_b.sql"), LATER);
});

describe("a break of a rule of the database", () => {
  it.each([
    ["ham", "app.mine", "and app.on()", ""],
    ["luat", "notes_read", "app.mine(owner) or", "true or"],
    ["quyen", "update notes", "body, title", "body, title, owner"],
  ])("lands in the last migration that defines it, and is put back whole: %s", (...rule) => {
    const [kind, name, from, to] = rule;
    expect(run("pha", kind, name, "--tu", from, "--thanh", to).said).toContain("002_b.sql");
    expect(read("001_a.sql")).toBe(FIRST);
    expect(read("002_b.sql")).toBe(LATER.replace(from, to));
    expect(run("tra").status).toBe(0);
    expect(read("002_b.sql")).toBe(LATER);
  });

  it.each([
    ["the text is only in the older one", "quyen", "update notes", "(body) on"],
    ["the text stands twice", "ham", "app.mine", "app."],
    ["nothing defines it", "luat", "notes_write", "using"],
  ])("is refused when %s", (_why, kind, name, from) => {
    const { status, said } = run("pha", kind, name, "--tu", from, "--thanh", "x");
    expect(status, said).toBe(1);
    expect(said).toContain("refused");
    expect(read("001_a.sql") + read("002_b.sql")).toBe(FIRST + LATER);
  });

  it("is refused when the rule was taken away since", () => {
    writeFileSync(
      at("003_c.sql"),
      "drop policy if exists notes_read on notes;\nrevoke update on notes from web;\n",
    );
    for (const [kind, name] of [
      ["luat", "notes_read"],
      ["quyen", "update notes"],
    ] as const)
      expect(run("tim", kind, name)).toMatchObject({ status: 1 });
  });

  it.each([
    [
      "a block makes it by a name put together",
      ["luat", "labels_read"],
      "foreach t in array array['labels'] loop execute format('create policy %I on %I for select using (true)', t || '_read', t); end loop;",
    ],
    [
      "a later block may have written it again",
      ["luat", "notes_read"],
      "execute format('drop policy %I on notes', 'notes_read');",
    ],
    [
      "a later block may have taken the grant away",
      ["quyen", "update notes"],
      "execute format('revoke all on notes from %I', 'web');",
    ],
  ])("is refused, with the block named, when %s", (_why, rule, body) => {
    writeFileSync(at("003_c.sql"), `\ndo $$\ndeclare t text;\nbegin ${body} end $$;\n`);
    const { status, said } = run("tim", ...rule);
    expect(status, said).toBe(1);
    expect(said).toMatch(/«do … execute» block .*003_c\.sql:2/);
  });

  it("is refused when two functions of the name stand, and not when one took the place of the other", () => {
    const wider = `create function app.mine(p uuid, q text default 'a, b') returns boolean language sql as $$ select true $$;\n`;
    writeFileSync(at("003_c.sql"), wider);
    const { status, said } = run("tim", "ham", "app.mine");
    expect(status, said).toBe(1);
    expect(said).toContain("2 functions are called app.mine: (uuid), (uuid, text)");
    writeFileSync(at("003_c.sql"), `drop function app.mine(uuid);\n${wider}`);
    expect(run("tim", "ham", "app.mine").status).toBe(0);
  });

  it("gives a database already built the last text back", () => {
    const args = ["--tu", "or app.lead()", "--thanh", "or true", "--vao", "out"];
    expect(run("sql", "luat", "notes_read", ...args).status).toBe(0);
    const made = (rule: string) =>
      `drop policy notes_read on notes;\ncreate policy notes_read on notes for select using (${rule});\n`;
    expect(readFileSync(join(dir, "out/pha.sql"), "utf8")).toBe(made("app.mine(owner) or true"));
    expect(readFileSync(join(dir, "out/tra.sql"), "utf8")).toBe(
      made("app.mine(owner) or app.lead()"),
    );
  });

  it("finds every rule of this row in the migrations of the repository", () => {
    cpSync("db/migrations", join(dir, "db/migrations"), { recursive: true });
    for (const rule of [
      ["ham", "app.owner_has_unit_elsewhere"],
      ["ham", "app.reply_names_to_hide"],
      ["ham", "app.conversation_units"],
      ["luat", "owner_reply_records_read_by_permission"],
      ["quyen", "update owner_reply_records"],
    ])
      expect(run("tim", ...rule).status, rule.join(" ")).toBe(0);
    // These are made in a block, for five tables at once.
    for (const verb of ["read", "insert", "update"])
      expect(run("tim", "luat", `owner_reply_records_${verb}`).said).toContain("085_");
  });
});
