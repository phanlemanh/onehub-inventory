// Row nap-tep-cot-la-cho-bam-giu (AC-1, AC-4): what the code before the row, main 514cce87d, did with every press on
// tables of a tower, a floor and a stack. Before the row the company's memory stood over a person's answer, so a file it
// did not fit was blocked. The row lets the answer stand, and must open no other way in: a file main blocked, or read
// under other codes, may go in only as one of the ways named in OPENED.
//
// The fixture is main's own answer to the same presses. To take it again: put this file into a checkout of 514cce87d and
// run it with SO_MAIN_GHI=1. Nothing here may depend on code of the row, or main could not answer.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { expect, it } from "vitest";

import { templateSignature } from "@/modules/company-config";
import { markTable, NO_CHOICES, type Choices, type LayerView } from "@/modules/imports";

const FIXTURE = join(__dirname, "fixtures/nhap-excel/cot-la-main.json");
const isRecording = process.env.SO_MAIN_GHI === "1";

type Target = Choices["columns"][number]["target"];
type Cell = (k: number) => string;
interface Sheet {
  name: string;
  headers: string[];
  rows: string[][];
  /** The codes that name tower and floor, row by row: composed of three columns, or written in a column of their own. */
  whole: string[][];
}

const ROWS = 12;
const two = (n: number) => String(n).padStart(2, "0");
const tower: Cell = (k) => `S${(k % 2) + 1}`;
const floor: Cell = (k) => two(k + 2);
const oddFloor: Cell = (k) => (k === 2 ? "x9y" : floor(k));
const stack: Cell = (k) => two((k % 9) + 1);
const price: Cell = () => "3 tỷ";
const written: Cell = (k) => `${tower(k)}.${floor(k)}-${stack(k)}`;
const composed: Cell = (k) => `${tower(k)}.${floor(k)}.${stack(k)}`;

function sheet(name: string, columns: Record<string, Cell>): Sheet {
  const rows = Array.from({ length: ROWS }, (_, k) => k);
  return {
    name,
    headers: Object.keys(columns),
    rows: rows.map((k) => Object.values(columns).map((cell) => cell(k))),
    whole: rows.map((k) => [written(k), composed(k)]),
  };
}
const three = { Tòa: tower, Tầng: oddFloor, Căn: stack, "Giá bán": price };
const SHEETS: Sheet[] = [
  sheet("the three compose", { ...three, Tầng: floor }),
  sheet("one odd floor", three),
  sheet("one odd floor, and bare numbers", { ...three, "Ký hiệu": (k) => two(k + 1) }),
  sheet("one odd floor, and room numbers", { ...three, "Ký hiệu": (k) => `12${two(k + 1)}` }),
  sheet("one odd floor, and whole codes", { ...three, "Ký hiệu": written }),
  sheet("a tower only", {
    Tòa: tower,
    Căn: stack,
    "Giá bán": price,
    "Ký hiệu": (k) => `12${two(k + 1)}`,
  }),
  sheet("a floor only", {
    Tầng: oddFloor,
    Căn: stack,
    "Giá bán": price,
    "Ký hiệu": (k) => `A${two(k + 1)}`,
  }),
  sheet("no tower and no floor", {
    "Mã căn": written,
    "Giá bán": price,
    "Ký hiệu": (k) => `A${two(k + 1)}`,
  }),
];

const PLACES: Record<string, string> = {
  Tòa: "Unit.buildingName",
  Tầng: "Unit.floor",
  "Giá bán": "Listing.listPrice",
};
const EMPTY: LayerView = { labels: [], fields: [], aliases: [], templates: [] };
const CODE: Target = { standard: "unitCode" };
const own = (header: string): Target => ({
  newField: { name: `${header} riêng`, kind: "text", options: [] },
});

/** The company's memory of each file: nothing, or one column of it as the unit code. */
const memories = (s: Sheet): [string, LayerView, number][] => [
  ["no memory", EMPTY, -1],
  ...s.headers.map((header, at): [string, LayerView, number] => {
    const columns = s.headers.map((h, i) => {
      if (i === at) return { standard: "Unit.unitNumber" };
      return PLACES[h] ? { standard: PLACES[h] } : { skip: true as const };
    });
    const template = { id: "m", signature: templateSignature(s.headers), columns };
    return [`remembers «${header}»`, { ...EMPTY, templates: [template] }, at];
  }),
];

