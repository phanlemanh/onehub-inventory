// Real processes, on a real folder, with a fake Zalo and a fake product.
import { spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import type {
  ServiceAnswer,
  ServiceRequest,
} from "../../../src/modules/messaging/service-protocol.ts";
import { startFakeZalo, type FakeZalo } from "../../../tests/support/fake-zalo-server.ts";
import { tempDir } from "../../../tests/support/temp-dir.ts";

const FAKE_MAIN = join(import.meta.dirname, "main-fake.ts");
const REAL_MAIN = join(import.meta.dirname, "../src/main.ts");
const COMPANY = "00000000-0000-4000-8000-00000000000a";
const CHANNEL = "00000000-0000-4000-8000-00000000000c";
const ATTEMPT = "00000000-0000-4000-8000-0000000000a1";
const EMPTY: ServiceAnswer = { channels: [], attempts: [], accepted: [] };

let dir: string;
let zalo: FakeZalo;
let product: Server;
let requests: ServiceRequest[];
let answer: (request: ServiceRequest) => ServiceAnswer;
let env: Record<string, string>;
let running: Started[];

type Started = { child: ChildProcess; output: string; ended: Promise<number | null> };
function start(changes: Record<string, string | undefined> = {}, main = FAKE_MAIN): Started {
  const child = spawn(process.execPath, [main], {
    env: { PATH: process.env.PATH, ...env, ...changes } as unknown as NodeJS.ProcessEnv,
  });
  const started: Started = {
    child,
    output: "",
    ended: new Promise((resolve) => child.on("close", (code) => resolve(code))),
  };
  for (const stream of [child.stdout!, child.stderr!])
    stream.on("data", (chunk) => (started.output += String(chunk)));
  running.push(started);
  return started;
}

beforeEach(async () => {
  dir = tempDir("zalo-main-");
  zalo = await startFakeZalo();
  requests = [];
  running = [];
  answer = () => EMPTY;
  product = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += String(chunk);
    const report = JSON.parse(body) as ServiceRequest;
    requests.push(report);
    response.end(JSON.stringify(answer(report)));
  });
  await new Promise<void>((resolve) => product.listen(0, "127.0.0.1", resolve));
  env = {
    MESSAGING_PRODUCT_URL: `http://127.0.0.1:${(product.address() as AddressInfo).port}`,
    MESSAGING_SERVICE_KEY: randomBytes(24).toString("hex"),
    ZALO_SESSION_KEY: randomBytes(32).toString("base64"),
    ZALO_DATA_DIR: dir,
    FAKE_ZALO_URL: zalo.url,
  };
});
afterEach(async () => {
  for (const { child } of running) child.kill("SIGKILL");
  await Promise.all(running.map((r) => r.ended));
  product.closeAllConnections();
  product.close();
  await zalo.stop();
});
/** Waits for `check`; not for long once no process is left that could make it true. */
async function until(check: () => unknown): Promise<void> {
  let end = Date.now() + 10_000;
  let alone: number | null = null;
  for (;;) {
    const left = running.some((r) => r.child.exitCode === null && r.child.signalCode === null);
    try {
      return void (await check());
    } catch (error) {
      if (!left) end = Math.min(end, (alone ??= Date.now() + 1_000));
      if (Date.now() >= end) throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
}
const asked = (count = 1) => until(() => expect(requests.length).toBeGreaterThanOrEqual(count));

describe("one process on a folder", () => {
  it("refuses a second one, and names the lock", async () => {
    start();
    await asked();
    const second = start();
    expect(await second.ended).not.toBe(0);
    expect(second.output).toContain(join(dir, "lock"));
    expect(new Set(requests.map((r) => r.instance)).size).toBe(1);
  });

  it("starts again after a kill, with the same name", async () => {
    const first = start();
    await asked();
    first.child.kill("SIGKILL");
    await first.ended;
    const before = requests.length;
    start();
    await asked(before + 1);
    expect(requests.at(-1)!.instance).toBe(requests[0]!.instance);
    expect(requests[0]!.instance).toMatch(/^[0-9a-f-]{36}$/);
  });

  it.each([
    [
      "whose process number now belongs to another program",
      () => ({ pid: process.pid, started: "x" }),
    ],
    ["whose process is gone", () => ({ pid: 2 ** 30, started: "x" })],
  ])("takes a lock %s", async (_what, lock) => {
    await writeFile(join(dir, "lock"), JSON.stringify(lock()));
    start();
    await asked();
  });

  it("takes a lock that a power cut left empty", async () => {
    await writeFile(join(dir, "lock"), "");
    start();
    await asked();
  });

  it("lets only one of several take a stale lock", async () => {
    await writeFile(join(dir, "lock"), JSON.stringify({ pid: 2 ** 30, started: "x" }));
    const all = [start(), start(), start(), start()];
    await asked();
    await until(() => expect(all.filter((s) => s.child.exitCode !== null)).toHaveLength(3));
  });
});

describe("a start that must not happen", () => {
  it("names the missing variable and shows no value", async () => {
    const service = start({ ZALO_SESSION_KEY: undefined });
    expect(await service.ended).not.toBe(0);
    expect(service.output).toContain("ZALO_SESSION_KEY");
    expect(service.output).not.toContain(env.MESSAGING_SERVICE_KEY);
    expect(service.output).not.toMatch(/\n\s+at /);
  });

  it("stops on another session key instead of ending the sessions", async () => {
    const first = start();
    await asked();
    first.child.kill("SIGTERM");
    await first.ended;
    const before = requests.length;
    const second = start({ ZALO_SESSION_KEY: randomBytes(32).toString("base64") });
    expect(await second.ended).not.toBe(0);
    expect(second.output).toContain("ZALO_SESSION_KEY");
    expect(requests).toHaveLength(before);
  });
});

describe("an error nobody caught", () => {
  it("ends the process with one line of the log and none of its text", async () => {
    const service = start({ FAKE_CRASH: "marker-of-the-session" });
    expect(await service.ended).toBe(1);
    expect(service.output).toContain('"internal-error"');
    expect(service.output).not.toContain("marker-of-the-session");
  });
});

describe("the real entry", () => {
  it("runs as it is on Node and stops when it has no configuration", async () => {
    const service = start({ MESSAGING_SERVICE_KEY: undefined }, REAL_MAIN);
    expect(await service.ended).toBe(1);
    expect(service.output).toContain("MESSAGING_SERVICE_KEY");
  });

  // Skipped where the service's own packages are not installed (npm ci in services/zalo), as on CI for now; with
  // ZALO_LIBRARY_REQUIRED, which the acceptance run sets, it runs and fails there instead. With no work the service
  // calls no one but the product, so nothing here reaches the real Zalo.
  const installed = existsSync(join(import.meta.dirname, "../node_modules/zca-js"));
  it.skipIf(!installed && !process.env.ZALO_LIBRARY_REQUIRED)(
    "starts with the real library and asks the product for work",
    async () => {
      const service = start({}, REAL_MAIN);
      await asked();
      service.child.kill("SIGTERM");
      expect(await service.ended).toBe(0);
      expect(service.output).toContain('"started"');
    },
  );
});

describe("the whole service", () => {
  it("connects by a scan, comes back by itself after a kill, and leaks the session nowhere", async () => {
    let generation = 0;
    let wanted = true;
    answer = (report) => {
      const done = report.attempts.find((a) => a.step === "connected");
      if (done) generation = 1;
      return {
        channels: generation
          ? [
              {
                channelId: CHANNEL,
                companyId: COMPANY,
                generation,
                want: wanted ? "open" : "closed",
              },
            ]
          : [],
        attempts: generation
          ? []
          : [{ attemptId: ATTEMPT, channelId: CHANNEL, companyId: COMPANY }],
        accepted: done ? [{ attemptId: ATTEMPT, generation }] : [],
      };
    };
    const first = start();
    await until(() => expect(zalo.codeOpen()).toBe(true));
    zalo.scan("[Tên]");
    await until(() =>
      expect(requests.at(-1)!.attempts[0]).toMatchObject({ step: "scanned", name: "[Tên]" }),
    );
    const session = zalo.confirm();
    const state = () => requests.at(-1)!.channels[0]?.state;
    await until(() => expect(state()).toBe("open"));
    await until(async () => expect(await readdir(dir)).toContain(`${COMPANY}.key`));

    first.child.kill("SIGKILL");
    await first.ended;
    await until(() => expect(zalo.openConnections()).toBe(0));
    const before = requests.length;
    const second = start();
    await until(() => {
      expect(requests.length).toBeGreaterThan(before);
      expect(state()).toBe("open");
    });
    expect(zalo.codesGiven()).toBe(1);
    expect(zalo.maxOpen()).toBe(1);

    second.child.kill("SIGTERM");
    expect(await second.ended).toBe(0);
    await until(() => expect(zalo.openConnections()).toBe(0));
    expect(await readdir(dir)).toContain(`${COMPANY}.key`);
    expect((await readdir(dir)).filter((name) => name.startsWith("lock"))).toEqual([]);

    wanted = false;
    start();
    await until(async () => expect(await readdir(dir)).not.toContain(`${COMPANY}.key`));
    expect(zalo.openConnections()).toBe(0);

    const everywhere = [
      ...running.map((r) => r.output),
      JSON.stringify(requests),
      ...(await Promise.all((await readdir(dir)).map((n) => readFile(join(dir, n), "latin1")))),
    ].join("\n");
    expect(everywhere).not.toContain(session);
    expect(everywhere).not.toContain(env.ZALO_SESSION_KEY);
    expect(everywhere).not.toContain(env.MESSAGING_SERVICE_KEY);
    for (const line of running.flatMap((r) => r.output.trim().split("\n")))
      expect(JSON.parse(line)).toHaveProperty("event");
  });
});
