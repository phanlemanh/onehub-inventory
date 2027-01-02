// E1 of row NT-E (nap-tep-ai-de-xuat, AC-3, AC-4): whatever the file holds, whatever Claude answers and whatever the
// company already has, a guess that reaches the screen is one the whole import takes. Worlds are drawn from a fixed
// seed; each guess is pressed alone and then all together, and sent through the real door, the real marks and the
// constraints of the table company_fields.
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import { FIELD_KINDS, checkFieldDraft, fold } from "@/modules/company-config";
import { matchColumns, NO_CHOICES, type Choices } from "@/modules/imports";
import { createImportsHandlers, type ImportsDeps } from "@/modules/imports/imports-http";
import { isHeld } from "@/modules/imports/held-columns";
import { isOwnerHeader, type LayerView } from "@/modules/imports/mark";
import { suggestFrom } from "@/modules/imports/suggest";
import { targetOf, type Suggestion } from "@/modules/imports/suggestion";
import { markTable } from "@/modules/imports/table";
import { STANDARD_TARGETS } from "@/modules/imports/targets";

import { EMPTY_LAYER } from "../evals/nap-tep-ai/ban-lam";

const WORLDS = 1200;

/** A small seeded generator (mulberry32): the same worlds on every machine and every run. */
function seeded(seed: number) {
  let a = seed;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (n: number) => Math.floor(next() * n);
  return {
    int,
    pick: <T>(of: readonly T[]): T => of[int(of.length)]!,
    chance: (p: number) => next() < p,
  };
}
type Draw = ReturnType<typeof seeded>;

const long = (n: number) => "nhìn ra hồ và phố ".repeat(8).slice(0, n - 1) + "x";
const HEADERS = [
  "Loại x",
  "Loại view",
  "Mã lô",
  "Dãy",
  "Hướng BC",
  "Phí QL",
  "Nhóm",
  "Hạng 1-4",
  "Ghi chú",
  "Chủ nhà",
  "SĐT chủ",
  "Xác nhận chủ nhà",
  "Người phụ trách",
  "Tên khách",
  "Đợt",
  "Làm sổ chưa",
  "View",
  "Mốc bàn giao",
  "Tình trạng căn",
  "Giá gốc",
  "Đường",
  "",
  "Loại x",
  "c".repeat(200),
] as const;
const NAMES = [
  "Hạng",
  "hang",
  "HẠNG ",
  "Hướng nhìn",
  "Loại x",
  "Nhóm",
  "Giá chào",
  "Toà",
  "Trường 1",
  "Nhãn riêng",
  "",
  "   ",
  "[chữ]",
  "Hạng [Tên]",
  "a".repeat(40),
  "a".repeat(41),
  ` ${"b".repeat(40)} `,
  "🙂",
  "Hạng\nhai",
  "Hạng\u0000",
  "Hạng\ud800",
  "—",
  "123",
  "Hạng",
  "Đợt",
  "Phí QL",
  "Ghi chú",
  "Ghi chú (tệp)",
] as const;
const CELLS = [
  "L1",
  "L2",
  "l1",
  " L1 ",
  "L 1",
  "10",
  "9",
  "1.000",
  "5%",
  "có",
  "không",
  "Đông",
  "đông ",
  "12/11/2026",
  "#REF!",
  "",
  " ",
  "Sân\nvườn",
  "Sân\nvườn",
  "—",
  "-",
  "🙂",
  "a​b",
  "=1+1",
  "0900 000 001",
  "anh [Tên]",
  long(40),
  long(41),
  ` ${long(40)} `,
  long(60),
  "x".repeat(2000),
  "🙂".repeat(20),
  "🙂".repeat(21),
] as const;
const OPTIONS = ["L1", "l1", "[chữ]", "", long(41), "Hồ", "Phố"] as const;
const FIELD_NAMES = ["Hạng", "Nhóm", "Đợt", "Hướng nhìn", "Ghi chú"] as const;

