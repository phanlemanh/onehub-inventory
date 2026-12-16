// E1 (b13) of row NT-E (nap-tep-ai-de-xuat, AC-9): the paid run itself, as `make eval` starts it, against a local server
// that stands in for the API. It asks the first real file shape first, and a miss of that file ends the run there: an
// early stop is always red, and a pass of that file alone never ends the run.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import { expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
interface Asked {
  columns: { index: number; header: string }[];
}

/** Runs evals/nap-tep-ai/run.ts with a made-up key; `answer` gives the meanings of each call, in order. */
async function paidRun(answer: (asked: Asked, call: number) => unknown[]) {
  const asked: Asked[] = [];
  const server = createServer((req, res) => {
    let text = "";
    req.on("data", (part) => (text += part));
    req.on("end", () => {
      const body = JSON.parse(text) as { messages: { content: string }[] };
      asked.push(JSON.parse(body.messages[0]!.content) as Asked);
      const columns = answer(asked.at(-1)!, asked.length);
      res.writeHead(200, { "content-type": "application/json" }).end(
        JSON.stringify({
          id: "msg_1",
          type: "message",
          role: "assistant",
          model: "made-up",
          stop_reason: "end_turn",
          stop_sequence: null,
          content: [{ type: "text", text: JSON.stringify({ columns }) }],
          usage: { input_tokens: 1, output_tokens: 1 },
        }),
      );
    });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const child = spawn(
    process.execPath,
    ["--conditions=react-server", "--import", "tsx", join(ROOT, "evals/nap-tep-ai/run.ts")],
    { cwd: ROOT, env: { ...process.env, ANTHROPIC_BASE_URL: url, ANTHROPIC_API_KEY: "made-up" } },
  );
  let said = "";
  child.stdout.on("data", (part) => (said += part));
  child.stderr.on("data", (part) => (said += part));
  const status = await new Promise((done) => child.on("close", done));
  server.close();
  return { asked, said, status };
}

const isReal = (a: Asked) => a.columns.some((c) => c.header === "mã dãy");

it("(b13) a miss of the first real file shape ends the run after that one call, as red", async () => {
  const { asked, said, status } = await paidRun(() => [
    { index: 17, meaning: { standard: "Listing.financing" }, reason: "Là khoản vay." },
  ]);
  expect(asked.map(isReal)).toEqual([true]);
  expect(said).toContain("below threshold: dạng tệp thật 17/19 cột đúng, 1 câu");
  expect(said).not.toContain("đạt ngưỡng");
  expect(status).toBe(1);
}, 60_000);

it("(b13) a pass of that file goes on to every other file, whose own misses still count", async () => {
  const { asked, said, status } = await paidRun(() => []);
  expect(asked.map(isReal).indexOf(true)).toBe(0);
  // The real shape, the 54 files and the clean twin again.
  expect(asked).toHaveLength(56);
  expect(asked.filter(isReal)).toHaveLength(1);
  expect(said).not.toContain("dạng tệp thật 1");
  expect(said).toContain("no gain over the three tiers");
  expect(status).toBe(1);
}, 60_000);
