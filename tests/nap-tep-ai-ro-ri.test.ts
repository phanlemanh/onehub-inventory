// E2 of row NT-E (nap-tep-ai-de-xuat, AC-2): the leak check. Every file of the dirty set (evals/nap-tep-ai/) and of the
// import fixtures (tests/fixtures/nhap-excel/) is read by the real reader, marked by the real three tiers, and turned
// into the call suggestFrom makes, read from a fake client; no string of personal data seeded into those files may be in it. Each check
// carries its break: an unmasked copy of the request leaks, and a seed no file holds is caught.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { readTable } from "@/modules/imports";
import type { LLMClient } from "@/ai/llm";
import { columnsToAsk, suggestFrom } from "@/modules/imports/suggest";

import { asPersonMeetsIt, type FileKey } from "../evals/nap-tep-ai/ban-lam";

const root = resolve(import.meta.dirname, "..");
const DIRTY = join(root, "evals", "nap-tep-ai");
const FIXTURES = join(root, "tests", "fixtures", "nhap-excel");
const KEYS = JSON.parse(readFileSync(join(DIRTY, "dap-an.json"), "utf8")) as Record<
  string,
  FileKey
>;
const SEEDS = (JSON.parse(readFileSync(join(DIRTY, "gieo.json"), "utf8")) as { seeds: string[] })
  .seeds;

const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(xlsx|csv)$/.test(f) ? [p] : [];
  });

interface Read {
  name: string;
  headers: string[];
  rows: string[][];
}

async function readAll(): Promise<Read[]> {
  const out: Read[] = [];
  for (const path of [...files(DIRTY), ...files(FIXTURES)]) {
    const t = await readTable(new File([readFileSync(path)], basename(path)), basename(path));
    if (t.ok) out.push({ name: path.slice(root.length + 1), headers: t.headers, rows: t.rows });
  }
  return out;
}

/** Every seed found in a request, as the pinned message. */
const leaksOf = (name: string, request: string, seeds: readonly string[]) =>
  seeds.filter((s) => request.includes(s)).map((s) => `leak: ${name} ${s}`);
/** Every seed no file holds: a check that finds nothing because nothing was planted is no check. */
const unplanted = (tables: readonly Read[], seeds: readonly string[]) => {
  const text = tables.map((t) => [t.headers, ...t.rows].flat().join("\n")).join("\n");
  return seeds.filter((s) => !text.includes(s)).map((s) => `seed not found in any file: ${s}`);
};
/** The request of a file as the screen sends it, once the person answered the unit code question when there was one. */
const columnsOf = (t: Read) => asPersonMeetsIt(t.headers, t.rows, KEYS[basename(t.name)]).columns;
/** What suggestFrom really hands to Claude for a file: the whole call, or null when it makes none. */
async function callOf(t: Read): Promise<{ call: string; columns: { values: string[] }[] } | null> {
  const calls: { messages: { content: string }[] }[] = [];
  const client = {
    messages: {
      parse: async (params: { messages: { content: string }[] }) => {
        calls.push(params);
        return { stop_reason: "end_turn", parsed_output: { columns: [] }, usage: {} };
      },
    },
  } as unknown as LLMClient;
  const layer = { labels: [], fields: [], aliases: [], templates: [] };
  await suggestFrom({ columns: columnsOf(t), layer }, t.rows, {
    client: () => client,
    log: () => {},
    timeoutMs: 1000,
  });
  if (!calls.length) return null;
  // The content is JSON inside JSON: read back once, a seed with a quote in it is matched as it stands in the file.
  const content = calls.flatMap((c) => c.messages.map((m) => m.content));
  return {
    call: [JSON.stringify(calls), ...content].join("\n"),
    columns: content.flatMap((c) => (JSON.parse(c) as { columns: { values: string[] }[] }).columns),
  };
}

describe("nap-tep-ai-ro-ri (E2)", () => {
  it("no seeded personal data is in any request built from the dirty set or the fixtures", async () => {
    const tables = await readAll();
    expect(tables.length).toBeGreaterThanOrEqual(7 + 5);
    expect(unplanted(tables, SEEDS)).toEqual([]);
    let sent = 0;
    let masked = 0;
    const leaks: string[] = [];
    for (const t of tables) {
      const made = await callOf(t);
      if (!made) continue;
      const { call, columns } = made;
      sent += columns.length;
      masked += columns
        .flatMap((c) => c.values)
        .filter((v) => /\[(SĐT|STK|email|Tên)\]/.test(v)).length;
      leaks.push(...leaksOf(t.name, call, SEEDS));
    }
    console.info(`[E2] ${tables.length} tệp · ${sent} cột gửi · ${masked} giá trị đã che`);
    expect(sent).toBeGreaterThan(10);
    expect(masked).toBeGreaterThan(5);
    expect(leaks).toEqual([]);
  });

  it("break: a request built without the redaction rule leaks, by name", async () => {
    const t = (await readAll()).find((x) => x.name.endsWith("cot-ghi-chu.csv"))!;
    const columns = columnsToAsk(columnsOf(t), t.rows);
    const raw = JSON.stringify({
      columns: columns.map((c) => ({ ...c, values: t.rows.map((r) => r[c.index] ?? "") })),
    });
    expect(leaksOf(t.name, raw, ["0900.000.018"])).toEqual([
      "leak: evals/nap-tep-ai/cot-ghi-chu.csv 0900.000.018",
    ]);
  });

  it("break: a seed no file holds is named", async () => {
    expect(unplanted(await readAll(), ["khong-co-o-dau-zz9"])).toEqual([
      "seed not found in any file: khong-co-o-dau-zz9",
    ]);
  });
});
