// NT-J: the groups of value words an import still asks about, on the 55 files of the AI set, with every closed column
// matched as the answer key says. Prints one hash of the column step and of the AI request of all files, so a change of
// the words can show that neither moved. No API call. Run:
//   NODE_OPTIONS=--conditions=react-server npx tsx _acceptance/nap-tep-ai-gia-tri/do/dem-ntj.ts [--bam | --kiem]
// `--bam` prints the pinned list, `--kiem` (eval E3) holds the count and each file's hash against the signed numbers.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";

import { groupKey } from "@/modules/company-config";
import { type Choices, markTable, readTable, VALUE_CONCEPTS } from "@/modules/imports";
import { requestOf } from "@/modules/imports/suggest";

import { asPersonMeetsIt, EMPTY_LAYER, type FileKey } from "../../../evals/nap-tep-ai/ban-lam";

const DIRTY = "evals/nap-tep-ai";
/** AC-3: the files counted and the most groups they may still ask. */
const FILES = 55;
const MOST_GROUPS = 141;
const REAL_FORM = "tests/fixtures/nhap-excel/ghep-cot/dang-that.xlsx";
const keys = JSON.parse(readFileSync(join(DIRTY, "dap-an.json"), "utf8")) as Record<string, FileKey>;
const closed = new Set([...Object.keys(VALUE_CONCEPTS), "Unit.directionFaces"]);
/** Words of the status column that no button answers: row NT-S, not this one. */
const DEALT = /^(da coc|coc|coc roi|dat coc|sold|reserved|da ban|ban roi|dang thue|da thue|thue|under offer|deposit paid|off market|off|het)$/;

async function main(): Promise<void> {
  const paths = [
    ...readdirSync(DIRTY)
      .filter((f) => f.endsWith(".csv"))
      .map((f) => join(DIRTY, f)),
    REAL_FORM,
  ];
  const steps = createHash("sha256");
  const hashes: Record<string, string> = {};
  const words = new Map<string, number>();
  const perFile: { name: string; n: number }[] = [];
  for (const path of paths) {
    const name = basename(path);
    const t = await readTable(new File([readFileSync(path)], name), name);
    if (!t.ok) throw new Error(`${name} does not read`);
    const met = asPersonMeetsIt(t.headers, t.rows, keys[name]);
    const step = JSON.stringify(met.columns) + JSON.stringify(requestOf(met.columns, t.rows));
    steps.update(name + step);
    hashes[name] = createHash("sha256").update(step).digest("hex").slice(0, 16);
    const columns: Choices["columns"] = { ...met.choices.columns };
    for (const [i, v] of Object.entries(keys[name] ?? {}))
      if (typeof v === "string" && closed.has(v))
        columns[Number(i)] = { target: { standard: v } } as Choices["columns"][number];
    const marked = markTable(
      { headers: t.headers, rows: t.rows },
      { layer: EMPTY_LAYER, today: "2026-12-22", units: new Map(), listed: new Set() },
      { ...met.choices, columns },
    );
    const asked = marked.questions.filter((q) => q.kind === "value" && q.why === "unknown-value");
    perFile.push({ name, n: asked.length });
    for (const q of asked) {
      const target = columns[q.column]?.target ?? met.columns[q.column]?.target;
      const field = target && "standard" in target ? target.standard.split(".").pop()! : "own";
      const k = `${field} · ${groupKey(q.raw)}`;
      words.set(k, (words.get(k) ?? 0) + 1);
    }
  }
  // `--bam` prints the hash of each file only: the pinned list of the commit before the words.
  if (process.argv.includes("--bam")) return console.log(JSON.stringify(hashes, null, 2));
  const total = perFile.reduce((n, f) => n + f.n, 0);
  const dealt = [...words].reduce(
    (n, [k, c]) => (k.startsWith("standardStatus") && DEALT.test(k.split(" · ")[1]!) ? n + c : n),
    0,
  );
  console.log(`tệp ${paths.length} · nhóm còn hỏi ${total} · trung bình ${(total / paths.length).toFixed(2)}`);
  console.log(`nhiều nhất ${Math.max(...perFile.map((f) => f.n))} · tệp có câu hỏi ${perFile.filter((f) => f.n > 0).length}`);
  console.log(`trong đó chữ đã giao dịch ở cột trạng thái (NT-S) ${dealt}`);
  console.log(`dang-that.xlsx ${perFile.at(-1)!.n}`);
  console.log(`băm bước ghép cột và lời gọi AI ${steps.digest("hex").slice(0, 16)}`);
  for (const [k, c] of [...words].sort((a, b) => b[1] - a[1])) console.log(`${c}\t${k}`);
  if (!process.argv.includes("--kiem")) return;
  const pinned = JSON.parse(
    readFileSync(join(import.meta.dirname, "bam-goc.json"), "utf8"),
  ) as Record<string, string>;
  const { _commit: commit, ...files } = pinned;
  const wrong = [
    ...(paths.length === FILES ? [] : [`files counted: ${paths.length}, not ${FILES}`]),
    ...(total <= MOST_GROUPS ? [] : [`value groups left: ${total}`]),
    ...[...new Set([...Object.keys(files), ...Object.keys(hashes)])]
      .filter((name) => files[name] !== hashes[name])
      .map((name) => `request changed: ${name}`),
  ];
  console.log(`băm ghim ở ${commit}: ${wrong.length === 0 ? "đúng cả" : "lệch"}`);
  for (const line of wrong) console.error(line);
  if (wrong.length > 0) process.exitCode = 1;
}

void main();
