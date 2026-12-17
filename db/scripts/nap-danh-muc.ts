// Row NT-G (thap-tang-danh-muc-bang-hang): loads one catalog-source v1 file (docs/contracts/catalog-source/v1.schema.json)
// into the shared catalog — projects, complexes, rows (dãy) and low-rise units, with their original codes. Connects as
// the table owner, like nap-mau-dev.ts, because the API role only reads the shared catalog (accepted by name at the scope
// gate, Hỏi-5, SP-1); it writes only the five shared catalog tables. Adds only: an item already stored with other values,
// or not active, refuses the whole file. Prints how many rows it added, never the content of a unit.
//
//   DB_PORT=5587 npx tsx db/scripts/nap-danh-muc.ts <tệp.json> <cơ sở dữ liệu>
import { readFileSync } from "node:fs";

import pg from "pg";

import { loadCatalogSource } from "../../src/modules/catalog/load-source";

async function main(): Promise<number> {
  const [file, db] = process.argv.slice(2);
  if (!file || !db || !/^[a-z0-9_]+$/.test(db)) {
    console.error("cách dùng: nap-danh-muc.ts <tệp.json> <cơ sở dữ liệu> (chữ thường, số, _)");
    return 2;
  }
  let json: unknown;
  try {
    json = JSON.parse(readFileSync(file, "utf8"));
  } catch (err) {
    console.error(
      `nap-danh-muc: không đọc được tệp: ${err instanceof Error ? err.message : String(err)}`,
    );
    return 1;
  }
  const port = process.env["DB_PORT"] ?? "5560";
  const owner = new pg.Client({
    connectionString: `postgres://postgres:local-only@127.0.0.1:${port}/${db}`,
  });
  await owner.connect();
  try {
    const r = await loadCatalogSource(owner, json);
    if (!r.ok) {
      console.error("nap-danh-muc: từ chối cả tệp, không ghi dòng nào:");
      for (const e of r.errors) console.error(`  ${e}`);
      return 1;
    }
    console.log(`nút: ${r.counts.nodes}`);
    console.log(`dãy: ${r.counts.buildings}`);
    console.log(`căn: ${r.counts.units}`);
    console.log(`mã gốc: ${r.counts.aliases}`);
    return 0;
  } finally {
    await owner.end();
  }
}

main().then(
  (code) => process.exit(code),
  (err) => {
    console.error("nap-danh-muc:", err instanceof Error ? err.message : err);
    process.exit(1);
  },
);
