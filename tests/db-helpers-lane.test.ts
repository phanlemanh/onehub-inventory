// tests/db/helpers.ts has no default lane (row luat-cham-va-bai-do-hong, class C5): a run without DB_LANE or DB_PORT
// stops before it reaches any Postgres, instead of falling to another lane's database.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const spawned: string[] = [];
vi.mock("node:child_process", async (orig) => {
  const real = await orig<typeof import("node:child_process")>();
  return {
    ...real,
    execFileSync: (cmd: string, args: string[]) => {
      spawned.push([cmd, ...args].join(" "));
      return Buffer.from("");
    },
  };
});

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const saved = { lane: process.env["DB_LANE"], port: process.env["DB_PORT"] };

beforeEach(() => {
  spawned.length = 0;
  delete process.env["DB_LANE"];
  delete process.env["DB_PORT"];
});
afterEach(() => {
  if (saved.lane === undefined) delete process.env["DB_LANE"];
  else process.env["DB_LANE"] = saved.lane;
  if (saved.port === undefined) delete process.env["DB_PORT"];
  else process.env["DB_PORT"] = saved.port;
});

describe("tests/db/helpers.ts lane variables", () => {
  it("stops before migrate.sh when DB_LANE is missing, naming the variable", async () => {
    process.env["DB_PORT"] = "5599";
    const { migrate } = await import("./db/helpers");
    expect(() => migrate("thu_lane")).toThrow(/DB_LANE is not set/);
    expect(spawned).toEqual([]);
  });

  it("calls migrate.sh with the caller's own lane when it is set (positive control)", async () => {
    process.env["DB_PORT"] = "5599";
    process.env["DB_LANE"] = "x";
    const { migrate } = await import("./db/helpers");
    migrate("thu_lane");
    expect(spawned).toHaveLength(1);
    expect(spawned[0]).toContain("db/scripts/migrate.sh thu_lane");
  });

  it("names DB_PORT when the port is missing", async () => {
    const { laneVar } = await import("./db/helpers");
    expect(() => laneVar("DB_PORT")).toThrow(/DB_PORT is not set/);
  });
});

describe("every database command declared in the acceptance config sets its own lane", () => {
  it("each executor that runs the database suites names DB_LANE and DB_PORT", () => {
    const config = readFileSync(join(ROOT, "_acceptance/config.yaml"), "utf8");
    const lines = config
      .split("\n")
      .filter(
        (l) =>
          /vitest\.db\.config|playwright\.db\.config|tests\/db\/|tests\/e2e-db\//.test(l) &&
          /^\s+\w[\w-]*:\s*"/.test(l),
      );
    expect(lines.length).toBeGreaterThan(0);
    const missing = lines
      .filter((l) => !/DB_LANE=/.test(l) || !/DB_PORT=/.test(l))
      .map((l) => l.trim().split(":")[0]);
    expect(missing).toEqual([]);
  });
});
