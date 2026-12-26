// Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-7, AC-10): reading stays shut until this very reading was measured and the
// file on sending data abroad was reviewed, and what this row delivers holds neither mark of the second kind.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { modelName } from "@/ai/llm";
import type { AskDeps } from "@/modules/messaging/reply/ask";
import { readBurst } from "@/modules/messaging/reply/reading";
import {
  NOT_READING,
  READING_FILES,
  READING_HASH,
  READING_PARTS,
} from "@/modules/messaging/reply/reading-hash";
import { marksOf, shutBy } from "@/modules/messaging/reply/release";
import { MEASURED, TRANSFER_REVIEWED } from "@/modules/messaging/reply/release-marks";

import { readingHash } from "../evals/tra-loi-thanh-ket-qua-goi/bam";

const root = resolve(import.meta.dirname, "..");
const text = (path: string) => readFileSync(join(root, path), "utf8");
const measured = { model: "m-1", ...READING_HASH, at: "2026-12-25T00:00:00Z" };
const reviewed = { by: "[Tên]", on: "2026-12-25", ownersWord: "cho bật" };
const open = { hasKey: true, model: "m-1", measured, reviewed };

describe("whether a reply may be read", () => {
  it("takes the key and both marks, and says the first that is missing", () => {
    const seen = [true, false].flatMap((hasKey) =>
      [measured, null].flatMap((m) =>
        [reviewed, null].map((r) => shutBy({ hasKey, model: "m-1", measured: m, reviewed: r })),
      ),
    );
    expect(seen).toEqual([
      null,
      "file-not-reviewed",
      "not-measured",
      "not-measured",
      "no-key",
      "no-key",
      "no-key",
      "no-key",
    ]);
  });

  it.each([
    ["another model", { ...open, model: "m-2" }],
    ["other words", { ...open, measured: { ...measured, words: "0" } }],
    ["other code", { ...open, measured: { ...measured, code: "0" } }],
    ["no time", { ...open, measured: { ...measured, at: " " } }],
  ])("is shut after a measure of %s", (_, of) => {
    expect(shutBy(of), "switch opened without a passing measure").toBe("not-measured");
  });

  it.each([
    ["name", { ...reviewed, by: "" }],
    ["day", { ...reviewed, on: "hôm qua" }],
    ["day of the calendar", { ...reviewed, on: "2099-99-99" }],
    ["day of that month", { ...reviewed, on: "2026-02-30" }],
    ["word of the owner", { ...reviewed, ownersWord: "  " }],
  ])("is shut by a review without a %s", (_, r) => {
    expect(shutBy({ ...open, reviewed: r })).toBe("file-not-reviewed");
  });

  it("is shut in what is committed", () => {
    expect(
      TRANSFER_REVIEWED,
      "switch opened without the owner's word on the transfer file",
    ).toBeNull();
    const committed = marksOf({ NODE_ENV: "production" });
    expect(committed).toEqual({ measured: MEASURED, reviewed: TRANSFER_REVIEWED });
    expect(shutBy({ hasKey: true, model: modelName(), ...committed })).not.toBeNull();
  });

  it("takes marks from the environment in a test, and never in production", () => {
    const handed = { OWNER_REPLY_MARKS: JSON.stringify({ measured, reviewed }) };
    expect(marksOf({ NODE_ENV: "test", ...handed })).toEqual({ measured, reviewed });
    for (const env of [{ NODE_ENV: "production" }, {}])
      expect(marksOf({ ...env, ...handed })).toEqual({
        measured: MEASURED,
        reviewed: TRANSFER_REVIEWED,
      });
    expect(marksOf({ NODE_ENV: "test", OWNER_REPLY_MARKS: "{}" })).toEqual({
      measured: null,
      reviewed: null,
    });
  });
});

