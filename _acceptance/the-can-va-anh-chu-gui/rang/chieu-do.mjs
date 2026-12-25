// What evals.yaml promises to be red, and which break asks for it with which words: `pha.mjs vua` misses none, and `pha.mjs bang`
// writes them down (../chieu-do.md).
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { BROWSER_BREAKS } from "./pha-bang-trinh-duyet.ts";
import { BREAKS } from "./pha-bang.mjs";
import { STATE_BREAKS } from "./pha-bang-trang-thai.mjs";

const STATES = "tests/e2e/the-can-anh.spec.ts";
const TRIED = "tests/the-can-anh-thu-that.test.ts";
/** Its `breaks`: every rule of the log broken once, with the words it has to say. */
const READER = "_acceptance/the-can-va-anh-chu-gui/rang/doc-thu-that.mjs";

/** Every break, with where it is run. */
const everyBreak = () => [
  ...BREAKS.map(({ of, name, want, check }) => ({ of, name, want, seen: check[0] })),
  ...Object.entries(BROWSER_BREAKS).map(([name, { want, of }]) => ({
    of: name.split(" ")[0],
    name: name.slice(name.indexOf(" ") + 1),
    want,
    seen: `tests/e2e-db/the-can-anh-${of}.ts`,
  })),
  ...STATE_BREAKS.map(({ of, name, want }) => ({ of, name, want, seen: STATES })),
];
/** The words evals.yaml promises under «Chiều đỏ», and what asks for them. E10 reads a log: its red side is a test of its own. */
export function promises(root) {
  const text = readFileSync(join(root, "_acceptance/the-can-va-anh-chu-gui/evals.yaml"), "utf8");
  const read = readFileSync(join(root, READER), "utf8");
  return text
    .split(/^ {2}- id: /m)
    .slice(1)
    .flatMap((part) => {
      const id = part.split("\n")[0].trim();
      const red = part.split("Chiều đỏ:")[1]?.split("\n")[0] ?? "";
      return [...new Set([...red.matchAll(/«([^»]+)»/g)].map(([, said]) => said))]
        .filter((said) => /^[a-z]/.test(said))
        .map((words) => ({
          id,
          words,
          by:
            id === "E10"
              ? read.includes(`${words}`)
                ? [{ name: "nhật ký thiếu hay sai", want: words, seen: TRIED }]
                : []
              : everyBreak().filter(
                  ({ of, want }) => of === id && (want === words || want?.startsWith(`${words}:`)),
                ),
        }));
    });
}
export function table(root) {
  const row = (cells) => `| ${cells.join(" | ")} |`;
  const kept = new Set();
  const lines = promises(root).flatMap(({ id, words, by }) =>
    by.map(({ name, want, seen }) => {
      kept.add(`${id} ${name}`);
      return row([id, `«${words}»`, name, `«${want}»`, `\`${seen}\``]);
    }),
  );
  const more = everyBreak()
    .filter(({ of, name }) => !kept.has(`${of} ${name}`))
    .map(({ of, name, want, seen }) =>
      row([of, want ? "thêm" : "một lớp", name, want ? `«${want}»` : "vẫn bị chặn", `\`${seen}\``]),
    );
  const head = [
    ["Phép đo", "Lời hứa", "Phép phá", "Câu đỏ phải mang", "Bài"],
    Array(5).fill("---"),
  ];
  return [...head.map(row), ...lines, ...more].join("\n");
}
