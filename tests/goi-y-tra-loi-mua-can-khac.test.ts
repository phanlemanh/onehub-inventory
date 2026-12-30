// Row ZL-8a: the owner of the product took it as a known limit that an owner's offer for another home reaches Claude, and
// asked for its number. The group stands apart from the 160 messages of row ZL-6 and from their limits.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { EVIDENCE_NOW, samplesOf, wordsOfSample } from "../evals/tra-loi-thanh-ket-qua-goi/run";

const { samples, hash } = samplesOf(join(EVIDENCE_NOW, "mau-tin-mua-can-khac.json"));

describe("the messages of an owner who offers a price for another home", () => {
  it("each asks for no suggestion, and each is one the machine would be asked about", () => {
    expect(samples).toHaveLength(8);
    expect(new Set(samples.map((s) => s.id)).size).toBe(8);
    for (const s of samples) {
      expect(s.expect, s.id).toEqual({ outcome: "none" });
      expect(wordsOfSample(s, new Date("2026-12-29T02:00:00Z")), s.id).not.toBeNull();
    }
  });

  it("shares no name with the messages the limits count", () => {
    const counted = new Set(samplesOf().samples.map((s) => s.id));
    expect(samples.filter((s) => counted.has(s.id))).toEqual([]);
  });
});

describe("the dry run of the groups no limit counts", () => {
  const root = resolve(__dirname, "..");
  const folder = `mua-${process.pid}-${Date.now()}`;
  const out = join(root, ".acceptance-runs/tra-loi-thanh-ket-qua-goi", folder);
  afterAll(() => rmSync(out, { recursive: true, force: true }));

  it("measures both, each in a file of its own, and leaves the counted report alone", () => {
    const file = "evals/tra-loi-thanh-ket-qua-goi/run.ts";
    const run = spawnSync(
      process.execPath,
      [
        "--conditions=react-server",
        "--import",
        "tsx",
        file,
        "--may-gia",
        "--chi-them",
        "--vao",
        folder,
      ],
      {
        cwd: root,
        env: { ...process.env, ANTHROPIC_API_KEY: "", NODE_OPTIONS: "" },
        encoding: "utf8",
      },
    );
    expect(run.status, run.stderr).toBe(0);
    const read = (name: string) => JSON.parse(readFileSync(join(out, name), "utf8"));
    expect(read("do-them.json").results).toHaveLength(27);
    const bought = read("do-mua-can-khac.json");
    expect(bought).toMatchObject({ fake: true, messages: hash, calls: 24, wrong: [] });
    expect(bought.results).toHaveLength(24);
    expect(existsSync(join(out, "do-may.json"))).toBe(false);
  }, 60_000);
});
