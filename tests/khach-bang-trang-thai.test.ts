// Row ZL-8a (ket-ban-va-nhan-tin-khach, eval E10): the browser's states against the table the owner approved. Here and not in the
// browser suite, where nothing may name a record (tests/canh-ho-so.test.ts).
import { readFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { BUYER_STATES, buyersDeclared } from "./e2e/khach-trang-thai";

it("every state of the table is measured in the browser, and no other", () => {
  const table = readFileSync("_acceptance/ket-ban-va-nhan-tin-khach/design.md", "utf8");
  const rows = [...table.matchAll(/^\| (ST-[a-z-]+) \|/gm)].map((m) => m[1]!);
  const here = new Set(Object.values(BUYER_STATES).map(({ row }) => row as string));
  expect(rows.length, "the table was not read").toBeGreaterThan(20);
  expect(
    rows.filter((row) => !here.has(row)),
    "states nobody measures",
  ).toEqual([]);
  expect([...here].filter((row) => !rows.includes(row))).toEqual([]);
});

it("a state the table gives to a screen is measured on that screen", () => {
  const table = readFileSync("_acceptance/ket-ban-va-nhan-tin-khach/design.md", "utf8");
  const PATHS = { "Hộp thư": "/inbox", "Liên hệ": "/contacts" };
  const given = [...table.matchAll(/^\| (ST-[a-z-]+) \| ([^|]+) \|/gm)].flatMap(([, row, where]) =>
    Object.entries(PATHS)
      .filter(([screen]) => where!.includes(screen))
      .map(([, path]) => `${row} ${path}`),
  );
  const here = Object.values(BUYER_STATES).map(
    ({ row, path = "/inbox" }) => `${row} ${/^\/[a-z]+/.exec(path)![0]}`,
  );
  expect(given.length, "the screens were not read").toBeGreaterThan(30);
  expect(
    given.filter((one) => !here.includes(one)),
    "states of a screen nobody measures there",
  ).toEqual([]);
});

it("what a screen declares of this row is reached there, each name once, and nothing else is named", () => {
  const read = (screen: string) => readFileSync(`design/screens/${screen}.yaml`, "utf8");
  const inContacts = [...read("contacts").matchAll(/^ +- zalo-(buyer-[a-z-]+)$/gm)].map(
    (m) => m[1],
  );
  // The last block of the inbox, under the comment that names the row.
  const [, block = ""] =
    /# The buyers of a buyer's agent.*\(row ZL-8a[^]*?design\.md\)\.\n((?: +- .*\n)+)/.exec(
      read("inbox"),
    ) ?? [];
  const inInbox = [...block.matchAll(/- ([a-z-]+)/g)].map((m) => m[1]);
  expect([inContacts.length, inInbox.length], "the names were not read").toEqual([9, 19]);
  expect(buyersDeclared("/contacts").sort(), "contacts").toEqual(inContacts.sort());
  expect(buyersDeclared("/inbox").sort(), "inbox").toEqual(inInbox.sort());
});
