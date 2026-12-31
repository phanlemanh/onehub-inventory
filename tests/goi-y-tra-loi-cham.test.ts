// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-10): how the paid measure is judged, and that it cannot spend past what the
// owner allowed. Every call here goes to a stand-in server.
import { execFile, spawn } from "node:child_process";
import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { promisify } from "node:util";

import Anthropic from "@anthropic-ai/sdk";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import {
  type LabelsChecked,
  missesOf,
  type Report,
  type Result,
  type Sample,
} from "../evals/tra-loi-thanh-ket-qua-goi/cham";
import {
  clientOf,
  measure,
  samplesOf,
  wordsOfSample,
} from "../evals/tra-loi-thanh-ket-qua-goi/run";
import { ceilingFrom, costOf, mostOf, Purse } from "../evals/tra-loi-thanh-ket-qua-goi/tran";
import { Progress } from "../evals/tra-loi-thanh-ket-qua-goi/tung-luot";
import { type FakeClaude, startFakeClaude } from "./support/fake-claude-server";
import { tempDir } from "./support/temp-dir";

const MODEL = "claude-opus-5-5";
const { samples, hash } = samplesOf();
const version = { model: MODEL, messages: hash, words: "w", code: "c" };
const at = "2026-12-25T00:00:00Z";
const mark = { model: MODEL, words: "w", code: "c", at };
const LINE = "d-20261226T000000Z-1";
const checked: LabelsChecked = {
  by: "[Tên]",
  at: "2026-12-25",
  messages: hash,
  line: LINE,
  wrong: [],
};
const word = { id: LINE, decided_by: "[Tên]", dap_an: hash };
const ledger = JSON.stringify(word);
const spent = { usd: 6, calls: 480 };

const right = (s: Sample, round: number): Result => ({
  id: s.id,
  round,
  outcome: s.expect.outcome,
  price: s.expect.price ?? null,
  call: "ok",
  ms: 900,
  inputTokens: 1,
  outputTokens: 1,
});
/** A whole report where everything is right, with some results of round 2 changed. */
function report(change: (s: Sample, r: Result) => Partial<Result> | null = () => ({})): Report {
  const results = [1, 2, 3].flatMap((round) =>
    samples.flatMap((s) => {
      const r = right(s, round);
      const other = round === 2 ? change(s, r) : {};
      return other === null ? [] : [{ ...r, ...other }];
    }),
  );
  return { ...version, at, fake: false, calls: 480, usd: 6, results };
}
const misses = (
  r: Report,
  now: Partial<Parameters<typeof missesOf>[2]> = {},
  labels = checked,
  of = {},
) =>
  missesOf(samples, r, { ...version, mark, ...now }, labels, {
    owner: "[Tên]",
    ledger,
    spent,
    ...of,
  });
/** The first `n` samples of a kind, by id. */
const first = (n: number, kind: (s: Sample) => boolean) =>
  new Set(
    samples
      .filter(kind)
      .slice(0, n)
      .map((s) => s.id),
  );
const silent = (s: Sample) => s.expect.outcome === "none";

