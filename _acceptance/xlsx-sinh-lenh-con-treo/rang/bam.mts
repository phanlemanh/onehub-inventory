// SHA-256 of xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(N) }]) with the zip's DOS time and date fields set to zero;
// with a second argument, compare against it. fflate stamps every entry with Date.now() (lib/node.cjs, `f.mtime == null ?
// Date.now()`), so the raw bytes of two runs differ by the clock alone; the timestamp is the only field zeroed.
// npx tsx _acceptance/xlsx-sinh-lenh-con-treo/rang/bam.mts <N> [<expected sha256>]
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const { manyNumbers, xlsxOf } = await import(resolve(here, "../../../tests/fixtures/nhap-excel/xlsx-sinh.ts"));
const n = Number(process.argv[2] ?? "1600000");
const want = process.argv[3];
const t0 = Date.now();
const bytes: Uint8Array = xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(n) }]);
/** A copy of a zip whose local-header and central-directory time/date fields are zero. */
function withoutTimes(zip: Uint8Array): Uint8Array {
  const out = zip.slice();
  const v = new DataView(out.buffer);
  let entries = 0;
  for (let i = 0; i + 4 <= out.length; i += 1) {
    const sig = v.getUint32(i, true);
    if (sig === 0x04034b50) {
      v.setUint32(i + 10, 0, true); // local file header: time, date
      const size = v.getUint32(i + 18, true);
      i += 30 + v.getUint16(i + 26, true) + v.getUint16(i + 28, true) + size - 1;
      entries += 1;
    } else if (sig === 0x02014b50) {
      v.setUint32(i + 12, 0, true); // central directory: time, date
      i += 46 + v.getUint16(i + 28, true) + v.getUint16(i + 30, true) + v.getUint16(i + 32, true) - 1;
    } else if (sig === 0x06054b50) break;
  }
  if (entries === 0) throw new Error("AC-4 HONG: no zip entry found to normalise");
  return out;
}
const sha = createHash("sha256").update(withoutTimes(bytes)).digest("hex");
console.log(`N=${n} · ${bytes.length} byte · sha256 ${sha} · ${Date.now() - t0} ms · node ${process.version}`);
if (want && sha !== want) {
  console.error(`AC-4 HONG: sha256 ${sha} differs from the hash before the fix ${want}`);
  process.exit(1);
}
if (want) console.log("AC-4 ok: the bytes match the hash taken before the fix");