function layerOf(d: Draw): LayerView {
  const count = d.chance(0.3) ? 17 + d.int(4) : d.int(5);
  const named = d.chance(0.5) ? [d.pick(FIELD_NAMES)] : [];
  const rest = Array.from(
    { length: Math.max(0, count - named.length) },
    (_, i) => `Trường ${i + 1}`,
  );
  return {
    ...EMPTY_LAYER,
    labels: d.chance(0.3) ? [{ concept: "BuildingName", label: "Nhãn riêng" }] : [],
    fields: [...named, ...rest].map((name, i) => ({
      code: `f_${i}`,
      name,
      kind: "text",
      options: [],
    })),
  };
}

function cellsOf(d: Draw, rows: number): string[] {
  if (d.chance(0.12)) return Array.from({ length: rows }, (_, i) => `N${i % (28 + d.int(6))}`);
  const some = Array.from({ length: 1 + d.int(5) }, () => d.pick(CELLS));
  return Array.from({ length: rows }, () => d.pick(some));
}

const meaningOf = (d: Draw): unknown =>
  d.chance(0.2)
    ? { standard: d.chance(0.9) ? d.pick(STANDARD_TARGETS) : "Listing.nothing" }
    : {
        custom: {
          name: d.pick(NAMES),
          kind: d.chance(0.6) ? "single_select" : d.pick([...FIELD_KINDS, "formula"]),
          ...(d.chance(0.9)
            ? {
                options: Array.from({ length: d.chance(0.1) ? 31 : d.int(4) }, (_, i) =>
                  i > 3 ? `O${i}` : d.pick(OPTIONS),
                ),
              }
            : {}),
        },
      };

interface Drawn {
  headers: string[];
  rows: string[][];
  layer: LayerView;
}

async function drawn(seed: number): Promise<Drawn & { answers: unknown[]; kept: Suggestion[] }> {
  const d = seeded(seed);
  const count = 33 + d.int(8);
  const open = Array.from({ length: 1 + d.int(6) }, () => ({
    header: d.pick(HEADERS),
    cells: cellsOf(d, count),
  }));
  const headers = ["Mã căn", "Giá chào", "Diện tích", ...open.map((c) => c.header)];
  const rows = Array.from({ length: count }, (_, i) => [
    `A-${1000 + i}`,
    `${2 + (i % 5)},5 tỷ`,
    `${68 + (i % 9)}`,
    ...open.map((c) => c.cells[i]!),
  ]);
  const layer = layerOf(d);
  const answers = open.map((_, i) => ({
    index: 3 + i,
    meaning: meaningOf(d),
    reason: "Có căn cứ.",
  }));
  const client = {
    messages: {
      parse: async () => ({
        stop_reason: "end_turn",
        usage: { input_tokens: 1, output_tokens: 1 },
        parsed_output: { columns: answers },
      }),
    },
  } as unknown as LLMClient;
  const columns = matchColumns(headers, layer, NO_CHOICES, rows);
  const kept = await suggestFrom({ columns, layer }, rows, {
    client: () => client,
    log: () => undefined,
    timeoutMs: 5000,
  });
  return { headers, rows, layer, answers, kept };
}

/** The status the real door gives a request that carries these choices. */
async function doorAnswer(w: Drawn, columns: Choices["columns"]): Promise<number> {
  const deps = {
    door: async () => ({ pool: {}, ctx: {} }),
    withCompany: async () => ({ columns: [], layer: EMPTY_LAYER }),
  } as unknown as ImportsDeps;
  const body = JSON.stringify({ headers: w.headers, rows: w.rows, choices: { columns } });
  const req = new Request("http://localhost/api/v1/imports/suggest", { method: "POST", body });
  return (await createImportsHandlers(deps).suggest(req)).status;
}

/** What the table company_fields takes (migration 010), and what Postgres takes in any text. */
function tableRefuses(name: string, options: readonly string[], kind: string): string | null {
  const size = [...name].length;
  if (name !== name.replace(/^ +| +$/g, "") || size < 1 || size > 40) return "name";
  if (kind === "single_select" ? options.length < 1 || options.length > 30 : options.length)
    return "options";
  const bad = [name, ...options].some((t) => t.includes("\u0000") || /\p{Cs}/u.test(t));
  return bad ? "text" : null;
}