describe("how the measure is judged", () => {
  it("passes when everything is right", () => {
    expect(misses(report())).toEqual([]);
  });

  it("allows no wrong price, on a clear message or a silent one", () => {
    const one = first(1, (s) => s.expect.price !== undefined);
    const quiet = first(1, silent);
    for (const bad of [
      report((s) => (one.has(s.id) ? { price: 1 } : {})),
      report((s) => (quiet.has(s.id) ? { outcome: "PriceLowered", price: 1 } : {})),
    ])
      expect(misses(bad).join()).toContain("round 2: wrong price suggested");
  });

  it("allows no wrong outcome that moves the unit, and no «Giữ giá» for another answer", () => {
    const quiet = first(1, silent);
    const deposit = first(1, (s) => s.expect.outcome === "Deposited");
    const lowered = first(1, (s) => s.expect.outcome === "PriceLowered");
    expect(misses(report((s) => (quiet.has(s.id) ? { outcome: "Deposited" } : {}))).join()).toMatch(
      /moves the unit/,
    );
    for (const some of [deposit, lowered])
      expect(
        misses(report((s) => (some.has(s.id) ? { outcome: "PriceKept", price: null } : {}))).join(),
      ).toMatch(/«Giữ giá» for another answer/);
  });

  it("allows three silent messages with «Giữ giá» or «Vẫn ngừng», and not four", () => {
    const kept = (n: number) => {
      const some = first(n, silent);
      return misses(
        report((s) =>
          some.has(s.id) ? { outcome: s.id > "m-110" ? "PriceKept" : "StillPaused" } : {},
        ),
      );
    };
    expect(kept(3)).toEqual([]);
    expect(kept(4).join()).toMatch(/must stay silent/);
  });

  it("asks for 68 of the 96 clear ones", () => {
    const missed = (n: number) => {
      const some = first(n, (s) => !silent(s));
      return misses(report((s) => (some.has(s.id) ? { outcome: "none", price: null } : {})));
    };
    expect(missed(28)).toEqual([]);
    expect(missed(29).join()).toContain("too few read right: 67 of 96");
  });

  it("counts a message left out, twice there, or never answered as missing", () => {
    const some = first(1, silent);
    const twice = report();
    twice.results.push(twice.results[0]!);
    for (const bad of [
      report((s) => (some.has(s.id) ? null : {})),
      report((s) => (some.has(s.id) ? { call: "timeout" } : {})),
      twice,
    ])
      expect(misses(bad).join()).toContain("message missing from the run");
  });

  it("holds for one version only", () => {
    for (const key of ["model", "messages", "words", "code"] as const)
      expect(misses(report(), { [key]: "other" }).join()).toContain(
        `measured another version: ${key}`,
      );
    expect(misses(report(), { mark: null }).join()).toMatch(/no mark/);
    expect(misses(report(), { mark: { ...mark, at: "x" } }).join()).toMatch(/another measure/);
  });

  it("takes neither a dry run nor labels nobody checked", () => {
    expect(misses({ ...report(), fake: true })).toEqual(["measured against the stand-in server"]);
    for (const by of [" ", "Claude"])
      expect(misses(report(), {}, { ...checked, by })).toEqual(["labels not checked by the owner"]);
    expect(misses(report(), {}, checked, { owner: "" })).toEqual([
      "labels not checked by the owner",
    ]);
    expect(misses(report(), {}, { ...checked, wrong: ["m-001"] })).toEqual([
      "labels found wrong: m-001",
    ]);
    expect(misses(report(), {}, { ...checked, wrong: undefined as unknown as string[] })).toEqual([
      "labels checked, but not said which are wrong",
    ]);
    expect(misses(report(), {}, { ...checked, messages: "0" })).toEqual([
      "labels checked on another set of messages",
    ]);
  });
});

describe("the owner's word on the labels", () => {
  const none = ["no line of the ledger holds the owner's word on these labels"];
  it.each<[what: string, ledger: string, why: string[]]>([
    ["is in no line", "", none],
    ["is somebody else's", JSON.stringify({ ...word, decided_by: "[Tên khác]" }), none],
    ["is of other messages", JSON.stringify({ ...word, dap_an: "0" }), none],
    [
      "is his leave to spend, not of the labels",
      JSON.stringify({ ...word, dap_an: undefined }),
      none,
    ],
    [
      "was replaced",
      `${ledger}\n${JSON.stringify({ id: "d-2", supersedes: LINE })}`,
      [`the owner's word on the labels, line ${LINE}, was replaced`],
    ],
  ])("does not count when it %s", (_what, said, why) => {
    expect(misses(report(), {}, checked, { ledger: said })).toEqual(why);
  });
});

