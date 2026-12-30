/**
 * The measure of row ZL-6 (AC-10), run again by row ZL-8a (AC-13), which changed what is read: the 160 sample replies
 * through the very functions the server uses. The samples and their checked labels stay in the record of ZL-6, which is
 * only read; the owner's line, every call and every result are in the record of ZL-8a. It costs money, so
 * it runs only on the owner's word, only after a person checked the labels, and stops at the owner's ceiling.
 *
 *   node --conditions=react-server --import tsx evals/tra-loi-thanh-ket-qua-goi/run.ts --loi-chu-kho <id> [--nua-le]
 *   … run.ts --may-gia [--vao <folder>] [--loi-chu-kho <id>] [--hoi-khoa]    a dry run against a stand-in server: no
 *     money, its own files under .acceptance-runs/; with an id, under that line's ceiling
 *
 * The key is typed by the owner, unseen, once everything else is in order, and lives in this process alone: it is read
 * from no file and no variable, and written nowhere. --hoi-khoa asks for one in a dry run too, to try just that.
 *
 * --nua-le: the odd half once, for tuning. Without it: all of them three times, a round at a time, and a round that
 * fails ends the run there, since the report could not pass any more. Then the messages added later, in two groups that
 * no limit counts: codes beside a price, and an owner who offers a price for another home. --chi-them runs those alone.
 *
 * Every answer is written down as it comes. A run that was cut off, reached the ceiling or got no answers any more goes
 * on where it stopped when the same command is given again; what was answered is not asked, or paid for, twice.
 */
