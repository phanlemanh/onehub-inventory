// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E9): the browser's states against the table the owner approved. Here and not in the browser
// suite, where nothing may name a record (tests/canh-ho-so.test.ts).
import { readFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { DRAWER_STATES } from "./e2e/gui-can-zalo-ngan";
import { rowOf, SENT_STATES } from "./e2e/gui-can-zalo-trang-thai";

it("every state of the table is measured in the browser, and no other", () => {
  const table = readFileSync("_acceptance/gui-can-qua-zalo-cua-san/design.md", "utf8");
  const rows = [...table.matchAll(/^\| (ST-[a-z-]+) \|/gm)].map((m) => m[1]!);
  const here = new Set(Object.keys({ ...SENT_STATES, ...DRAWER_STATES }).map(rowOf));
  expect(rows.length, "the table was not read").toBeGreaterThan(20);
  expect(
    rows.filter((row) => !here.has(row)),
    "states nobody measures",
  ).toEqual([]);
  expect([...here].filter((row) => !rows.includes(row))).toEqual([]);
});
