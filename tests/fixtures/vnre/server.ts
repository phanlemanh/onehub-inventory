// A fake VNRE for tests (row DT-11): GET /v1/projects as https://vnre.io/openapi.json 0.2.0 describes it — `limit` capped
// at 100, `offset`, `data`, no total — on 127.0.0.1. Names are made up and marked [MAU]; no real answer of VNRE is here.
import { createServer, type ServerResponse } from "node:http";
import type { AddressInfo } from "node:net";

export interface FakeProject {
  projectId: unknown;
  subdivisionName: unknown;
  city?: unknown;
  builderName?: unknown;
  buildingCount?: unknown;
}

export const FAILURES = [
  "401",
  "403",
  "429",
  "500",
  "503",
  "slow",
  "cut-at-page-2",
  "not-json",
  "bad-row",
  "empty",
] as const;
export type Failure = (typeof FAILURES)[number];
/** More ways to misbehave, for the reader's own tests: send the caller elsewhere, ignore `offset`, never end, a huge body. */
export type Misbehaviour = Failure | "redirect" | "stuck" | "endless" | "huge";

export interface FakeVnre {
  url: string;
  key: string;
  /** Every request of the project list so far. */
  calls: () => number;
  /** Every request of any path so far. */
  requests: () => number;
  serve: (projects: readonly FakeProject[]) => void;
  fail: (how: Misbehaviour | null, to?: string) => void;
  /** Whether the key also opens the listings. */
  widen: (on: boolean) => void;
  close: () => Promise<void>;
}

const CAP = 100;

/** `n` projects named «[MAU] Dự án 001» and on, the first of them with every field, the next with none, in turn. */
export const fakeProjects = (n: number, from = 1): FakeProject[] =>
  Array.from({ length: n }, (_, i) => {
    const id = from + i;
    const full = i % 2 === 0;
    return {
      projectId: id,
      subdivisionName: `[MAU] Dự án ${String(id).padStart(3, "0")}`,
      city: full ? `[MAU] Phường ${id % 7}` : null,
      builderName: full ? `[MAU] Chủ đầu tư ${id % 5}` : null,
      buildingCount: full ? id % 4 : null,
    };
  });

export async function fakeVnre(first: readonly FakeProject[] = []): Promise<FakeVnre> {
  const key = "vnre_test_khoa-gia-khong-duoc-in";
  let projects = [...first];
  let how: Misbehaviour | null = null;
  let elsewhere = "";
  let wide = false;
  let calls = 0;
  let requests = 0;
  const json = (res: ServerResponse, status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };
  const server = createServer((req, res) => {
    requests += 1;
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    if (req.headers.authorization !== `Bearer ${key}`) return json(res, 401, { error: "key" });
    if (url.pathname === "/v1/listings") return json(res, wide ? 200 : 403, { data: [] });
    if (url.pathname !== "/v1/projects") return json(res, 404, {});
    calls += 1;
    const offset = Number(url.searchParams.get("offset") ?? 0);
    const limit = Math.min(Number(url.searchParams.get("limit") ?? 50), CAP);
    const from = how === "stuck" ? 0 : offset;
    const page = projects.slice(from, from + limit);
    if (how === "redirect") {
      res.writeHead(302, { location: `${elsewhere}/v1/projects` });
      return void res.end();
    }
    if (how && /^\d+$/.test(how)) return json(res, Number(how), { error: `Bearer ${key}` });
    if (how === "slow") return undefined; // Never answers: the reader's own limit ends it.
    if (how === "cut-at-page-2" && offset > 0) return void req.socket.destroy();
    if (how === "not-json") return void res.end("<html>[MAU]</html>");
    if (how === "empty") return json(res, 200, { data: [] });
    if (how === "endless") return json(res, 200, { data: fakeProjects(CAP, offset + 1) });
    if (how === "huge") return void res.end(`{"data":[],"more":"${"x".repeat(6_000_000)}"}`);
    if (how === "bad-row")
      return json(res, 200, { data: [...page.slice(1), { projectId: "x", subdivisionName: 7 }] });
    return json(res, 200, { data: page });
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    key,
    calls: () => calls,
    requests: () => requests,
    serve: (next) => {
      projects = [...next];
    },
    fail: (next, to = "") => {
      how = next;
      elsewhere = to;
    },
    widen: (on) => {
      wide = on;
    },
    close: () =>
      new Promise((done) => {
        server.closeAllConnections();
        server.close(() => done());
      }),
  };
}
