// Row ZL-5 (nhan-chu-nha-tu-hom-nay, E11): the browser cases against the table the owner approved. Here and not in the browser suite,
// where nothing may name a record (tests/canh-ho-so.test.ts).
import { readFileSync } from "node:fs";

import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { ROWS } from "./e2e/nhan-chu-nha-trang-thai";

it("every row of the approved table has a case, and no case is of another table", () => {
  const design = readFileSync("_acceptance/nhan-chu-nha-tu-hom-nay/design.md", "utf8");
  const table = design.split("<!-- <<<UX-STATE-TABLE -->")[1]!;
  const rows = table.split("<!-- UX-STATE-TABLE>>> -->")[0]!.match(/ST-[a-z-]+(?= \|)/g)!;
  expect(rows.length).toBeGreaterThan(30);
  expect([...ROWS].toSorted()).toEqual([...new Set(rows)].toSorted());
});
