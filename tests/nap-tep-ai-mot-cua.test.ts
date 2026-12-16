// E5 of row NT-E (nap-tep-ai-de-xuat, AC-8): the column guess calls Claude the way the repository's llm layer asks —
// no temperature, no forced tool, the model from modelName(), the answer read only after checked() — and with no key
// the import makes no call at all. Each scan carries a planted positive control with its pinned message.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import type { LLMClient } from "@/ai/llm";
import { NO_CHOICES, matchColumns } from "@/modules/imports";
import { defaultAskDeps, suggestFrom } from "@/modules/imports/suggest";

const root = resolve(import.meta.dirname, "..");
const files = (dir: string): string[] =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(f) ? [p] : [];
  });
const scanned = [...files(join(root, "src/ai")), ...files(join(root, "src/modules/imports"))];

/** Every forbidden request setting found in a file's code, comments aside. */
function forbidden(file: string, text: string): string[] {
  const code = text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
  const rel = file.slice(root.length + 1);
  return [
    ...(/\btemperature\b/.test(code) ? [`temperature sent: ${rel}`] : []),
    ...(/\btool_choice\b/.test(code) ? [`tool_choice forced: ${rel}`] : []),
  ];
}

afterEach(() => vi.unstubAllGlobals());

describe("one door to Claude", () => {
  it("sends no temperature and forces no tool, in src/ai and in the imports module", () => {
    expect(scanned.length).toBeGreaterThan(10);
    expect(scanned.flatMap((f) => forbidden(f, readFileSync(f, "utf8")))).toEqual([]);
    const planted = join(root, "src/ai/planted.ts");
    expect(
      forbidden(
        planted,
        "client.messages.parse({ temperature: 0, tool_choice: { type: 'tool' } })",
      ),
    ).toEqual(["temperature sent: src/ai/planted.ts", "tool_choice forced: src/ai/planted.ts"]);
  });

  it("reads the model from modelName() and the answer only after checked()", () => {
    const text = readFileSync(join(root, "src/ai/column-meaning.ts"), "utf8");
    expect(text).toMatch(/model:\s*modelName\(\)/);
    const at = (needle: string) => text.indexOf(needle);
    expect(at("checked(")).toBeGreaterThan(-1);
    expect(at("checked(")).toBeLessThan(at("response.parsed_output"));
  });

  it("makes no call when the server has no key", async () => {
    const calls: string[] = [];
    vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
      calls.push(String(input));
      throw new Error("no network in make check");
    });
    // Three rows under two columns of figures make the header row sure, so the only thing missing is the key.
    const headers = ["Mã căn", "Giá chào", "Diện tích", "Phí QL"];
    const rows = [
      ["A1-01", "2,5 tỷ", "68", "15000"],
      ["A1-02", "3,1 tỷ", "75", "12000"],
      ["A1-03", "2,9 tỷ", "70", "15000"],
    ];
    const layer = { labels: [], fields: [], aliases: [], templates: [] };
    const columns = matchColumns(headers, layer, NO_CHOICES, rows);
    const lines: unknown[] = [];
    const deps = {
      ...defaultAskDeps({ NODE_ENV: "test", ANTHROPIC_API_KEY: "" }),
      log: (l: unknown) => lines.push(l),
    };
    expect(await suggestFrom({ columns, layer }, rows, deps)).toEqual([]);
    expect([calls, lines]).toEqual([[], []]);
    // Control: the same table with a client makes its one call.
    let asked = 0;
    const parse = async () => {
      asked += 1;
      return { stop_reason: "end_turn", parsed_output: { columns: [] }, usage: {} };
    };
    const client = () => ({ messages: { parse } }) as unknown as LLMClient;
    await suggestFrom({ columns, layer }, rows, { ...deps, client });
    expect([asked, lines.length]).toEqual([1, 1]);
  });
});
