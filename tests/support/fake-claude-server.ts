// A stand-in for the Claude API over HTTP (row ZL-6), so a test sees the very bytes that would leave the company. The
// caller points ANTHROPIC_BASE_URL at `url`, with a made-up key. Nothing here talks to the real API.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

export type FakeAnswer =
  | { as: "json"; value: unknown }
  | { as: "text"; text: string }
  | { as: "refusal" }
  | { as: "status"; status: number; message?: string }
  | { as: "wait"; ms: number; then: FakeAnswer };

export interface SeenRequest {
  path: string;
  headers: Record<string, string | string[] | undefined>;
  raw: string;
  body: { system?: unknown; messages?: { role: string; content: unknown }[] } & Record<
    string,
    unknown
  >;
}

export type FakeClaude = Awaited<ReturnType<typeof startFakeClaude>>;

export async function startFakeClaude(
  first: FakeAnswer | ((request: SeenRequest) => FakeAnswer) = {
    as: "json",
    value: { outcome: "none", priceWords: null },
  },
  /** Where a server that is already running looks for it; a free port when nothing is said. */
  port = 0,
) {
  let answer = first;
  const requests: SeenRequest[] = [];
  const timers = new Set<NodeJS.Timeout>();

  const server = createServer((request, response) => {
    const chunks: Buffer[] = [];
    request.on("data", (chunk: Buffer) => chunks.push(chunk));
    request.on("end", () => {
      const raw = Buffer.concat(chunks).toString("utf8");
      const body = raw ? (JSON.parse(raw) as SeenRequest["body"]) : {};
      const seen = { path: request.url ?? "", headers: request.headers, raw, body };
      requests.push(seen);
      const send = (status: number, value: unknown) => {
        if (response.destroyed) return;
        response.writeHead(status, { "content-type": "application/json" });
        response.end(JSON.stringify(value));
      };
      const message = (stop_reason: string, text: string) => ({
        id: "msg_fake",
        type: "message",
        role: "assistant",
        model: body["model"],
        content: text ? [{ type: "text", text }] : [],
        stop_reason,
        stop_sequence: null,
        usage: { input_tokens: 900, output_tokens: 30 },
      });
      const give = (a: FakeAnswer): void => {
        if (a.as === "json") return send(200, message("end_turn", JSON.stringify(a.value)));
        if (a.as === "text") return send(200, message("end_turn", a.text));
        if (a.as === "refusal") return send(200, message("refusal", ""));
        if (a.as === "status")
          return send(a.status, {
            type: "error",
            error: { type: "api_error", message: a.message ?? "fake fault" },
          });
        const timer = setTimeout(() => {
          timers.delete(timer);
          give(a.then);
        }, a.ms);
        timers.add(timer);
      };
      give(typeof answer === "function" ? answer(seen) : answer);
    });
  });
  await new Promise<void>((done, fail) => {
    server.once("error", fail);
    server.listen(port, "127.0.0.1", done);
  });
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    requests,
    answer(next: typeof first) {
      answer = next;
    },
    async stop() {
      for (const timer of timers) clearTimeout(timer);
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
    },
  };
}
