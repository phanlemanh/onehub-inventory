// Row ZL-8 (gui-can-qua-zalo-cua-san, eval E9): the browser's states against the table the owner approved. Here and not in the browser
// suite, where nothing may name a record (tests/canh-ho-so.test.ts).
import { readdirSync, readFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { BY_KEYS, DRAWER_STATES } from "./e2e/gui-can-zalo-ngan";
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

it("every form of the relation the table names has a state of its own", () => {
  const table = readFileSync("_acceptance/gui-can-qua-zalo-cua-san/design.md", "utf8");
  const named = /Khối quan hệ của ZL-8a, nguyên câu và nút: ([^;]+);/.exec(table)?.[1];
  expect(named, "the table names none").toBeDefined();
  const ROW = "ST-inventory-zalo-relation";
  const drawn = Object.keys(DRAWER_STATES).filter((name) => rowOf(name) === ROW);
  // The first of them is the state without a second name.
  expect(
    drawn.map((name) => name.split(" · ")[1] ?? "chưa là bạn").toSorted(),
    "a form of the relation is drawn by no state",
  ).toEqual(named!.split(", ").toSorted());
});

it("the jobs done by the keyboard are the ones the contract names", () => {
  const contract = readFileSync("_acceptance/gui-can-qua-zalo-cua-san/contract.md", "utf8");
  const named = /; ([^;]+) làm trọn bằng bàn phím;/.exec(contract)?.[1];
  expect(named, "the contract names none").toBeDefined();
  expect(BY_KEYS, "a job the contract names is done by no test").toEqual(named!.split(", "));
});

/** The names in one list of a screen's declaration, whichever way YAML writes the list. */
const declared = (id: string, key: "nut" | "states"): string[] => {
  const yaml = readFileSync(`design/screens/${id}.yaml`, "utf8").replace(/^\s*#.*$/gm, "");
  const list = new RegExp(`^${key}:([^]*?)(?=^\\w|$(?![^]))`, "m").exec(yaml)?.[1] ?? "";
  return [...(list.match(/[A-Za-z][\w-]*/g) ?? [])];
};

it("every screen with a button that sends units declares it (decision 0030)", () => {
  /** Where the right to send is asked, and the screen that draws the button. */
  const DRAWN_ON: Record<string, string> = {
    "src/modules/messaging/ui/send/send-to-customers.tsx": "inventory",
    "src/modules/messaging/ui/inbox/entry.tsx": "inbox",
    "src/modules/messaging/ui/sent/card-lines.tsx": "sent",
  };
  const asking = readdirSync("src", { recursive: true, encoding: "utf8" })
    .map((file) => `src/${file}`)
    .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
    .filter(
      (file) =>
        readFileSync(file, "utf8").includes('ermitted("sendListings"') ||
        readFileSync(file, "utf8").includes('ermitted()("sendListings"'),
    );
  expect(asking.toSorted(), "a button of a screen this test does not know").toEqual(
    Object.keys(DRAWN_ON).toSorted(),
  );
  expect(
    Object.values(DRAWN_ON).filter((id) => !declared(id, "nut").includes("sendListings")),
    "screens that send units and do not say so",
  ).toEqual([]);
  expect(declared("inventory", "nut"), "the drawer saves a new buyer").toContain("createContact");
});

it("every state of the table is declared by its screen", () => {
  const table = readFileSync("_acceptance/gui-can-qua-zalo-cua-san/design.md", "utf8");
  const rows = [...table.matchAll(/^\| ST-(inventory-zalo|sent)-([a-z-]+) \| ([a-z-]+) \|/gm)];
  expect(rows.length, "the table was not read").toBe(29);
  expect(rows.length, "a row of a screen this test does not know").toBe(
    [...table.matchAll(/^\| ST-/gm)].length,
  );
  expect(declared("inventory", "states"), "the declaration was not read").toContain("zalo-friend");
  expect(
    rows
      .map(([, of, state, screen]) => [screen!, of === "sent" ? state! : `gui-zalo-${state}`])
      .filter(([screen, state]) => !declared(screen!, "states").includes(state!)),
    "states the screen does not declare",
  ).toEqual([]);
});
