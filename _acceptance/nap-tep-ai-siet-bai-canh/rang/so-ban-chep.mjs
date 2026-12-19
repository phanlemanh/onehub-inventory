// E3 of nap-tep-ai-siet-bai-canh: the copy «before the fix» committed in tests/fixtures/nhap-excel/ against the same copy
// made again by rang/ban-chep-truoc.ts on a tree at the branch base. Every case that differs is named.
//
//   node so-ban-chep.mjs <folder of the committed copy> <folder of the copy made again> <base sha>
// Exit 0 when both files are the same bytes and name the base; 1 otherwise, one line per difference.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const FILES = ["ten-nguoi-truoc-sua.json", "ten-nguoi-truoc-sua-khong-dau.json"];

function differences(file, committed, rebuilt, base) {
  const out = [];
  const want = JSON.parse(committed);
  const got = JSON.parse(rebuilt);
  if (want.base !== base) out.push(`copy not made on ${base}: ${file} ${want.base}`);
  if (got.base !== base) out.push(`copy made again not on ${base}: ${file} ${got.base}`);
  for (const key of ["part", "dictionaryWords"])
    if (JSON.stringify(want[key]) !== JSON.stringify(got[key])) out.push(`${key} differs: ${file}`);
  const inputs = [...new Set([...Object.keys(want.cases), ...Object.keys(got.cases)])];
  for (const input of inputs) {
    const [w, g] = [want.cases[input], got.cases[input]];
    if (JSON.stringify(w) !== JSON.stringify(g))
      out.push(`case differs: «${input}» committed ${JSON.stringify(w)} → made again ${JSON.stringify(g)}`);
  }
  if (out.length === 0 && committed !== rebuilt) out.push(`bytes differ: ${file}`);
  return { out, cases: inputs.length };
}

function main([committedDir, rebuiltDir, base]) {
  if (!committedDir || !rebuiltDir || !base) {
    console.error("dùng: so-ban-chep.mjs <thư mục bản đã commit> <thư mục bản dựng lại> <sha gốc>");
    return 2;
  }
  let total = 0;
  const all = [];
  for (const file of FILES) {
    const { out, cases } = differences(
      file,
      readFileSync(join(committedDir, file), "utf8"),
      readFileSync(join(rebuiltDir, file), "utf8"),
      base,
    );
    total += cases;
    all.push(...out);
  }
  for (const line of all.slice(0, 40)) console.log(line);
  console.log(`[E3] bản chép trước khi sửa dựng lại ở ${base}: ${total} ca, ${all.length} chỗ khác`);
  return all.length === 0 ? 0 : 1;
}

process.exit(main(process.argv.slice(2)));
