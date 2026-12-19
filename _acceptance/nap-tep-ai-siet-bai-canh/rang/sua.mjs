// One break of the grading bench of nap-tep-ai-siet-bai-canh, applied to a file of a throwaway tree copy (never the
// repository's own tree). Each old text must occur exactly once, so a break that no longer finds its place stops the
// bench instead of running an unbroken copy.
//
//   node sua.mjs <file> <old> <new> [<old> <new>…]     replace each old text, found exactly once, by the new one
//   node sua.mjs --xoa-khoi <file> <first line> <last line>
//                                                      delete the block of whole lines from the first line that is
//                                                      exactly <first line> to the next line that is exactly <last line>
// Exit 0 when applied; 1 with «ca phá không đặt được: <file> …» otherwise.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

function fail(file, what) {
  console.error(`ca phá không đặt được: ${file} ${what}`);
  return 1;
}

function replaceEach(file, pairs) {
  if (pairs.length === 0 || pairs.length % 2 !== 0) return fail(file, "(cặp cũ/mới lẻ)");
  let text = readFileSync(file, "utf8");
  for (let i = 0; i < pairs.length; i += 2) {
    const [old, next] = [pairs[i], pairs[i + 1]];
    const found = text.split(old).length - 1;
    if (found !== 1) return fail(file, `«${old}» gặp ${found} lần`);
    text = text.replace(old, () => next);
  }
  writeFileSync(file, text);
  return 0;
}

function deleteBlock(file, first, last) {
  const lines = readFileSync(file, "utf8").split("\n");
  const from = lines.indexOf(first);
  if (from === -1 || lines.indexOf(first, from + 1) !== -1)
    return fail(file, `dòng đầu «${first}» không gặp đúng một lần`);
  const to = lines.indexOf(last, from);
  if (to === -1) return fail(file, `dòng cuối «${last}» không gặp sau dòng đầu`);
  writeFileSync(file, [...lines.slice(0, from), ...lines.slice(to + 1)].join("\n"));
  return 0;
}

function main(argv) {
  const block = argv[0] === "--xoa-khoi";
  const [file, ...rest] = block ? argv.slice(1) : argv;
  if (!file || !existsSync(file)) return fail(file ?? "(không có tệp)", "(tệp không có)");
  if (block) return rest.length === 2 ? deleteBlock(file, rest[0], rest[1]) : fail(file, "(cần dòng đầu và dòng cuối)");
  return replaceEach(file, rest);
}

process.exit(main(process.argv.slice(2)));