/** Every press on one column, and on it and the remembered one; each alone, and with every column left over kept. */
function presses(s: Sheet, remembered: number): [string, Choices][] {
  const answers = (i: number): [string, Target][] => [
    ["kept", own(s.headers[i]!)],
    ["dropped", { skip: true }],
    ["the code", CODE],
    ["an area", { standard: "Unit.livingArea" }],
  ];
  const single = s.headers.flatMap((_, i) => answers(i).map(([, t]) => [[i, t] as const]));
  const pairs = s.headers.flatMap((_, i) =>
    remembered < 0 || remembered === i
      ? []
      : answers(remembered)
          .filter(([, t]) => t !== CODE)
          .map(([, t]) => [[i, CODE] as const, [remembered, t] as const]),
  );
  return [[], ...single, ...pairs].flatMap((made) =>
    [false, true].flatMap((isTakenOut) =>
      [false, true].map((isRestKept): [string, Choices] => {
        const at = new Set(made.map(([i]) => i));
        const rest = isRestKept
          ? s.headers.flatMap((h, i) => (at.has(i) || PLACES[h] ? [] : [[i, own(h)] as const]))
          : [];
        const say = ([i, t]: readonly [number, Target]) =>
          `${s.headers[i]}→${answers(i).find(([, x]) => JSON.stringify(x) === JSON.stringify(t))![0]}`;
        const name = [
          made.map(say).join(" + ") || "nothing",
          ...(isTakenOut ? ["taken out"] : []),
          ...(isRestKept ? ["the rest kept"] : []),
        ].join(", ");
        const columns = Object.fromEntries(
          [...made, ...rest].map(([i, target]) => [i, { target, learnLabel: false }]),
        );
        // One column always stays without a word of the label: with every one said the file is a pinned one.
        delete (columns[Object.keys(columns)[0] ?? ""] as { learnLabel?: boolean } | undefined)
          ?.learnLabel;
        return [name, { ...NO_CHOICES, columns, returned: isTakenOut ? [...at] : [] }];
      }),
    ),
  );
}

/** The codes the rows go in under, one word a row and «-» for a row that stays out; empty when no row goes in. */
function codesOf(s: Sheet, layer: LayerView, choices: Choices): string {
  const m = markTable(
    { headers: s.headers, rows: s.rows },
    { layer, today: "2027-01-01", units: new Map(), listed: new Set() },
    choices,
  );
  const codes = m.rows.map((r) =>
    r.fate === "create" && r.unit && "newPending" in r.unit
      ? r.unit.newPending!.replaceAll(" ", "_")
      : "-",
  );
  return m.canApply && codes.some((code) => code !== "-") ? codes.join(" ") : "";
}

/** The ways in that the row opens on purpose, each with what makes it safe. */
const OPENED: Record<string, (s: Sheet, codes: string[]) => boolean> = {
  "every code names its tower and its floor": (s, codes) =>
    codes.every((code, k) => code === "-" || s.whole[k]!.includes(code)),
  "the file has no tower and no floor column to leave out": (s) =>
    !s.headers.includes("Tòa") && !s.headers.includes("Tầng"),
};

it("lets no file in that main blocked, but by the ways named", () => {
  type Main = Record<string, string>;
  const main: Main = existsSync(FIXTURE) ? JSON.parse(readFileSync(FIXTURE, "utf8")) : {};
  const taken: Main = {};
  const unnamed: string[] = [];
  const opened = Object.fromEntries(Object.keys(OPENED).map((way) => [way, 0]));
  let compared = 0;
  for (const s of SHEETS)
    for (const [memory, layer, remembered] of memories(s)) {
      // Main listens to few of the presses, so its answers to one file and memory are few: each stands once, with the
      // presses it was given for unless they are the most.
      const now = presses(s, remembered).map(
        ([press, choices]) => [press, codesOf(s, layer, choices)] as const,
      );
      const file = `${s.name} · ${memory}`;
      const usual = `${file} · any other press`;
      if (isRecording) {
        const count = new Map<string, number>();
        for (const [, codes] of now) count.set(codes, (count.get(codes) ?? 0) + 1);
        const most = [...count].sort((a, b) => b[1] - a[1])[0]![0];
        taken[usual] = most;
        for (const [press, codes] of now) if (codes !== most) taken[`${file} · ${press}`] = codes;
        continue;
      }
      expect(Object.keys(main), "main was not asked about this file").toContain(usual);
      for (const [press, codes] of now) {
        compared += 1;
        const key = `${file} · ${press}`;
        const before = main[key] ?? main[usual]!;
        if (!codes || codes === before) continue;
        const way = Object.keys(OPENED).find((name) => OPENED[name]!(s, codes.split(" ")));
        if (way) opened[way]! += 1;
        else unnamed.push(`${key}: ${codes}`);
      }
    }
  if (isRecording) {
    writeFileSync(FIXTURE, `${JSON.stringify(taken, null, 2)}\n`);
    return;
  }
  expect(unnamed.slice(0, 12), "a way in that main had shut").toEqual([]);
  // Control: the presses are there, and each way named is walked.
  expect(compared).toBeGreaterThan(2000);
  expect(Object.entries(opened).filter(([, n]) => n === 0)).toEqual([]);
});
