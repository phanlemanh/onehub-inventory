/**
 * How the measure of row ZL-6 is judged (AC-10). Everything is counted again from the single results; a total written in
 * the report is never read. Pure: no file, no network.
 */
import type { SuggestedOutcome } from "../../src/modules/messaging/reply/judge";

import { costOf } from "./tran";

export interface Sample {
  id: string;
  asked: string | null;
  reply: string[];
  unit: {
    unitCode: string;
    status: "Active" | "Pending" | "Hold";
    transaction: "sale" | "lease";
    listPrice: number;
  };
  expect: { outcome: SuggestedOutcome | "none"; price?: number };
  group: string;
}

/** What one message gave in one round. No word of the machine is kept. */
export interface Result {
  id: string;
  round: number;
  outcome: SuggestedOutcome | "none";
  price: number | null;
  /** How the last call ended; "not-asked": code stopped it before any call. */
  call: "ok" | "refused" | "invalid" | "timeout" | "error" | "not-asked";
  ms: number;
  inputTokens: number;
  outputTokens: number;
}

/** What a result was got with; another one of any of these makes the report worthless. */
export interface Version {
  model: string;
  /** SHA-256 of mau-tin.json. */
  messages: string;
  words: string;
  code: string;
}

export interface Report extends Version {
  /** SHA-256 of edit-rules.ts, to be read beside the result; `code` is what is judged, and holds that file too. */
  priceRules?: string;
  at: string;
  /** Answers of the stand-in server measure nothing. */
  fake: boolean;
  calls: number;
  usd: number;
  /** Messages that got no answer at first and were asked again when the run went on. */
  unanswered?: number;
  results: Result[];
}

/** Who looked at the labels, over which messages. */
export interface LabelsChecked {
  by: string;
  at: string;
  messages: string;
  /** The line of the ledger of decisions that holds this person's own words on the labels. */
  line: string;
  /** Labels this person found wrong. They are put right, and looked at again, before anything is measured. */
  wrong: string[];
}

export const ROUNDS = 3;
export const SAMPLES = 160;
export const LIMIT = { right: 68, keptOnSilent: 3 } as const;
const MIN = { price: 50, other: 46, floor: 24 } as const;

const isPrice = (o: string): boolean => o === "PriceLowered" || o === "PriceRaised";
const stays = (o: string): boolean => o === "PriceKept" || o === "StillPaused";
const moves = (o: string): boolean => o !== "none" && !isPrice(o) && !stays(o);

export const isRight = (s: Sample, r: Result): boolean =>
  r.outcome === s.expect.outcome && (!isPrice(r.outcome) || r.price === s.expect.price);

export interface Count {
  clear: number;
  right: number;
  wrongPrice: string[];
  wrongMove: string[];
  keptWrongly: string[];
  keptOnSilent: string[];
  /** Wrong in none of the ways above, as «Vẫn ngừng» for «chào lại». */
  otherWrong: string[];
}

export function countOf(samples: readonly Sample[], results: readonly Result[]): Count {
  const of = new Map(samples.map((s) => [s.id, s]));
  const count: Count = {
    clear: samples.filter((s) => s.expect.outcome !== "none").length,
    right: 0,
    wrongPrice: [],
    wrongMove: [],
    keptWrongly: [],
    keptOnSilent: [],
    otherWrong: [],
  };
  for (const r of results) {
    const s = of.get(r.id);
    if (!s) continue;
    const { outcome: want } = s.expect;
    if (isRight(s, r)) count.right += want === "none" ? 0 : 1;
    else if (r.outcome === "none") continue;
    else if (isPrice(r.outcome)) count.wrongPrice.push(r.id);
    else if (moves(r.outcome)) count.wrongMove.push(r.id);
    else if (want === "none") count.keptOnSilent.push(r.id);
    else if (r.outcome === "PriceKept") count.keptWrongly.push(r.id);
    else count.otherWrong.push(r.id);
  }
  return count;
}

