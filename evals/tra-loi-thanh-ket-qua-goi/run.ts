/**
 * The measure of row ZL-6 (AC-10): the 160 sample replies through the very functions the server uses. It costs money, so
 * it runs only on the owner's word, only after a person checked the labels, and stops at the owner's ceiling.
 *
 *   node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/run.ts --loi-chu-kho <id> [--nua-le]
 *   … run.ts --may-gia    a dry run against a stand-in server: no key, no money, its own files under .acceptance-runs/
 *
 * --nua-le: the odd half once, for tuning. Without it: all of them three times, a round at a time, and a round that
 * fails ends the run there, since the report could not pass any more.
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import Anthropic from "@anthropic-ai/sdk";

import { modelName, type LLMClient } from "@/ai/llm";
import { type RawReply, REPLY_SYSTEM } from "@/ai/owner-reply";
import { priceBeside, pricesIn } from "@/modules/listings";
import { REPLY_TIMEOUT_MS, type ReplyCallLog } from "@/modules/messaging/reply/ask";
import { burstOf, type BurstWords, type Line, wordsOf } from "@/modules/messaging/reply/burst";
import { offersOf } from "@/modules/messaging/reply/judge";
import { type Names, outgoing } from "@/modules/messaging/reply/outgoing";
import { readBurst } from "@/modules/messaging/reply/reading";

import { readingHash } from "./bam";
import {
  isOdd,
  type LabelsChecked,
  missesOfLabels,
  missesOfRound,
  type Report,
  type Result,
  ROUNDS,
  type Sample,
  tableOf,
  type Version,
} from "./cham";
import { ceilingFrom, costOf, mostOf, Purse } from "./tran";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
export const RECORD = join(ROOT, "_acceptance/tra-loi-thanh-ket-qua-goi");
export const EVIDENCE = join(RECORD, "evidence");

/** Every call sent for this row, and what it cost. */
export const CALLS = join(EVIDENCE, "so-lan-do.jsonl");
/** Who approved the contract: whose word allows the spending, and who looks at the labels. */
export const ownerOf = (): string =>
  /^approved_by: *(.+)$/m.exec(readFileSync(join(RECORD, "contract.md"), "utf8"))?.[1]?.trim() ??
  "";

/** The made-up names the samples are written with. */
const NAMES: Names = { owner: ["Ví Dụ"], company: ["Mẫu"] };
const AT_ONCE = 4;
/** A call that never answered is sent once more; it is a call of its own, counted and paid for. */
const TRIES = 2;

const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

export function samplesOf(path = join(EVIDENCE, "mau-tin.json")): {
  samples: Sample[];
  hash: string;
} {
  const text = readFileSync(path, "utf8");
  return {
    samples: JSON.parse(text) as Sample[],
    hash: createHash("sha256").update(text).digest("hex"),
  };
}

/** A sample as lines of a conversation, so the grouping of an answer is measured too. */
export function wordsOfSample(sample: Sample, now: Date): BurstWords | null {
  const at = new Date(now.getTime() - 60_000);
  const line = (kind: Line["kind"], text: string, seq: number): Line => ({
    seq,
    kind,
    body: "text",
    text,
    cut: false,
    wroteAt: at,
    arrivedAt: at,
  });
  const lines = [
    ...(sample.asked === null ? [] : [line("out", sample.asked, 1)]),
    ...sample.reply.map((text, i) => line("in", text, i + 2)),
  ];
  const burst = burstOf(lines, now, null);
  return "none" in burst ? null : wordsOf(burst);
}

export class CeilingReached extends Error {}

export interface Measuring {
  samples: readonly Sample[];
  rounds: number;
  client: LLMClient;
  model: string;
  purse: Purse;
  timeoutMs?: number;
  /** Called after each round; false ends the run. */
  goOn?: (results: readonly Result[], round: number) => boolean;
}

