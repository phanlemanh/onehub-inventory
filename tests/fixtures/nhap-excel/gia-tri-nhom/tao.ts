// Turns the hand-typed nguon.csv into phap-ly-hoan-thien.xlsx, once: npx tsx tests/fixtures/nhap-excel/gia-tri-nhom/tao.ts
// The script copies cells as they are; what each group should read as is written by hand in dap-an.json.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { xlsxOf } from "../xlsx-sinh";

const HERE = dirname(fileURLToPath(import.meta.url));
const rows = readFileSync(join(HERE, "nguon.csv"), "utf8")
  .trimEnd()
  .split("\n")
  .map((line) => line.slice(1, -1).split('","'));

writeFileSync(join(HERE, "phap-ly-hoan-thien.xlsx"), xlsxOf([{ name: "Bảng hàng", rows }]));
