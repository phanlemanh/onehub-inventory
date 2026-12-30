// No SQL of the product reads a column the API role may not read (row ZL-8a, migration 083). Such a read is refused only when it runs,
// and git merges it without a word: this finds it before that.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { closedReads } from "./support/cot-da-dong";

const ROOT = join(__dirname, "..");

describe("cot da dong", () => {
  it("no file of the product or its services reads one", () => {
    const files = execFileSync(
      "git",
      ["ls-files", "-co", "--exclude-standard", "src", "services"],
      {
        cwd: ROOT,
        encoding: "utf8",
      },
    )
      .split("\n")
      .filter((file) => /\.(ts|tsx|mjs|js)$/.test(file) && !/\.test\.|\/generated\//.test(file));
    const holding = files
      .map((file) => ({ file, code: readFileSync(join(ROOT, file), "utf8") }))
      .filter(({ code }) =>
        /\b(conversations|conversation_entries|messaging_relations)\b/.test(code),
      );
    expect(holding.length, "the search is blind").toBeGreaterThan(3);
    expect(
      holding.flatMap(({ file, code }) => closedReads(file, code).map((at) => `${file}:${at}`)),
    ).toEqual([]);
  });

  it.each([
    [
      "under the short name of the table",
      "`select v.last_in_seq from conversations v where v.id = $1`",
      ["1: conversations.last_in_seq"],
    ],
    [
      "under its whole name, as the row before read it",
      "`select id from conversations where contact_id = $1 order by last_entry_at desc`",
      ["1: conversations.last_entry_at"],
    ],
    [
      "in a list of columns kept apart",
      "const C = `v.id, v.assigned_to`;\nconst Q = `select ${C} from conversations v`;",
      ["1: conversations.assigned_to"],
    ],
    [
      "in a condition",
      "`select r.id from messaging_relations r where r.invited_by = $1`",
      ["1: messaging_relations.invited_by"],
    ],
    ["with every column at once", "`select v.* from conversations v`", ["1: conversations.*"]],
    [
      "compared in a condition, without the table's name",
      "`select id from conversations where assigned_to = $1`",
      ["1: conversations.assigned_to"],
    ],
    [
      "in the condition of an update, beside a column that is only written",
      "`update conversations set assignment = $1, contact_id = $2 where status = 'open'`",
      ["1: conversations.status"],
    ],
    [
      "in what a write is made of",
      "`update conversations set assignment = coalesce($1, assigned_by)`",
      ["1: conversations.assigned_by"],
    ],
    [
      "in the condition of a delete",
      "`delete from messaging_relations where invited_by = $1`",
      ["1: messaging_relations.invited_by"],
    ],
    [
      "in what a write gives back",
      "`update conversations set a = 1 returning *`",
      ["1: conversations.*"],
    ],
    [
      "with every column after another",
      "`select id, * from conversations`",
      ["1: conversations.*"],
    ],
    [
      "with every column of a table joined later",
      "`select * from messaging_channels c join conversations v on v.channel_id = c.id`",
      ["1: conversations.*"],
    ],
    ["in a whole row", "`select to_jsonb(v) from conversations v`", ["1: conversations.*"]],
    [
      "in the rows put together",
      "`select json_agg(v order by v.id) from conversations v`",
      ["1: conversations.*"],
    ],
    ["as a row itself", "`select v from conversations v`", ["1: conversations.*"]],
    [
      "of a table after a comma",
      "`select v.status from messaging_channels c, conversations v where v.channel_id = c.id`",
      ["1: conversations.status"],
    ],
    [
      "of a table joined to one that has no other name",
      "`select v.status from messaging_channels join conversations v on true`",
      ["1: conversations.status"],
    ],
    [
      "in a question inside another",
      "`select (select status from conversations where id = s.conversation_id) from conversation_sides s`",
      ["1: conversations.status"],
    ],
    [
      "in capitals and quotation marks",
      '`SELECT v."status" FROM "conversations" v`',
      ["1: conversations.status"],
    ],
  ])("finds it %s", (_, code, found) => {
    expect(closedReads("a.ts", code)).toEqual(found);
  });

  it("leaves alone the same column of a side, a right that stayed, and a word in a sentence", () => {
    for (const code of [
      "`select s.last_entry_at, s.status from conversation_sides s join conversations v on v.id = s.conversation_id`",
      "`select status, last_in_seq from conversation_sides`",
      "`select v.contact_id, v.phone_changed_at from conversations v`",
      "`select count(*) from conversations v where v.id = any ($1)`",
      "`insert into conversations (status, contact_id) values ('open', $1)`",
      "`update conversations set status = 'open', assignment = null where id = $1`",
      "`select id from conversations where note = 'status'`",
      '"the status of the conversations"',
    ])
      expect(closedReads("a.ts", code), code).toEqual([]);
  });
});