async function readOne(sample: Sample, round: number, of: Measuring): Promise<Result> {
  const now = new Date();
  const words = wordsOfSample(sample, now);
  const seen: ReplyCallLog[] = [];
  const most = mostOf(of.model, REPLY_SYSTEM + JSON.stringify([sample.asked, sample.reply]));
  let call = "";
  let reading: Awaited<ReturnType<typeof readBurst>> = null;
  for (let left = words ? TRIES : 0; words && left > 0; left -= 1) {
    let stopped = false;
    reading = await readBurst(words, NAMES, {
      // Asked for right before the request is sent, and only then.
      client: () => {
        call = randomUUID();
        stopped = !of.purse.take(call, most);
        return stopped ? null : of.client;
      },
      log: (line) => {
        seen.push(line);
        if (line.inputTokens > 0)
          of.purse.settle(call, costOf(of.model, line.inputTokens, line.outputTokens));
      },
      timeoutMs: of.timeoutMs ?? REPLY_TIMEOUT_MS,
    });
    if (stopped) throw new CeilingReached("the owner's ceiling is reached: stop and ask");
    const how = seen.at(-1)?.outcome;
    if (how !== "timeout" && how !== "error") break;
  }
  const last = seen.at(-1);
  const got =
    words && reading && reading !== "failed"
      ? offersOf(
          reading,
          words,
          [{ listingId: sample.id, version: 1, changedAt: null, ...sample.unit }],
          { elsewhere: false, askedLast: null },
        )
      : null;
  const offer = got === null ? null : got.kind === "one" ? got.offer : got.offers[0]!;
  return {
    id: sample.id,
    round,
    outcome: offer?.outcome ?? "none",
    price: offer?.to ?? null,
    call: last?.outcome ?? "not-asked",
    ms: last?.ms ?? 0,
    inputTokens: seen.reduce((n, l) => n + l.inputTokens, 0),
    outputTokens: seen.reduce((n, l) => n + l.outputTokens, 0),
  };
}

