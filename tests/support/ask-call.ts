// What suggestFrom really sends to Claude for a table, read from a fake client: the measures of row NT-E look at the
// call, never at an object a test builds. The module under test needs `vi.mock("server-only")` in the test file.
import type { LLMClient } from "@/ai/llm";
import { matchColumns, NO_CHOICES, type ColumnMatch } from "@/modules/imports";
import { suggestFrom } from "@/modules/imports/suggest";

import { EMPTY_LAYER } from "../../evals/nap-tep-ai/ban-lam";

export interface SentColumn {
  index: number;
  header: string;
  values: string[];
  kind?: string;
}
export interface SentCall {
  /** Everything handed to the client, and the message read back once (it is JSON inside JSON). */
  text: string;
  system: string;
  columns: SentColumn[];
}

/** The calls made for a table: one, or none. */
export async function callsFor(
  columns: readonly ColumnMatch[],
  rows: readonly (readonly string[])[],
): Promise<SentCall[]> {
  const calls: SentCall[] = [];
  const parse = async (params: { system: string; messages: { content: string }[] }) => {
    const content = params.messages.map((m) => m.content);
    calls.push({
      text: [JSON.stringify(params), ...content].join("\n"),
      system: params.system,
      columns: content.flatMap((c) => (JSON.parse(c) as { columns: SentColumn[] }).columns),
    });
    return { stop_reason: "end_turn", parsed_output: { columns: [] }, usage: {} };
  };
  await suggestFrom({ columns, layer: EMPTY_LAYER }, rows, {
    client: () => ({ messages: { parse } }) as unknown as LLMClient,
    log: () => {},
    timeoutMs: 1000,
  });
  return calls;
}

const BESIDE = ["Mã căn", "Tầng", "Diện tích", "Giá chào", "Hướng"];
/** What one open column sends. Five known columns stand beside it, so the header row is sure. */
export async function sentFor(cells: readonly string[], header = "Cột lạ"): Promise<SentColumn> {
  const at = BESIDE.length;
  const rows = Array.from({ length: Math.max(cells.length, 3) }, (_, i) => [
    `A1-${10 + i}`,
    `${3 + i}`,
    `${60 + i}m2`,
    `${3 + i} tỷ`,
    ["Đông", "Tây", "Nam"][i % 3]!,
    cells[i] ?? "",
  ]);
  const columns = matchColumns([...BESIDE, header], EMPTY_LAYER, NO_CHOICES, rows).map(
    (c): ColumnMatch => (c.index === at ? { ...c, mark: "ask", why: "unknown", target: null } : c),
  );
  const sent = (await callsFor(columns, rows))[0]?.columns.find((c) => c.index === at);
  if (!sent) throw new Error(`the column under test was not sent: ${header}`);
  return sent;
}
