#!/usr/bin/env node
// AC-11: the pages that rule teach one frame. Reads every rule page as it stands: a sentence about a panel at the right that is not named
// below is red, and so is a name below that fits no sentence. Then it spoils the pages in memory, one thing at a time, and each spoiling
// must be found. Nothing is written.
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const FRAME = "wiki/decisions/0024-ngan-noi-xem-chi-tiet.md";
const CARRIED_OUT = "wiki/decisions/0110-hom-nay-mo-ho-so-trong-khung-chung.md";
const OUTCOMES = "wiki/decisions/0087-ket-qua-cuoc-goi-theo-trang-thai.md";
const HOME = "design/patterns/trang-chu.md";
const NOTES = "design/release-notes.md";
const SIGNED = "_acceptance/hom-nay/decisions.jsonl";
const LEDGER = "_acceptance/hom-nay-dung-khung-chung/decisions.jsonl";
/** The delegated approval that opened a sheet from the side, and its bytes on main at fb963a114. */
const APPROVAL = "d-20261209T052414Z-50";
const APPROVAL_SHA = "3b08c933b44378cc39f0b1f5d68c24dc00768c46d23b66f4df43dca80ceb400d";

/** Where a rule can stand. A decision that another one replaced teaches nothing any more. */
const RULE_FOLDERS = [
  ["wiki/decisions", ".md"],
  ["wiki/entities", ".md"],
  ["wiki/flows", ".md"],
  ["design/patterns", ".md"],
  ["design/screens", ".yaml"],
  ["design/intake", ".yaml"],
];
const RULE_FILES = [
  "AGENTS.md",
  "design/behaviors.md",
  "design/states.md",
  "design/language.md",
  "design/decisions.yaml",
  "design/structure.yaml",
];

/** Every sentence of a rule page that may name a panel at the right: [page, words of it, why it may]. */
const MAY = [
  [FRAME, "**B — ngăn nổi bên phải**", "the one frame, as the owner chose it"],
  [FRAME, "Ngăn nổi bên phải là cách chung của cả ứng dụng", "the one frame"],
  [FRAME, "Bên phải chỉ có một chỗ", "the one frame"],
  [
    "wiki/decisions/0051-khung-luoi-va-ngan-chi-tiet.md",
    "Ngăn nổi trở lại 0024",
    "the one frame's looks",
  ],
  [CARRIED_OUT, "chọn một khung hồ sơ cho cả ứng dụng", "the one frame"],
  [CARRIED_OUT, "hàng 14 dựng Hôm nay với một ngăn trượt riêng từ phải", "what went wrong"],
  [CARRIED_OUT, "**Dòng G-0912-50 hết hiệu lực**", "the approval that is over"],
  [CARRIED_OUT, "đỏ ở mọi ngăn mở từ mép phải ngoài khung hồ sơ", "what the guard forbids"],
  [HOME, "đứng trong **khung hồ sơ chung** của ứng dụng", "the one frame"],
  [HOME, '<SheetContent side="right">', "the example of what not to do"],
  [HOME, "Một ngăn trượt riêng từ phải", "why not to do it"],
  ["design/behaviors.md", "từ 768 px là ngăn nổi bên phải", "the one frame"],
  ["design/behaviors.md", "hồ sơ mở mờ dần và trượt 8 px từ phải", "how the one frame comes in"],
  ["design/decisions.yaml", "at the end of the container, on the right", "a button, no panel"],
  [
    "design/intake/cot-phu-tren-kho-hep.yaml",
    "ten: PaneSheet",
    "the inbox's side column, approved by the owner on 2026-12-24",
  ],
  ["design/intake/xem-chi-tiet-mot-dong.yaml", "ten: RecordPanel", "the one frame"],
];

/** Sentences this row replaced: none of them may stand in a rule page that is in force. */
const GONE = [
  "ngăn ghi kết quả của việc, phải trên màn rộng",
  "ở đáy khi vùng làm việc từ 800",
  "hẹp hơn thì mở ngăn kết quả",
  "không dưới 320; chỉ mở từ vùng 800",
];
/** Pages that had one of them, or that a sentence of theirs is replaced in: each names the decision. */
const NAME_IT = [
  OUTCOMES,
  HOME,
  "design/patterns/danh-sach-khung.md",
  "design/patterns/ho-so-can.md",
  "design/decisions.yaml",
  "wiki/entities/owner-call.md",
];

const PANEL =
  "(?:ngăn|tấm|trượt|khung (?:nổi|hồ sơ|bên|chi tiết)|cột (?:phụ|bên)|lớp (?:phủ|mờ)|sheet|drawer|panel|slide(?:-over|s)?|overlay)";
const RIGHT =
  '(?:(?:bên|cạnh|mép|phía|từ|lề|rìa|tay) phải|ngăn phải|phải (?:trên|ở) (?:màn|máy|cửa sổ|khổ)|side="right"|(?:from|at|on|to) the right|right(?:-hand)?[ -](?:edge|side))';