import { createHash, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";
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
  countOf,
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
import { isAnswered, Progress } from "./tung-luot";

const ROOT = resolve(fileURLToPath(new URL("../..", import.meta.url)));
export const RECORD = join(ROOT, "_acceptance/tra-loi-thanh-ket-qua-goi");
export const EVIDENCE = join(RECORD, "evidence");
/** Every decision of a row, the owner's own among them. */
export const ledgerOf = (record = RECORD): string =>
  readFileSync(join(record, "decisions.jsonl"), "utf8");

/** Every call sent for row ZL-6, and what it cost. */
export const CALLS = join(EVIDENCE, "so-lan-do.jsonl");
/** Who approved the contract of a row: whose word allows the spending, and who looks at the labels. */
export const ownerOf = (record = RECORD): string =>
  /^approved_by: *(.+)$/m.exec(readFileSync(join(record, "contract.md"), "utf8"))?.[1]?.trim() ??
  "";

/** Where the measure is written now: the record of row ZL-8a. */
export const RECORD_NOW = join(ROOT, "_acceptance/ket-ban-va-nhan-tin-khach");
export const EVIDENCE_NOW = join(RECORD_NOW, "evidence");
export const CALLS_NOW = join(EVIDENCE_NOW, "so-lan-do.jsonl");

/** The made-up names the samples are written with. */
const NAMES: Names = { owner: ["Ví Dụ"], company: ["Mẫu"] };
const AT_ONCE = 4;
/** A call that never answered is sent once more; it is a call of its own, counted and paid for. */
const TRIES = 2;
/** So many messages in a row without an answer: the service is away, and each would cost the most a call can. */
const AWAY = 8;

/** SHA-256 of the price rule, which another row changes too: told beside every result. It is a part of `code` as well. */
const priceRules = (): string =>
  createHash("sha256")
    .update(readFileSync(join(ROOT, "src/modules/listings/edit-rules.ts")))
    .digest("hex");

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
  /** What an earlier run was answered: not asked again. */
  done?: readonly Result[];
  /** Called with each result as it comes. */
  keep?: (result: Result) => void;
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

/** The results so far, and what ended the run before its end, if anything did: it may go on later. */
export async function measure(
  of: Measuring,
): Promise<{ results: Result[]; stopped: false | "ceiling" | "no answers" }> {
  const results: Result[] = [...(of.done ?? [])];
  let away = 0;
  for (let round = 1; round <= of.rounds; round += 1) {
    const there = new Set(results.filter((r) => r.round === round).map((r) => r.id));
    const waiting = of.samples.filter((s) => !there.has(s.id));
    let stopped: false | "ceiling" | "no answers" = false;
    const worker = async () => {
      for (let next = waiting.shift(); next && !stopped; next = waiting.shift())
        try {
          const result = await readOne(next, round, of);
          results.push(result);
          of.keep?.(result);
          away = isAnswered(result) ? 0 : away + 1;
          if (away >= AWAY) stopped = "no answers";
        } catch (err) {
          if (!(err instanceof CeilingReached)) throw err;
          stopped = "ceiling";
        }
    };
    await Promise.all(Array.from({ length: AT_ONCE }, worker));
    if (stopped) return { results, stopped };
    // Nothing is judged on a round that is not whole: the few that got no answer are asked when the run goes on.
    if (results.some((r) => r.round === round && !isAnswered(r)))
      return { results, stopped: "no answers" };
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

const valueOf = (args: string[], name: string): string | undefined =>
  args.includes(name) ? (args[args.indexOf(name) + 1] ?? "") : undefined;

interface Setting {
  out: string;
  model: string;
  client: LLMClient;
  purse: Purse;
  ceiling: { usd: number; calls: number };
  fake: boolean;
}

/** The groups no limit counts: what each is, where its messages are and where its answers go. */
const ADDED = {
  added: {
    note: "added later, nobody checked the answers, counted in no limit",
    messages: join(EVIDENCE, "mau-tin-them.json"),
    file: "do-them.json",
  },
  bought: {
    note: "an owner offers a price for another home (row ZL-8a): a number to know, counted in no limit",
    messages: join(EVIDENCE_NOW, "mau-tin-mua-can-khac.json"),
    file: "do-mua-can-khac.json",
  },
} as const;
type AddedKind = keyof typeof ADDED;

/** One group of messages, from where an earlier run left it: null when it was stopped and may go on. */
async function group(
  of: Setting,
  mine: readonly Sample[],
  version: Version,
  kind: "whole" | "half" | AddedKind,
): Promise<{ results: Result[]; calls: number; usd: number; again: number } | null> {
  const progress = new Progress(join(of.out, `dang-do-${kind}.jsonl`), { kind, ...version });
  const { before, done, again } = progress.open(of.purse.spent());
  if (done.length) console.log(`${kind}: goes on after ${done.length} answers`);
  const { results, stopped } = await measure({
    samples: mine,
    rounds: kind === "half" ? 1 : ROUNDS,
    client: of.client,
    model: of.model,
    purse: of.purse,
    done,
    keep: (r) => progress.add(r),
    goOn: (sofar, round) => {
      if (kind in ADDED) return true;
      const misses = missesOfRound(mine, sofar, round);
      if (kind === "whole" && misses.length) console.log(misses.join("\n"));
      return misses.length === 0;
    },
  });
  const spent = of.purse.spent();
  const calls = spent.calls - before.calls;
  const usd = spent.usd - before.usd;
  console.log(tableOf(mine, results));
  console.log(
    `${kind}: ${calls} calls, ${usd.toFixed(2)} USD; ` +
      `so far ${spent.calls}/${of.ceiling.calls} calls, ${spent.usd.toFixed(2)}/${of.ceiling.usd} USD`,
  );
  if (stopped) {
    console.log(
      stopped === "ceiling"
        ? "the owner's ceiling is reached: stop and ask"
        : "stopped: some messages got no answer; the same command goes on from here",
    );
    return null;
  }
  progress.close();
  return { results, calls, usd: Number(usd.toFixed(4)), again };
}

/** An earlier file is kept beside the new one: a run that failed is a part of the evidence. */
function write(file: string, report: { at: string }): void {
  if (existsSync(file)) {
    const at = readJson<Report>(file).at.replace(/[^0-9TZ]/g, "");
    renameSync(file, file.replace(/\.json$/, `-${at}.json`));
  }
  writeFileSync(file, `${JSON.stringify(report, null, 1)}\n`);
  console.log(`written: ${file}`);
}

const inOrder = (results: readonly Result[]) =>
  [...results].sort((a, b) => a.round - b.round || a.id.localeCompare(b.id));

/** One group that counts in no limit: told apart, and written to a file of its own. */
async function added(of: Setting, kind: AddedKind, version: Version): Promise<boolean> {
  const { note, messages, file } = ADDED[kind];
  const { samples, hash } = samplesOf(messages);
  const its = { ...version, messages: hash };
  console.log(`\n${note}:`);
  const got = await group(of, samples, its, kind);
  if (!got) return false;
  const c = countOf(samples, got.results);
  const bad = [...c.wrongPrice, ...c.wrongMove, ...c.keptWrongly];
  if (bad.length) console.log(`TELL AT ONCE: wrong among these messages: ${bad.join(", ")}`);
  const { again: _again, ...rest } = got;
  write(join(of.out, file), {
    ...its,
    at: new Date().toISOString(),
    fake: of.fake,
    note,
    wrong: bad,
    ...rest,
    results: inOrder(got.results),
  } as { at: string });
  return true;
}

/** The terminal shows nothing of what is typed, and a pipe is refused: the command before it would keep the key. */
async function askUnseen(question: string): Promise<string> {
  if (!process.stdin.isTTY) throw new Error("refused: the key is typed in a terminal, not piped");
  const from = "../../tools/deploy/dat-khoa.mjs";
  const { terminalAsk } = (await import(from)) as { terminalAsk: () => typeof askUnseen };
  return terminalAsk()(question);
}

/** A client with the key the owner types, once Claude took that key. */
export async function clientOf(baseURL: string, ask = askUnseen): Promise<Anthropic> {
  const apiKey = await ask("Dán khoá Claude rồi bấm Enter (chữ dán không hiện ra):");
  if (!apiKey) throw new Error("Chưa có khoá, nên chưa gọi lần nào. Chạy lại lệnh này.");
  // The address by name: a variable of this machine may point the client at a stand-in. No log of the SDK, no other token.
  const client = new Anthropic({ baseURL, apiKey, authToken: null, logLevel: "off" });
  // Free of charge, and it says at once whether the key is good: a bad one would cost eight calls of the ledger.
  await client.get("/v1/models?limit=1", { maxRetries: 1, timeout: 15_000 }).catch((err) => {
    const status = err instanceof Anthropic.APIError ? err.status : undefined;
    throw new Error(
      status === 401 || status === 403
        ? `Claude không nhận khoá này (mã ${status}), nên chưa gọi lần nào. Xem lại khoá rồi chạy lại lệnh này.`
        : `Chưa nối được với Claude (${status ? `mã ${status}` : "mạng"}), nên chưa gọi lần nào. Chạy lại lệnh này.`,
    );
  });
  console.log("Khoá dùng được. Bắt đầu đo.");
  return client;
}

async function main(args: string[]): Promise<number> {
  const fake = args.includes("--may-gia");
  const half = args.includes("--nua-le");
  const { samples, hash } = samplesOf();
  const more = Object.values(ADDED).flatMap((g) => samplesOf(g.messages).samples);
  const model = modelName();
  const version: Version = { model, messages: hash, ...readingHash() };
  const rules = priceRules();

  const id = valueOf(args, "--loi-chu-kho");
  const allowed = () => ceilingFrom(ledgerOf(RECORD_NOW), id ?? "", ownerOf(RECORD_NOW));
  let client: LLMClient;
  let ceiling;
  let purse: Purse;
  let out = EVIDENCE_NOW;
  let stop = async () => {};
  if (fake) {
    const { startFakeClaude } = await import("../../tests/support/fake-claude-server");
    const answer = rightAnswers([...samples, ...more]);
    const server = await startFakeClaude((r) =>
      // As Claude does with a key it does not know; the stand-in knows one by its first letters.
      args.includes("--hoi-khoa") &&
      !String(r.headers["authorization"]).startsWith("Bearer sk-ant-")
        ? { as: "status", status: 401 }
        : { as: "json", value: answer(String(r.body.messages?.[0]?.content)) },
    );
    stop = server.stop;
    client = args.includes("--hoi-khoa")
      ? await clientOf(server.url)
      : new Anthropic({ baseURL: server.url, apiKey: "stand-in" });
    ceiling = id === undefined ? { usd: 1_000, calls: 100_000 } : allowed();
    const folder = basename(valueOf(args, "--vao") ?? `may-gia-${Date.now()}`);
    out = join(ROOT, ".acceptance-runs/tra-loi-thanh-ket-qua-goi", folder);
    mkdirSync(out, { recursive: true });
    purse = new Purse(join(out, "so-lan-do.jsonl"), ceiling, id === undefined ? [] : [CALLS]);
  } else {
    if (id === undefined)
      throw new Error("refused: --loi-chu-kho <id of the owner's line in decisions.jsonl>");
    ceiling = allowed();
    purse = new Purse(CALLS_NOW, ceiling, [CALLS]);
    // Before the key is asked for: a ledger that cannot be read stops here.
    purse.spent();
    const checkedFile = join(EVIDENCE, "nhan-soi.json");
    const labels = missesOfLabels(
      existsSync(checkedFile) ? readJson<LabelsChecked>(checkedFile) : null,
      hash,
      { owner: ownerOf(), ledger: ledgerOf() },
    );
    if (labels.length) throw new Error(`refused: ${labels.join("; ")}`);
    client = await clientOf("https://api.anthropic.com");
  }

  const told = () => {
    const { usd, calls } = purse.spent();
    console.log(
      `\nĐã tiêu tới nay: ${usd.toFixed(2)} trên ${ceiling.usd} USD, ${calls} trên ${ceiling.calls} lần gọi. ` +
        `Đứt giữa chừng thì chạy lại đúng lệnh này, máy đo tiếp từ chỗ dừng.\n` +
        `Luật đọc giá edit-rules.ts: ${rules}`,
    );
  };
  // A handler runs between two steps, never inside one: the ledger is whole and its lock is gone when this process ends.
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
    process.once(signal, () => {
      told();
      process.exit(130);
    });
  const setting: Setting = { out, model, client, purse, ceiling, fake };
  const runAdded = async () =>
    (await added(setting, "added", version)) && (await added(setting, "bought", version));
  const mine = half ? samples.filter(isOdd) : samples;
  try {
    if (args.includes("--chi-them")) return (await runAdded()) ? 0 : 1;
    const got = await group(setting, mine, version, half ? "half" : "whole");
    if (!got) return 1;
    const { results } = got;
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
    if (half) return 0;
    const report: Report = {
      ...version,
      priceRules: rules,
      at: new Date().toISOString(),
      fake,
      calls: got.calls,
      usd: got.usd,
      unanswered: got.again,
      results: inOrder(results),
    };
    write(join(out, "do-may.json"), report);
    const last = Math.max(0, ...results.map((r) => r.round));
    const passed = last === ROUNDS && missesOfRound(mine, results, last).length === 0;
    await runAdded();
    return passed ? 0 : 1;
  } finally {
    told();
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
