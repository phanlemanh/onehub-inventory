// Row chep-1-o-gui-khach, AC-6: a unit with no way to reach a person in its public fields gives the customer the very
// text it gave before. tests/fixtures/chep-1/chu-truoc.json holds the text of every unit of the sample company that may
// go, taken once by the code this row stands on, before its first change:
//   CHEP1_GHI=1 npx vitest run tests/chep-1-chu-truoc.test.ts
import { readFileSync, writeFileSync } from "node:fs";

import { expect, it } from "vitest";

import { sampleInventoryData } from "@/app/(app)/inventory-sample-data";
import { catalogAttributesOf } from "@/app/(app)/inventory-view";
import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import { customerCopies } from "@/modules/sharing";

const RECORD = "tests/fixtures/chep-1/chu-truoc.json";

it("every unit of the sample company keeps its text, letter for letter", () => {
  const data = sampleInventoryData();
  const now = Object.fromEntries(
    customerCopies(data.current, PUBLIC_UNIT_WORDS, catalogAttributesOf(data)).map((c) => [
      c.id,
      c.copyText,
    ]),
  );
  if (process.env["CHEP1_GHI"] === "1") {
    writeFileSync(RECORD, `${JSON.stringify(now, null, 2)}\n`);
    return;
  }
  const before = JSON.parse(readFileSync(RECORD, "utf8")) as Record<string, string>;
  expect(Object.keys(before).length, "the record is too small to say anything").toBeGreaterThan(10);
  expect(now, "the text of a clean unit changed").toEqual(before);
});