const AT_THE_RIGHT = new RegExp(`${PANEL}[^.;]{0,90}?${RIGHT}|${RIGHT}[^.;]{0,90}?${PANEL}`, "iu");

const oneLine = (text) => text.replace(/\s*\n\s*(?:# )?/g, " ").trim();
/** The sentences of a page: its lines are wrapped, its list items and table rows stand alone. */
const sentences = (text) =>
  text
    .split(/\n\s*\n|\n(?=\s*(?:[-*|#]|\d+\.)\s)/)
    .flatMap((block) => oneLine(block).split(/(?<=[.;])\s+/));
const statusOf = (text) => /## Status\s+([^\n]+)/.exec(text)?.[1] ?? "";
const linesOf = (text) =>
  text
    .split("\n")
    .filter(Boolean)
    .map((line) => ({ line, entry: JSON.parse(line) }));

/** What the pages say wrong, each as one line; `pages` is a map of path to text. */
function wrongs(pages) {
  const text = (path) => pages.get(path) ?? "";
  const rules = [...pages].filter(
    ([path, page]) =>
      ![NOTES, SIGNED, LEDGER].includes(path) && !statusOf(page).startsWith("Superseded"),
  );
  const named = rules.flatMap(([path, page]) =>
    sentences(page)
      .filter((sentence) => AT_THE_RIGHT.test(sentence))
      .map((sentence) => ({ path, sentence })),
  );
  const fits = ([path, words]) =>
    named.filter((one) => one.path === path && one.sentence.includes(words));
  const known = new Set(MAY.flatMap(fits));
  const note =
    text(NOTES)
      .split(/\n(?=## )/)
      .find((part) => part.startsWith("## 2026-12-28") && part.includes("decision:record-panel")) ??
    "";
  const approval = linesOf(text(SIGNED)).find(({ entry }) => entry.id === APPROVAL);
  const over = linesOf(text(LEDGER)).find(
    ({ entry }) => entry.supersedes === `hom-nay#${APPROVAL}`,
  );
  const decision = oneLine(text(CARRIED_OUT));
  const ask = (isRight, line) => (isRight ? [] : [line]);
  return [
    ...named
      .filter((one) => !known.has(one))
      .map(({ path, sentence }) => `${path} teaches a panel at the right: «${sentence}»`),
    ...MAY.filter((one) => fits(one).length !== 1).map(
      (one) => `${one[0]}: «${one[1]}» fits ${fits(one).length} sentences, not one`,
    ),
    ...rules.flatMap(([path, page]) =>
      GONE.filter((old) => oneLine(page).includes(old)).map((old) => `${path} still says «${old}»`),
    ),
    ...NAME_IT.filter((path) => !text(path).includes("0110")).map(
      (path) => `${path} does not name decision 0110`,
    ),
    ...ask(statusOf(text(FRAME)).startsWith("Accepted"), "0024 is not in force"),
    ...ask(statusOf(text(CARRIED_OUT)).startsWith("Accepted"), "0110 is not in force"),
    ...ask(
      /thi hành quyết định \[0024\]/.test(decision),
      "0110 does not say that it carries out 0024",
    ),
    ...ask(
      decision.includes(APPROVAL) && decision.includes("G-0912-50 hết hiệu lực"),
      "0110 does not end the approval G-0912-50",
    ),
    ...ask(
      decision.includes("Một lần duyệt thay chỉ điền chỗ quyết định cũ để trống"),
      "0110 does not say what a delegated approval may do",
    ),
    ...ask(
      /«no answer» included|"no answer" included/.test(note) && note.includes("history"),
      "the release note does not say that a call nobody answered is in the history",
    ),
    ...ask(
      approval !== undefined &&
        createHash("sha256").update(approval.line).digest("hex") === APPROVAL_SHA,
      `the signed ledger of Today no longer has its line ${APPROVAL} as it was`,
    ),
    ...ask(
      over !== undefined && over.entry.why.includes("«Đưa Hôm nay về khung chung»"),
      `no line of this row's ledger ends ${APPROVAL} with the owner's words`,
    ),
  ];
}

function pagesOfTheTree() {
  const paths = [
    ...RULE_FOLDERS.flatMap(([folder, end]) =>
      readdirSync(join(ROOT, folder))
        .filter((name) => name.endsWith(end))
        .map((name) => `${folder}/${name}`),
    ),
    ...RULE_FILES,
    NOTES,
    SIGNED,
    LEDGER,
  ];
  return new Map(paths.map((path) => [path, readFileSync(join(ROOT, path), "utf8")]));
}

/** The pages with one of them changed; the words changed must stand there. */
const changed = (path, was, now) => (pages) => {
  const page = pages.get(path);
  if (!page?.includes(was)) throw new Error(`${path} has no «${was}»`);
  return new Map(pages).set(
    path,
    page.replace(was, () => now),
  );
};
const added = (path, page) => (pages) => new Map(pages).set(path, page);
/** The pages with one part of one of them left out: `between` is what stands between two parts. */
const without = (path, words, between) => (pages) => {
  const parts = pages.get(path).split(between);
  const kept = parts.filter((part) => !part.includes(words));
  if (kept.length !== parts.length - 1) throw new Error(`${path}: «${words}» is not in one part`);
  return new Map(pages).set(path, kept.join(between));
};

/** [what is spoiled, how, words of the line that must come]. */
const SPOILED = [
  [
    "the old slot of the home pattern is back",
    changed(
      HOME,
      "hồ sơ của dòng trong khung hồ sơ chung, nối bằng `ListRecord`; điện thoại: ngăn đáy",
      "ngăn ghi kết quả của việc, phải trên màn rộng, đáy trên điện",
    ),
    `${HOME} still says «ngăn ghi kết quả của việc`,
  ],
  [
    "the same in other words",
    changed(HOME, "Màn không dựng ngăn nào của riêng nó.", "Màn mở một tấm trượt từ mép phải."),
    `${HOME} teaches a panel at the right: «Màn mở một tấm`,
  ],
  [
    "the supplement of 0087 is gone",
    without(OUTCOMES, "Bổ sung 2026-12-28", "\n\n"),
    `${OUTCOMES} does not name decision 0110`,
  ],
  [
    "one letter of the signed ledger is changed",
    changed(SIGNED, "BottomSheet thêm prop tuỳ chọn side", "BottomSheet thêm prop tùy chọn side"),
    "the signed ledger of Today no longer has its line",
  ],
  [
    "a new kind of screen teaches a sheet from the side",
    added("design/patterns/man-moi.md", "# Màn mới\n\nChi tiết mở trong ngăn trượt\ntừ cạnh phải."),
    "design/patterns/man-moi.md teaches a panel at the right",
  ],
  [
    "a new decision teaches it in English",
    added("wiki/decisions/9999-x.md", "## Status\n\nAccepted\n\nThe sheet opens from the right."),
    "wiki/decisions/9999-x.md teaches a panel at the right",
  ],
  [
    "a screen of the ledger asks for it",
    added("design/screens/moi.yaml", 'id: moi\n# <SheetContent side="right"> as on Today\n'),
    "design/screens/moi.yaml teaches a panel at the right",
  ],
  [
    "the width rule has its old limit",
    changed(
      "design/decisions.yaml",
      "không dưới 320; chủ kho",
      "không dưới 320; chỉ mở từ vùng 800; chủ kho",
    ),
    "design/decisions.yaml still says «không dưới 320; chỉ mở từ vùng 800»",
  ],
  [
    "a sentence that may name the panel says something else",
    changed(FRAME, "Bên phải chỉ có một chỗ", "Bên phải có hai chỗ"),
    `${FRAME} teaches a panel at the right: «Bên phải có hai chỗ`,
  ],
  [
    "0110 no longer carries out 0024",
    changed(CARRIED_OUT, "thi hành quyết định [0024]", "đọc quyết định [0024]"),
    "0110 does not say that it carries out 0024",
  ],
  [
    "0110 leaves the approval in force",
    changed(CARRIED_OUT, "G-0912-50 hết hiệu lực", "G-0912-50 còn hiệu lực"),
    "0110 does not end the approval G-0912-50",
  ],
  [
    "a delegated approval may do anything again",
    changed(CARRIED_OUT, "chỉ điền chỗ quyết định cũ để trống", "thay được quyết định cũ"),
    "0110 does not say what a delegated approval may do",
  ],
  [
    "the release note says nothing of the call nobody answered",
    changed(NOTES, "«no answer» included", "each of them"),
    "the release note does not say",
  ],
  [
    "this row's ledger does not end the approval",
    without(LEDGER, `hom-nay#${APPROVAL}`, "\n"),
    "no line of this row's ledger ends",
  ],
];

const pages = pagesOfTheTree();
const found = wrongs(pages);
for (const line of found) console.error(line);
console.log(
  `${pages.size} pages read, ${MAY.length} sentences may name the panel, ${found.length} wrong`,
);
const missed = SPOILED.filter(([name, spoil, want]) => {
  const said = wrongs(spoil(pages)).filter((line) => !found.includes(line));
  const isFound = said.some((line) => line.includes(want));
  console.log(`${isFound ? "red " : "BAD "} ${name}`);
  if (!isFound) console.error(`  wanted «${want}», got: ${said.join(" | ") || "nothing"}`);
  return !isFound;
});
console.log(`${SPOILED.length - missed.length}/${SPOILED.length} spoiled copies are found`);
process.exit(found.length === 0 && missed.length === 0 ? 0 : 1);