describe("the key the owner types", () => {
  const KEY = "sk-ant-made-up-0000";
  let server: FakeClaude;
  beforeEach(async () => {
    server = await startFakeClaude();
  });
  afterEach(() => server.stop());

  it("is the one the calls carry, whatever this machine holds", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "of-the-machine");
    vi.stubEnv("ANTHROPIC_AUTH_TOKEN", "of-the-machine");
    await clientOf(server.url, () => Promise.resolve(KEY));
    vi.unstubAllEnvs();
    expect(server.requests.map((r) => [r.path, r.headers["authorization"]])).toEqual([
      ["/v1/models?limit=1", `Bearer ${KEY}`],
    ]);
    expect(server.requests[0]!.raw + JSON.stringify(server.requests[0]!.headers)).not.toContain(
      "of-the-machine",
    );
  });

  it("stops at an empty one, and sends nothing", async () => {
    await expect(clientOf(server.url, () => Promise.resolve(""))).rejects.toThrow(/Chưa có khoá/);
    expect(server.requests).toEqual([]);
  });

  it.each([
    [401, /không nhận khoá này/],
    [404, /Chưa nối được/],
  ])("stops when Claude answers %i, and says nothing of the key", async (status, why) => {
    server.answer({ as: "status", status, message: KEY });
    const err = await clientOf(server.url, () => Promise.resolve(KEY)).then(
      () => null,
      (e: Error) => e,
    );
    expect(err?.message).toMatch(why);
    expect(String(err?.stack) + String(err?.cause)).not.toContain(KEY);
  });

  it("is refused through a pipe", async () => {
    const terminal = process.stdin.isTTY;
    process.stdin.isTTY = false;
    await expect(clientOf(server.url)).rejects.toThrow(/not piped/);
    process.stdin.isTTY = terminal;
    expect(server.requests).toEqual([]);
  });
});

describe("a report nobody measured", () => {
  it("does not pass on suggestions no answer stands behind", () => {
    const made = report();
    made.results = made.results.map((r) => ({
      ...r,
      call: "not-asked",
      inputTokens: 0,
      outputTokens: 0,
    }));
    expect(misses(made).join("\n")).toContain("a suggestion no answer stands behind: m-001");
  });

  it("does not pass with less cost than its answers had, or past what the ledger holds", () => {
    const cheap = "the report says less cost than its answers had";
    expect(misses({ ...report(), calls: 1 })).toEqual([cheap]);
    expect(misses({ ...report(), usd: 0.0001 })).toEqual([cheap]);
    expect(misses(report(), {}, checked, { spent: { usd: 6, calls: 479 } })).toEqual([
      "the ledger of calls does not hold this run",
    ]);
  });
});