async function problemsOf(w: Drawn, pressed: readonly Suggestion[]): Promise<string[]> {
  const out: string[] = [];
  const columns = Object.fromEntries(
    pressed.map((s) => [s.index, { target: targetOf(s.meaning) }]),
  );
  const status = await doorAnswer(w, columns);
  if (status !== 200) return [`door ${status}`];
  const marksOf = (choices: Choices) =>
    markTable(
      { headers: w.headers, rows: w.rows },
      { layer: w.layer, today: "2026-12-16", units: new Map(), listed: new Set() },
      choices,
    );
  const before = marksOf(NO_CHOICES);
  const table = marksOf({ ...NO_CHOICES, columns });
  // The press never costs another column its place: none is blocked that was not. Room under the cap of twenty is counted
  // when a person keeps a column (row nap-tep-cot-la-cho-bam-giu), so no column falls out of it by itself.
  table.columns.forEach((c, i) => {
    if (c.index in columns) return;
    const was = before.columns[i]!;
    // A column whose hint went to another column waits for «Giữ» where it was a question before: still one question.
    const blocked = c.mark === "block" && !isHeld(c) && was.mark !== "block";
    if (blocked) out.push(`column ${c.index} was ${was.why}, now ${c.why}`);
  });
  for (const s of pressed) {
    const column = table.columns.find((c) => c.index === s.index)!;
    const target = targetOf(s.meaning);
    if (column.why !== "chosen") out.push(`marks: ${column.why} ${column.problems?.join() ?? ""}`);
    if (isOwnerHeader(w.headers[s.index]!)) out.push("owner column");
    if (!("newField" in target)) continue;
    const { name, kind, options } = target.newField;
    const refused = tableRefuses(name.trim(), options, kind);
    if (refused) out.push(`table: ${refused}`);
    if (kind === "single_select" && table.cells.some((row) => row[s.index]!.mark === "ask"))
      out.push("a cell of the file is not among the choices");
  }
  return out;
}

describe("a guess that reaches the screen is one the import takes (b15)", () => {
  it(`${WORLDS} worlds: each guess alone and all together pass the door, the marks and the table`, async () => {
    const seen = {
      kept: 0,
      dropped: 0,
      worldsOfTwo: 0,
      standard: 0,
      doorWouldRefuse: 0,
      layerWouldRefuse: 0,
    };
    const kinds = new Set<string>();
    const wrong: string[] = [];
    for (let seed = 1; seed <= WORLDS; seed += 1) {
      const w = await drawn(seed);
      seen.kept += w.kept.length;
      seen.dropped += w.answers.length - w.kept.length;
      if (w.kept.length > 1) seen.worldsOfTwo += 1;
      for (const s of w.kept)
        if ("custom" in s.meaning) kinds.add(s.meaning.custom.kind);
        else seen.standard += 1;
      for (const set of [...w.kept.map((s) => [s]), w.kept])
        for (const p of set.length ? await problemsOf(w, set) : [])
          wrong.push(
            `seed ${seed}: ${p} ${JSON.stringify(set.map((s) => s.meaning)).slice(0, 160)}`,
          );
      // The worlds must hold what the step is there to stop, or a green run would say nothing.
      for (const a of w.answers as {
        index: number;
        meaning: { custom?: { name: string; kind: never; options?: string[] } };
      }[]) {
        const c = a.meaning.custom;
        if (!c) continue;
        const values = [...new Set(w.rows.map((r) => fold(r[a.index]!)))];
        if (
          c.kind === "single_select" &&
          w.rows.some((r) => r[a.index]!.trim().length > 40) &&
          values.length <= 30
        )
          seen.doorWouldRefuse += 1;
        const draft = { name: c.name, kind: c.kind, options: c.options ?? [] };
        if (
          checkFieldDraft(draft, { liveFields: w.layer.fields, labels: [], standardHeaders: [] })
            .length
        )
          seen.layerWouldRefuse += 1;
      }
    }
    expect(wrong.slice(0, 8)).toEqual([]);
    expect([...kinds].toSorted()).toEqual([...FIELD_KINDS].toSorted());
    for (const [what, n] of Object.entries(seen)) expect(n, what).toBeGreaterThan(100);
  }, 60_000);
});
