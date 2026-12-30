// Row ZL-7, AC-1 (SP-4): what of a unit may go to a customer is decided in one place, the sharing module, and the chat only asks its
// door. A card put together here out of the unit's own fields would be a second rule, and the two would drift apart.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

import { PUBLIC_UNIT_FIELDS } from "@/modules/sharing";

const filesOf = (dir: string): string[] =>
  readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => /\.tsx?$/.test(file) && !/\.(test|spec)\.tsx?$/.test(file))
    .map((file) => join(dir, file));
/** The code of a file without its comments. */
const code = (file: string) =>
  readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm, "$1");

const SHARING = "src/modules/sharing/";
/** Where the messages are put together on the server; its screens show the price of a unit to the person alone. */
const chat = filesOf("src/modules/messaging").filter((file) => !file.includes("/ui/"));

it("one file lists what may go to a customer, and one builds its text", () => {
  const all = filesOf("src");
  const defines = (what: RegExp) => all.filter((file) => what.test(code(file)));
  expect(defines(/\bPUBLIC_UNIT_FIELDS\s*(:[^=]+)?=/), "second redaction rule").toEqual([
    `${SHARING}public-unit.ts`,
  ]);
  expect(defines(/\bfunction publicUnitText\b/), "second redaction rule").toEqual([
    `${SHARING}public-unit.ts`,
  ]);
});

it("the chat builds no text of a unit: it reads none of the fields, and asks the card of sharing", () => {
  const fields = [
    ...PUBLIC_UNIT_FIELDS,
    ...["listPrice", "bedroomsTotal", "buildingName", "subdivisionName", "floor", "unitNumber"],
  ].filter((field) => !["price", "building", "project"].includes(field));
  const reads = chat.flatMap((file) =>
    fields
      .filter((field) => new RegExp(`\\b${field}\\b`).test(code(file)))
      .map((field) => `${file}: ${field}`),
  );
  // The number and the price beside the unit, which the inbox shows the person who keeps it.
  expect(reads, "second redaction rule").toEqual([
    "src/modules/messaging/on-line.ts: listPrice",
    "src/modules/messaging/on-line.ts: unitNumber",
    // Row ZL-6: the price an owner states is held against the one of the unit, and recorded. Neither builds words for a customer.
    "src/modules/messaging/reply/judge.ts: listPrice",
    "src/modules/messaging/reply/record.ts: listPrice",
  ]);
  expect(chat.filter((file) => /\bunitCard\(/.test(code(file)))).toEqual([
    "src/modules/messaging/card-store.ts",
  ]);
  for (const file of chat) expect(code(file), file).not.toMatch(/@\/modules\/sharing\/(?!server")/);
});
