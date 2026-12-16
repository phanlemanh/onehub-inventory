// E1 (b11) and (b12) of row NT-E (nap-tep-ai-de-xuat, AC-5, AC-8, AC-9): what an answer that cannot be read does. The
// client is the real SDK with a made-up network, because the SDK reads the answer itself: a fake `parse` that returns
// null hid that the real one throws. (b11) the import drops the guess and logs which kind of failure it was, with the
// tokens it cost and nothing of the answer. (b12) the paid run of E6 counts such a file as not answered and goes on.
import Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { maxTokensFor } from "@/ai/column-meaning";
import { matchColumns, NO_CHOICES } from "@/modules/imports";
import {
  ASK_TIMEOUT_MS,
  suggestFrom,
  type AskColumn,
  type AskLog,
} from "@/modules/imports/suggest";

import { EMPTY_LAYER } from "../evals/nap-tep-ai/ban-lam";
import { askFile, rightLimitFrom, THRESHOLD } from "../evals/nap-tep-ai/cham";

interface Reply {
  status?: number;
  stop?: string;
  text?: string;
}
const SECRET = "Cột của [Tên] 0900 000 012";
const GOOD = JSON.stringify({
  columns: [{ index: 3, meaning: { custom: { name: "Phí", kind: "number" } }, reason: "Là phí." }],
});
const tokens = { input_tokens: 120, output_tokens: 30 };

/** The real SDK client over a made-up network: what it was sent, and the reply it reads. */
function clientOf(reply: (body: { max_tokens: number }) => Reply | Promise<Reply>) {
  const sent: { max_tokens: number }[] = [];
  const client = new Anthropic({
    apiKey: "made-up",
    maxRetries: 0,
    fetch: async (_url, init) => {
      const body = JSON.parse(String(init?.body)) as { max_tokens: number };
      sent.push(body);
      const stopped = new Promise<never>((_, reject) =>
        init?.signal?.addEventListener("abort", () => reject(new Error("aborted"))),
      );
      const { status = 200, stop = "end_turn", text } = await Promise.race([reply(body), stopped]);
      const message = {
        id: "msg_1",
        type: "message",
        role: "assistant",
        model: "made-up",
        stop_reason: stop,
        stop_sequence: null,
        content: text === undefined ? [] : [{ type: "text", text }],
        usage: tokens,
      };
      return new Response(
        JSON.stringify(
          status === 200 ? message : { type: "error", error: { type: "x", message: "x" } },
        ),
        { status, headers: { "content-type": "application/json" } },
      );
    },
  });
  return { client, sent };
}

/** A sheet whose header row is sure, with `open` columns no tier knows. */
function sheet(open: number) {
  const names = Array.from({ length: open }, (_, i) => `Cột lạ ${String.fromCharCode(65 + i)}`);
  const headers = ["Mã căn", "Giá chào", "Diện tích", ...names];
  const rows = [0, 1, 2].map((r) => [
    `A-010${r}`,
    `${2 + r},5 tỷ`,
    `${68 + r}`,
    ...names.map((_, i) => `ghi chú ${r} ${i}`),
  ]);
  return { columns: matchColumns(headers, EMPTY_LAYER, NO_CHOICES, rows), rows };
}

async function importOf(reply: Parameters<typeof clientOf>[0], open = 1) {
  const { columns, rows } = sheet(open);
  const { client, sent } = clientOf(reply);
  const lines: AskLog[] = [];
  const out = await suggestFrom({ columns, layer: EMPTY_LAYER }, rows, {
    client: () => client,
    log: (line) => void lines.push(line),
    timeoutMs: 1000,
  });
  return { out, sent, lines };
}

const UNREADABLE: [string, Reply, AskLog["outcome"]][] = [
  ["text that is not JSON", { text: `${SECRET} {` }, "invalid"],
  ["JSON of another shape", { text: JSON.stringify({ columns: [{ index: SECRET }] }) }, "invalid"],
  ["no text at all", {}, "invalid"],
  [
    "an answer cut by the token limit",
    { text: `{"columns":[{"index":3,"reason":"${SECRET}`, stop: "max_tokens" },
    "cut",
  ],
  ["a refusal that carries text", { text: SECRET, stop: "refusal" }, "refused"],
];

describe("an answer that cannot be read (b11)", () => {
  for (const [what, reply, outcome] of UNREADABLE)
    it(`${what} gives no guess and is logged as «${outcome}», with nothing of the answer`, async () => {
      const { out, lines } = await importOf(() => reply);
      expect(out).toEqual([]);
      expect(lines.map((l) => l.outcome)).toEqual([outcome]);
      // A reply with text holds the string looked for, or its absence from the line would prove nothing.
      if (reply.text !== undefined) expect(reply.text).toContain(SECRET);
      expect(JSON.stringify(lines)).not.toContain("0900");
      // The call was paid for, so the line says what it cost.
      expect([lines[0]!.inputTokens, lines[0]!.outputTokens]).toEqual([120, 30]);
    });

  it("a fault of the network or the server, and a call past its time, keep their own names", async () => {
    const down = await importOf(() => Promise.reject(new Error("network down")));
    const server = await importOf(() => ({ status: 500 }));
    const late = await importOf(() => new Promise<Reply>(() => {}));
    expect([down, server, late].map((r) => r.lines.map((l) => l.outcome))).toEqual([
      ["error"],
      ["error"],
      ["timeout"],
    ]);
  });

  it("control: the same client with a good answer gives the guess", async () => {
    const { out, lines } = await importOf(() => ({ text: GOOD }));
    expect(out.map((s) => s.index)).toEqual([3]);
    expect(lines.map((l) => l.outcome)).toEqual(["ok"]);
  });
});