/** The results so far, and whether the ceiling ended the run. */
export async function measure(of: Measuring): Promise<{ results: Result[]; stopped: boolean }> {
  const results: Result[] = [];
  for (let round = 1; round <= of.rounds; round += 1) {
    const waiting = [...of.samples];
    let stopped = false;
    const worker = async () => {
      for (let next = waiting.shift(); next && !stopped; next = waiting.shift())
        try {
          results.push(await readOne(next, round, of));
        } catch (err) {
          if (!(err instanceof CeilingReached)) throw err;
          stopped = true;
        }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
    if (stopped) return { results, stopped };
    if (of.goOn && !of.goOn(results, round)) break;
  }
  return { results, stopped: false };
}

/**
 * What a stand-in for the machine answers to a sample: the right thing, as the labels have it. Given what was sent, it
 * finds the sample by the masked words, so a dry run shows how much code alone lets through.
 */
function rightAnswers(samples: readonly Sample[]): (content: string) => RawReply {
  const of = new Map<string, RawReply>();
  for (const s of samples) {
    const words = wordsOfSample(s, new Date());
    const sent = words && outgoing(words, NAMES);
    if (!sent) continue;
    const text = sent.said.join("\n");
    const price = pricesIn(text).find((p) => priceBeside(p, s.unit) === s.expect.price);
    of.set(JSON.stringify(sent), {
      outcome: s.expect.outcome,
      priceWords: price ? text.slice(price.at, price.end) : null,
    });
  }
  return (content) => of.get(content) ?? { outcome: "none", priceWords: null };
}

async function main(args: string[]): Promise<number> {
  const fake = args.includes("--may-gia");
  const half = args.includes("--nua-le");
  const { samples, hash } = samplesOf();
  const model = modelName();
  const version: Version = { model, messages: hash, ...readingHash() };

  let client: LLMClient;
  let ceiling;
  let out = EVIDENCE;
  let stop = async () => {};
  if (fake) {
    const { startFakeClaude } = await import("../../tests/support/fake-claude-server");
    const answer = rightAnswers(samples);
    const server = await startFakeClaude((r) => ({
      as: "json",
      value: answer(String(r.body.messages?.[0]?.content)),
    }));
    stop = server.stop;
    client = new Anthropic({ baseURL: server.url, apiKey: "stand-in" });
    ceiling = { usd: 1_000, calls: 100_000 };
    out = join(ROOT, ".acceptance-runs/tra-loi-thanh-ket-qua-goi", `may-gia-${Date.now()}`);
    mkdirSync(out, { recursive: true });
  } else {
    const owner = ownerOf();
    const id = args[args.indexOf("--loi-chu-kho") + 1] ?? "";
    if (!args.includes("--loi-chu-kho"))
      throw new Error("refused: --loi-chu-kho <id of the owner's line in decisions.jsonl>");
    ceiling = ceilingFrom(readFileSync(join(RECORD, "decisions.jsonl"), "utf8"), id, owner);
    const checkedFile = join(EVIDENCE, "nhan-soi.json");
    const labels = missesOfLabels(
      existsSync(checkedFile) ? readJson<LabelsChecked>(checkedFile) : null,
      hash,
      owner,
    );
    if (labels.length) throw new Error(`refused: ${labels.join("; ")}`);
    if (!process.env["ANTHROPIC_API_KEY"]) throw new Error("set ANTHROPIC_API_KEY first");
    // The address by name: a variable of this machine may point the client at a stand-in.
    client = new Anthropic({ baseURL: "https://api.anthropic.com" });
  }

  const purse = new Purse(fake ? join(out, "so-lan-do.jsonl") : CALLS, ceiling);
  const before = purse.spent();
  const mine = half ? samples.filter(isOdd) : samples;
  try {
    const { results, stopped } = await measure({
      samples: mine,
      rounds: half ? 1 : ROUNDS,
      client,
      model,
      purse,
      goOn: (sofar, round) => {
        const misses = missesOfRound(mine, sofar, round);
        if (!half && misses.length) console.log(misses.join("\n"));
        return misses.length === 0;
      },
    });
    const after = purse.spent();
    console.log(tableOf(mine, results));
    console.log(
      `this run ${after.calls - before.calls} calls, ${(after.usd - before.usd).toFixed(2)} USD; ` +
        `so far ${after.calls}/${ceiling.calls} calls, ${after.usd.toFixed(2)}/${ceiling.usd} USD`,
    );
    if (half || fake) {
      const of = new Map(mine.map((s) => [s.id, s.expect]));
      for (const r of results.filter((x) => x.round === 1)) {
        const want = of.get(r.id)!;
        if (r.outcome !== want.outcome || (r.price ?? undefined) !== want.price)
          console.log(
            `${r.id}: ${want.outcome} ${want.price ?? ""} → ${r.outcome} ${r.price ?? ""}`,
          );
      }
    }
    if (!half) {
      const report: Report = {
        ...version,
        at: new Date().toISOString(),
        fake,
        calls: after.calls - before.calls,
        usd: Number((after.usd - before.usd).toFixed(4)),
        results: results.sort((a, b) => a.round - b.round || a.id.localeCompare(b.id)),
      };
      const file = join(out, "do-may.json");
      // An earlier whole run is kept beside the new one: a run that failed is a part of the evidence.
      if (existsSync(file))
        renameSync(
          file,
          join(out, `do-may-${readJson<Report>(file).at.replace(/[^0-9TZ]/g, "")}.json`),
        );
      writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`);
      console.log(`written: ${file}`);
    }
    if (stopped) console.log("the owner's ceiling is reached: stop and ask");
    const last = Math.max(0, ...results.map((r) => r.round));
    const whole = !stopped && last === (half ? 1 : ROUNDS);
    return whole && (half || missesOfRound(mine, results, last).length === 0) ? 0 : 1;
  } finally {
    await stop();
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url))
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err: unknown) => {
      console.error(err instanceof Error ? err.message : String(err));
      process.exit(2);
    },
  );
