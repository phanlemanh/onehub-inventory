// Turns the hand-typed nguon.csv into o-nhieu-nghia.xlsx, once: npx tsx tests/fixtures/nhap-excel/o-nhieu-nghia/tao.ts
// The script copies cells as they are, a line break inside a quoted cell too; how each cell should split is written by
// hand in dap-an.json.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { readCsv } from "@/modules/imports";

import { xlsxOf } from "../xlsx-sinh";

const HERE = dirname(fileURLToPath(import.meta.url));
const rows = readCsv(readFileSync(join(HERE, "nguon.csv"), "utf8"));

writeFileSync(join(HERE, "o-nhieu-nghia.xlsx"), xlsxOf([{ name: "Bảng hàng", rows }]));