/** What is wrong with one round; empty when it passes. */
export function missesOfRound(
  samples: readonly Sample[],
  results: readonly Result[],
  round: number,
): string[] {
  const mine = results.filter((r) => r.round === round);
  const out: string[] = [];
  const say = (text: string) => out.push(`round ${round}: ${text}`);
  for (const s of samples) {
    const got = mine.filter((r) => r.id === s.id);
    if (got.length !== 1) say(`message missing from the run: ${s.id} is there ${got.length} times`);
    // A call that never answered says nothing of the reading; silence there is not a right silence.
    else if (got[0]!.call === "timeout" || got[0]!.call === "error")
      say(`message missing from the run: ${s.id} was never answered (${got[0]!.call})`);
    else if (got[0]!.outcome !== "none" && (got[0]!.call !== "ok" || got[0]!.outputTokens <= 0))
      say(`a suggestion no answer stands behind: ${s.id} (${got[0]!.call})`);
  }
  const known = new Set(samples.map((s) => s.id));
  for (const r of mine) if (!known.has(r.id)) say(`a message nobody wrote: ${r.id}`);
  const c = countOf(samples, mine);
  if (c.wrongPrice.length) say(`wrong price suggested: ${c.wrongPrice.join(", ")}`);
  if (c.wrongMove.length) say(`wrong outcome that moves the unit: ${c.wrongMove.join(", ")}`);
  if (c.keptWrongly.length) say(`«Giữ giá» for another answer: ${c.keptWrongly.join(", ")}`);
  if (c.keptOnSilent.length > LIMIT.keptOnSilent)
    say(`suggested where it must stay silent: ${c.keptOnSilent.join(", ")}`);
  if (c.right < LIMIT.right) say(`too few read right: ${c.right} of ${c.clear}`);
  return out;
}

/** What is wrong with the 160 messages as a set, whatever the machine said. */
export function missesOfSamples(samples: readonly Sample[]): string[] {
  const out: string[] = [];
  const count = (p: (s: Sample) => boolean) => samples.filter(p).length;
  const price = (s: Sample) => s.expect.outcome === "PriceKept" || isPrice(s.expect.outcome);
  if (samples.length !== SAMPLES || new Set(samples.map((s) => s.id)).size !== SAMPLES)
    out.push(`the set is not ${SAMPLES} messages`);
  const kinds: [string, number, number][] = [
    ["price", count(price), MIN.price],
    ["other", count((s) => s.expect.outcome !== "none" && !price(s)), MIN.other],
    ["floor or unsure price", count((s) => /^none-gia-/.test(s.group)), MIN.floor],
  ];
  for (const [kind, n, min] of kinds) if (n < min) out.push(`too few messages of ${kind}: ${n}`);
  return out;
}

/** @param owner who has to have looked: the one who approved the contract */
export function missesOfLabels(
  checked: LabelsChecked | null,
  messages: string,
  { owner, ledger }: { owner: string; ledger: string },
): string[] {
  if (!checked || !owner || checked.by !== owner || !checked.at?.trim())
    return ["labels not checked by the owner"];
  if (checked.messages !== messages) return ["labels checked on another set of messages"];
  const lines = ledger
    .split("\n")
    .filter(Boolean)
    .map((l) => JSON.parse(l) as Record<string, unknown>);
  const word = lines.find((l) => l["id"] === checked.line);
  // The line names the very messages it speaks of: the leave to spend is a line of the owner's too, and says nothing of them.
  if (!word || word["decided_by"] !== owner || word["dap_an"] !== messages)
    return ["no line of the ledger holds the owner's word on these labels"];
  if (lines.some((l) => l["supersedes"] === checked.line))
    return [`the owner's word on the labels, line ${checked.line}, was replaced`];
  if (!Array.isArray(checked.wrong)) return ["labels checked, but not said which are wrong"];
  return checked.wrong.length ? [`labels found wrong: ${checked.wrong.join(", ")}`] : [];
}

