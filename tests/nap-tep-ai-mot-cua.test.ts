// E5 of row NT-E (nap-tep-ai-de-xuat, AC-8): the column guess calls Claude the way the repository's llm layer asks —
// no temperature, no forced tool, the model from modelName(), the answer read only after checked() — and with no key
// the import makes no call at all. Each scan carries a planted positive control with its pinned message.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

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
    const headers = ["Mã căn", "Hướng BC", "Phí QL"];
    const rows = [["A1-01", "Đông", "15000"]];
    const layer = { labels: [], fields: [], aliases: [], templates: [] };
    const columns = matchColumns(headers, layer, NO_CHOICES, rows);
    const lines: unknown[] = [];
    const deps = {
      ...defaultAskDeps({ NODE_ENV: "test", ANTHROPIC_API_KEY: "" }),
      log: (l: unknown) => lines.push(l),
    };
    expect(await suggestFrom({ columns, layer }, rows, deps)).toEqual([]);
    expect([calls, lines]).toEqual([[], []]);
  });
});