describe("the owner's leave to spend", () => {
  const line = (more: object) =>
    JSON.stringify({ id: "d-1", decided_by: "[Tên]", tran: { usd: 20, goi: 1600 }, ...more });

  it("is his own line, standing, with both limits", () => {
    expect(ceilingFrom(line({}), "d-1", "[Tên]")).toEqual({ usd: 20, calls: 1600 });
    expect(() => ceilingFrom(line({}), "d-2", "[Tên]")).toThrow(/no line/);
    expect(() => ceilingFrom(line({ decided_by: undefined }), "d-1", "[Tên]")).toThrow(/owner's/);
    expect(() => ceilingFrom(line({ decided_by: "máy" }), "d-1", "[Tên]")).toThrow(/owner's/);
    expect(() => ceilingFrom(line({ tran: undefined }), "d-1", "[Tên]")).toThrow(/no spending/);
    const replaced = `${line({})}\n${JSON.stringify({ id: "d-2", supersedes: "d-1" })}`;
    expect(() => ceilingFrom(replaced, "d-1", "[Tên]")).toThrow(/replaced/);
  });
});

describe("the ceiling", () => {
  let dir: string;
  let server: FakeClaude;
  beforeEach(async () => {
    dir = tempDir("zl6-");
    server = await startFakeClaude();
  });
  afterEach(() => server.stop());
  const purse = (usd: number, calls: number) => new Purse(join(dir, "so.jsonl"), { usd, calls });
  const go = (p: Purse, timeoutMs = 2_000) =>
    measure({
      samples: samples.slice(0, 40),
      rounds: 1,
      client: new Anthropic({ baseURL: server.url, apiKey: "stand-in" }),
      model: MODEL,
      purse: p,
      timeoutMs,
    });

  it("sends no call past the number allowed, over two runs", async () => {
    expect((await go(purse(20, 50))).stopped).toBe(false);
    expect(server.requests).toHaveLength(40);
    expect((await go(purse(20, 50))).stopped).toBe("ceiling");
    expect(server.requests, "a call past the ceiling").toHaveLength(50);
    expect((await go(purse(20, 50))).stopped).toBe("ceiling");
    expect(server.requests, "a call past the ceiling").toHaveLength(50);
  });

  it("lets no two processes past the ceiling at one time", async () => {
    const file = join(dir, "so.jsonl");
    const script = join(dir, "take.ts");
    const tran = resolve(import.meta.dirname, "../evals/tra-loi-thanh-ket-qua-goi/tran.ts");
    writeFileSync(
      script,
      `import { Purse } from ${JSON.stringify(tran)};
       const p = new Purse(${JSON.stringify(file)}, { usd: 20, calls: 100 });
       for (let i = 0; i < 60; i += 1) p.take(process.pid + "-" + i, 0.0001);`,
    );
    const run = promisify(execFile);
    await Promise.all([1, 2, 3, 4].map(() => run(process.execPath, ["--import", "tsx", script])));
    expect(purse(20, 100).spent().calls, "a call past the ceiling").toBe(100);
  }, 30_000);

  it("sets a call right to what it did cost", async () => {
    const p = purse(20, 100);
    await go(p);
    expect(p.spent().usd).toBeCloseTo(40 * costOf(MODEL, 900, 30), 8);
  });

  it("counts a call that never answers at the most, tries it once more, and stops at the money", async () => {
    server.answer({ as: "wait", ms: 5_000, then: { as: "refusal" } });
    const most = mostOf(MODEL, "");
    const p = purse(most * 12, 1_000);
    const { stopped } = await go(p, 30);
    expect(stopped).toBe("ceiling");
    expect(server.requests.length, "a call past the ceiling").toBeLessThan(12);
    expect(server.requests.length).toBeGreaterThan(2);
    expect(p.spent().usd).toBeLessThanOrEqual(most * 12);
    expect(p.spent().calls).toBeGreaterThanOrEqual(server.requests.length);
  });

  it("allows for more than any request could cost", async () => {
    await go(purse(20, 100));
    const raw = Math.max(...server.requests.map((r) => Buffer.byteLength(r.raw)));
    const least = Math.min(...samples.map((s) => mostOf(MODEL, JSON.stringify(s.reply))));
    expect(least).toBeGreaterThan(costOf(MODEL, 2_000, 2_048) - 1e-9);
    // The whole request, shape of the answer included, in bytes, is still under what was put aside for it.
    const words = server.requests[0]!.body.system as string;
    expect(mostOf(MODEL, words)).toBeGreaterThan(costOf(MODEL, raw, 2_048) - costOf(MODEL, 0, 1));
  });

  it("keeps no word of the machine in a result", async () => {
    server.answer({ as: "json", value: { outcome: "PriceLowered", priceWords: "lời của máy" } });
    const { results } = await go(purse(20, 100));
    expect(JSON.stringify(results)).not.toContain("lời của máy");
    expect(readFileSync(join(dir, "so.jsonl"), "utf8")).not.toContain("lời của máy");
  });

  describe("a run cut off in the middle", () => {
    const head = { kind: "whole", ...version };
    const some = samples.slice(0, 40);
    const at = (h = head) => new Progress(join(dir, "dang-do-whole.jsonl"), h);
    const on = (p: Progress, calls = 1_000, usd = 20) => {
      const mine = purse(usd, calls);
      const { done, before, again } = p.open(mine.spent());
      const run = () =>
        measure({
          samples: some,
          rounds: 2,
          client: new Anthropic({ baseURL: server.url, apiKey: "stand-in", maxRetries: 0 }),
          model: MODEL,
          purse: mine,
          timeoutMs: 2_000,
          done,
          keep: (r) => p.add(r),
        });
      return { run, before, again, done };
    };

    it("goes on where it stopped, and pays for no answer twice", async () => {
      const first = await on(at(), 50).run();
      expect(first.stopped).toBe("ceiling");
      // Killed while it wrote: half a line stays behind.
      appendFileSync(join(dir, "dang-do-whole.jsonl"), '{"id":"m-0');
      const second = on(at());
      expect(second.done).toHaveLength(50);
      expect(second.before).toEqual({ usd: 0, calls: 0 });
      const { results, stopped } = await second.run();
      expect(stopped).toBe(false);
      expect(server.requests, "an answer paid for twice").toHaveLength(80);
      expect(new Set(results.map((r) => `${r.round} ${r.id}`)).size).toBe(80);
      expect(results).toHaveLength(80);
      expect(on(at()).done, "a line lost behind the half one").toHaveLength(80);
    });

    it("stops when the service is away, and asks those messages again when it goes on", async () => {
      server.answer({ as: "status", status: 503 });
      const { stopped } = await on(at()).run();
      expect(stopped).toBe("no answers");
      expect(server.requests.length, "money spent on a service that is away").toBeLessThan(30);
      server.answer({ as: "json", value: { outcome: "none", priceWords: null } });
      const second = on(at());
      expect(second.done).toEqual([]);
      expect(second.again).toBeGreaterThanOrEqual(8);
      expect((await second.run()).results).toHaveLength(80);
    });

    it("judges no round before every message of it is answered", async () => {
      // One message of the first round, whichever is asked first: every try of it fails.
      let lost: string | undefined;
      const none = { as: "json", value: { outcome: "none", priceWords: null } } as const;
      server.answer(({ raw }) => {
        lost ??= raw;
        return raw === lost ? { as: "status", status: 503 } : none;
      });
      const { results, stopped } = await on(at()).run();
      expect(stopped, "a round that is not whole was judged").toBe("no answers");
      expect(new Set(results.map((r) => r.round)), "the next round began").toEqual(new Set([1]));
      expect(results.filter((r) => r.call === "error")).toHaveLength(1);
      server.answer(none);
      const all = await on(at()).run();
      expect(all.stopped).toBe(false);
      expect(all.results.every((r) => r.call !== "error")).toBe(true);
    });

    it("starts afresh for another version, and keeps the earlier lines", async () => {
      await on(at(), 10).run();
      expect(on(at({ ...head, code: "another" })).done).toEqual([]);
      expect(readdirSync(dir).filter((f) => f.startsWith("da-do-"))).toHaveLength(1);
    });
  });

  it("refuses a model whose price nobody wrote down", () => {
    expect(() => costOf("claude-x", 1, 1)).toThrow(/no price known/);
  });
});

it("takes every clear sample as an answer to read", () => {
  const now = new Date("2026-12-25T02:00:00Z");
  const lost = samples.filter((s) => !silent(s) && wordsOfSample(s, now) === null);
  expect(lost.map((s) => s.id)).toEqual([]);
});

describe("the command, cut off in the middle by the person who runs it", () => {
  const root = resolve(__dirname, "..");
  const folder = `ngat-${process.pid}-${Date.now()}`;
  const out = join(root, ".acceptance-runs/tra-loi-thanh-ket-qua-goi", folder);
  afterEach(() => rmSync(out, { recursive: true, force: true }));

  /** @param cut stopped, as Ctrl-C does, once so many answers are written down */
  const command = (cut?: number) =>
    new Promise<{ code: number | null; said: string }>((done) => {
      const file = "evals/tra-loi-thanh-ket-qua-goi/run.ts";
      const child = spawn(
        process.execPath,
        ["--conditions=react-server", "--import", "tsx", file, "--may-gia", "--vao", folder],
        { cwd: root, env: { ...process.env, ANTHROPIC_API_KEY: "", NODE_OPTIONS: "" } },
      );
      let said = "";
      child.stdout.on("data", (text: Buffer) => (said += text.toString()));
      const lines = join(out, "dang-do-whole.jsonl");
      const watch = setInterval(() => {
        if (cut === undefined || !existsSync(lines)) return;
        if (readFileSync(lines, "utf8").split("\n").length <= cut) return;
        // Once, as one Ctrl-C: a second one ends the process before it can give its code.
        clearInterval(watch);
        child.kill("SIGINT");
      }, 5);
      child.on("close", (code) => {
        clearInterval(watch);
        done({ code, said });
      });
    });

  it("tells what was spent, leaves its ledger whole and free, and goes on when run again", async () => {
    const first = await command(40);
    expect(first.code).toBe(130);
    expect(first.said).toContain("Đã tiêu tới nay");
    expect(readdirSync(out)).not.toContain("so-lan-do.jsonl.khoa");
    const again = await command();
    expect(again.code).toBe(0);
    expect(again.said).toMatch(/whole: goes on after \d+ answers/);
    const { priceRules } = JSON.parse(readFileSync(join(out, "do-may.json"), "utf8"));
    expect(priceRules).toMatch(/^[0-9a-f]{64}$/);
    expect(again.said).toContain(priceRules);
  }, 60_000);
});