describe("the room an answer gets (b11)", () => {
  it("grows with the columns asked, between a floor and a ceiling", () => {
    expect([1, 13, 14, 40, 54, 55, 500].map(maxTokensFor)).toEqual([
      2048, 2048, 2100, 6000, 8100, 8192, 8192,
    ]);
  });

  it("the answer for 40 open columns is read whole, where the old fixed room cut it", async () => {
    // 135 tokens a column is the most any file of the paid measures took; the reply is cut when the room is smaller.
    const answer = (n: number) =>
      JSON.stringify({
        columns: Array.from({ length: n }, (_, i) => ({
          index: i + 3,
          meaning: { custom: { name: `Trường ${i}`, kind: "text" } },
          reason: "Chữ tự do.",
        })),
      });
    const reply = ({ max_tokens }: { max_tokens: number }): Reply =>
      max_tokens >= 40 * 135
        ? { text: answer(40) }
        : { text: answer(40).slice(0, 900), stop: "max_tokens" };
    const { out, sent, lines } = await importOf(reply, 40);
    expect(sent.map((b) => b.max_tokens)).toEqual([6000]);
    expect(lines.map((l) => [l.outcome, l.sent, l.kept])).toEqual([["ok", 40, out.length]]);
    expect(out.length).toBeGreaterThan(0);
    // The import keeps only what the company's field limit has room for, so the whole answer is counted before it.
    const asked = Array.from({ length: 40 }, (_, i): AskColumn => ({
      index: i + 3,
      header: "Cột lạ",
      why: "new-field",
      values: [],
    }));
    const { client } = clientOf(reply);
    const whole = await askFile("a.csv", asked, client, [], () => {});
    expect(whole?.map((a) => a.index)).toEqual(asked.map((a) => a.index));
  });
});

describe("the paid run goes on past a file with no answer (b12)", () => {
  const asked: AskColumn[] = [{ index: 3, header: "Phí QL", why: "new-field", values: [] }];
  const run = async (reply: Parameters<typeof clientOf>[0], seeds: string[] = []) => {
    const said: string[] = [];
    const { client } = clientOf(reply);
    const answer = await askFile("a.csv", asked, client, seeds, (line) => said.push(line));
    return { answer, said };
  };

  for (const [what, reply, outcome] of UNREADABLE)
    it(`${what}: no answer for that file, said by name, nothing of the answer printed`, async () =>
      expect(await run(() => reply)).toEqual({
        answer: null,
        said: [`  no answer: a.csv ${outcome}`],
      }));
  it("a busy or broken server is no answer either", async () => {
    expect((await run(() => ({ status: 429 }))).said).toEqual(["  no answer: a.csv HTTP 429"]);
    expect((await run(() => ({ status: 500 }))).said).toEqual(["  no answer: a.csv HTTP 500"]);
  });
  it("a dropped connection is no answer either, and the next file is still asked", async () => {
    const down = await run(() => Promise.reject(new Error("network down")));
    expect(down).toEqual({ answer: null, said: ["  no answer: a.csv connection"] });
    expect((await run(() => ({ text: GOOD }))).answer).toHaveLength(1);
  });
  it("a call past its time is no answer either, and the next file is still asked", async () => {
    const limit = vi
      .spyOn(AbortSignal, "timeout")
      .mockImplementation(() => AbortSignal.abort(new DOMException("late", "TimeoutError")));
    const late = await run(() => new Promise<Reply>(() => {}));
    expect(limit.mock.calls).toEqual([[ASK_TIMEOUT_MS]]);
    limit.mockRestore();
    expect(late).toEqual({ answer: null, said: ["  no answer: a.csv timeout"] });
    expect((await run(() => ({ text: GOOD }))).answer).toHaveLength(1);
  });
  it("a wrong key, a wrong request and a leak still stop the run", async () => {
    await expect(run(() => ({ status: 401 }))).rejects.toThrow("401");
    await expect(run(() => ({ status: 400 }))).rejects.toThrow("400");
    await expect(run(() => ({ text: GOOD }), ["Phí QL"])).rejects.toThrow("leak: a.csv Phí QL");
  });
  it("control: a good answer comes back whole, with nothing said", async () => {
    const { answer, said } = await run(() => ({ text: GOOD }));
    expect([answer?.map((a) => a.index), said]).toEqual([[3], []]);
  });
});

describe("the limit the run is held to (b12)", () => {
  it("is the signed one when the variable is absent, blank, malformed or below it", () => {
    for (const v of [undefined, "", " ", "0", "0,8", "80%", "abc", "NaN", "0.5", "-1", "Infinity"])
      expect(rightLimitFrom(v), String(v)).toBe(THRESHOLD.right);
  });
  it("control: a stricter plain number is taken, so the run can be seen to fail", () => {
    expect([rightLimitFrom("1.01"), rightLimitFrom("0.9")]).toEqual([1.01, 0.9]);
  });
});