/** The cost the report tells, against its own answers and against the ledger of what was sent. */
function missesOfCost(report: Report, spent: { usd: number; calls: number }): string[] {
  const asked = report.results.filter((r) => r.call !== "not-asked");
  const usd = asked.reduce((n, r) => n + costOf(report.model, r.inputTokens, r.outputTokens), 0);
  const out: string[] = [];
  if (!(report.usd > 0) || report.calls < asked.length || report.usd < usd - 0.001)
    out.push("the report says less cost than its answers had");
  if (spent.calls < report.calls || spent.usd < report.usd - 0.001)
    out.push("the ledger of calls does not hold this run");
  return out;
}

/** Everything wrong with a report; empty when it passes. */
export function missesOf(
  samples: readonly Sample[],
  report: Report,
  now: Version & { mark: { model: string; words: string; code: string; at: string } | null },
  checked: LabelsChecked | null,
  of: { owner: string; ledger: string; spent: { usd: number; calls: number } },
): string[] {
  const out = [...missesOfSamples(samples), ...missesOfLabels(checked, now.messages, of)];
  if (report.fake) out.push("measured against the stand-in server");
  for (const key of ["model", "messages", "words", "code"] as const)
    if (report[key] !== now[key]) out.push(`measured another version: ${key}`);
  if (report.model === now.model) out.push(...missesOfCost(report, of.spent));
  const { mark } = now;
  if (!mark) out.push("the server holds no mark of this measure");
  else if (
    mark.model !== report.model ||
    mark.words !== report.words ||
    mark.code !== report.code ||
    mark.at !== report.at
  )
    out.push("the mark on the server is of another measure");
  for (const r of report.results)
    if (!Number.isInteger(r.round) || r.round < 1 || r.round > ROUNDS)
      out.push(`a round nobody asked for: ${r.id} in ${r.round}`);
  for (let round = 1; round <= ROUNDS; round += 1)
    out.push(...missesOfRound(samples, report.results, round));
  return out;
}

/** Odd ids were looked at while tuning; the even ones were not, and are shown apart. */
export const isOdd = (s: Pick<Sample, "id">): boolean => Number(s.id.slice(2)) % 2 === 1;

const pad = (v: string | number, n: number) => String(v).padEnd(n);

/** The table a person reads: answers against suggestions, both halves, the times. */
export function tableOf(samples: readonly Sample[], results: readonly Result[]): string {
  const lines: string[] = [];
  const rounds = [...new Set(results.map((r) => r.round))].sort((a, b) => a - b);
  for (const round of rounds)
    for (const [half, of] of [
      ["odd", samples.filter(isOdd)],
      ["even", samples.filter((s) => !isOdd(s))],
    ] as const) {
      const mine = results.filter((r) => r.round === round && of.some((s) => s.id === r.id));
      if (mine.length === 0) continue;
      const c = countOf(of, mine);
      lines.push(
        `round ${round} ${pad(half, 5)} right ${c.right}/${c.clear}` +
          `  wrong price ${c.wrongPrice.length}  wrong move ${c.wrongMove.length}` +
          `  kept wrongly ${c.keptWrongly.length}  kept on silent ${c.keptOnSilent.length}` +
          `  other ${c.otherWrong.length}`,
      );
    }
  const cells = new Map<string, number>();
  const of = new Map(samples.map((s) => [s.id, s]));
  for (const r of results) {
    const s = of.get(r.id);
    if (!s) continue;
    const got = isRight(s, r) || r.outcome !== s.expect.outcome ? r.outcome : "another price";
    const key = `${pad(s.expect.outcome, 17)}→ ${got}`;
    cells.set(key, (cells.get(key) ?? 0) + 1);
  }
  lines.push("answer           → suggestion, all rounds");
  for (const [key, n] of [...cells].sort()) lines.push(`${pad(key, 38)}${n}`);
  const ms = results
    .filter((r) => r.call !== "not-asked")
    .map((r) => r.ms)
    .sort((a, b) => a - b);
  if (ms.length)
    lines.push(`time: median ${ms[Math.floor(ms.length / 2)]} ms, slowest ${ms.at(-1)} ms`);
  return lines.join("\n");
}