describe("the hash of the reading", () => {
  it("is the one written beside the marks", () => {
    expect(
      READING_HASH,
      "measured another version: run bam.ts --write, then the measure again",
    ).toEqual(readingHash());
  });

  it("changes with one letter of any file of it, and of `fold`, and of nothing else", () => {
    const before = readingHash().code;
    const withChange = (path: string, change: (s: string) => string) =>
      readingHash((p) => (p === path ? change(text(p)) : text(p))).code;
    for (const file of READING_FILES)
      expect(
        withChange(file, (s) => `${s} `),
        `measured another version: ${file}`,
      ).not.toBe(before);
    const [fold] = READING_PARTS;
    expect(withChange(fold!.file, (s) => `${s}\n// more`)).toBe(before);
    expect(withChange(fold!.file, (s) => s.replace('.replace(/[đĐ]/g, "d")', ""))).not.toBe(before);
    // The one place that says whose names are hidden: a name left out there would leave unseen.
    expect(
      withChange("src/modules/messaging/reply/store.ts", (s) => s.replace("...members, ", "")),
      "names hidden no more, and still measured",
    ).not.toBe(before);
    // What is put into the request, and when: more words than were measured would leave under the same mark.
    for (const [name, from, to] of [
      [
        "readTurn",
        "words: wordsOf(burst), names",
        "words: wordsOf({ ...burst, said: burst.above }), names",
      ],
      [
        "openReply",
        "readBurst(seen.claim.words, ",
        "readBurst({ ...seen.claim.words, asked: id }, ",
      ],
    ] as const) {
      const changed = withChange("src/modules/messaging/reply/store.ts", (s) => {
        expect(s, `${name}: nothing to change`).toContain(from);
        return s.replace(from, to);
      });
      expect(changed, `measured another version: ${name}`).not.toBe(before);
    }
  });

  it("covers every file a reading runs through", () => {
    const parts = READING_PARTS.map((p) => `${p.file}#${p.name}`);
    const missing = new Set<string>();
    for (const file of READING_FILES)
      for (const { name, from } of importsOf(file)) {
        const home = definedIn(name, from);
        if (READING_FILES.includes(home) || home in NOT_READING) continue;
        if (!parts.includes(`${home}#${name}`)) missing.add(`${file} uses ${name} of ${home}`);
      }
    expect([...missing], "a file of the reading is not hashed").toEqual([]);
    // Control: the walk does find a name behind a public door.
    expect(definedIn("readPrice", "src/modules/listings/index.ts")).toBe(
      "src/modules/listings/edit-rules.ts",
    );
    expect(definedIn("redactText", "src/modules/imports/index.ts")).toBe(
      "src/modules/imports/redact.ts",
    );
    expect(importsOf("src/modules/messaging/reply/judge.ts").length).toBeGreaterThan(3);
  });
});

describe("the path of one reading", () => {
  const words = (said: string) => ({
    asked: null,
    above: [],
    before: [],
    said: [said],
    wroteAt: new Date(0),
  });
  const answering = (value: unknown) => {
    const sent: string[] = [];
    const parse = async (body: { messages: { content: string }[] }) => {
      sent.push(body.messages[0]!.content);
      return { stop_reason: "end_turn", parsed_output: value, usage: {} };
    };
    const deps = {
      client: () => ({ messages: { parse } }),
      log: () => {},
      timeoutMs: 1000,
    } as unknown as AskDeps;
    return { deps, sent };
  };
  const names = { owner: ["Thử"], company: [] };

  it("masks, asks and judges", async () => {
    const { deps, sent } = answering({ outcome: "PriceLowered", priceWords: "4 tỷ 1" });
    expect(await readBurst(words("Thử đây, để 4 tỷ 1"), names, deps)).toEqual({
      outcome: "PriceLowered",
      price: { bare: false, value: 4_100_000_000 },
    });
    expect(sent).toEqual(['{"asked":null,"said":["[Tên] đây, để 4 tỷ 1"]}']);
  });

  it("asks nothing when nothing may leave, and tells a failure from silence", async () => {
    const { deps, sent } = answering({ outcome: "none", priceWords: null });
    expect(await readBurst(words("a".repeat(2001)), names, deps)).toBeNull();
    expect(sent).toEqual([]);
    expect(await readBurst(words("chào em"), names, deps)).toBeNull();
    expect(await readBurst(words("chào em"), names, { ...deps, client: () => null })).toBe(
      "failed",
    );
  });
});

/** The value imports of a file: each name, and the file of this repository it is imported from. */
function importsOf(file: string): { name: string; from: string }[] {
  const out: { name: string; from: string }[] = [];
  for (const m of text(file).matchAll(/^import (?!type\b)([^;]*?) from "([^"]+)";/gms)) {
    const from = resolved(m[2]!, file);
    if (from === null) continue; // a package, pinned by the lockfile
    const inside = /\{([\s\S]*)\}/.exec(m[1]!);
    if (!inside) throw new Error(`${file}: an import this walk cannot follow: ${m[0]}`);
    for (const one of inside[1]!.split(",").map((s) => s.trim()))
      if (one && !one.startsWith("type ")) out.push({ name: one.split(" as ")[0]!, from });
  }
  return out;
}

function resolved(specifier: string, file: string): string | null {
  const base = specifier.startsWith("@/")
    ? join(root, "src", specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(root, dirname(file), specifier)
      : null;
  if (base === null) return null;
  const found = [`${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find((p) => existsSync(p));
  if (!found) throw new Error(`${file}: cannot find ${specifier}`);
  return relative(root, found);
}

/** The file that defines a name, through the public doors that only pass it on. */
function definedIn(name: string, file: string): string {
  const source = text(file);
  if (new RegExp(`^export (?:async )?(?:function|const|class) ${name}\\b`, "m").test(source))
    return file;
  for (const m of source.matchAll(/^export \{([^}]*)\} from "([^"]+)";/gm))
    if (m[1]!.split(",").some((n) => n.trim() === name))
      return definedIn(name, resolved(m[2]!, file)!);
  for (const m of source.matchAll(/^export \* from "([^"]+)";/gm)) {
    const at = resolved(m[1]!, file);
    if (at === null) continue;
    try {
      return definedIn(name, at);
    } catch {
      // not behind this door; try the next
    }
  }
  throw new Error(`${name} is not defined behind ${file}`);
}
