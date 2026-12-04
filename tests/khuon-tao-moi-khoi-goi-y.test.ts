// VP10-4 khuon-tao-moi-va-luat-truong, E9 — AC-9 (decision:field-rules, T5): the store holds exactly one suggestion
// input, the one the owner chose at the scope gate (Hỏi-1: ReUI Autocomplete), installed by the CLI under
// src/components/reui/, with its line in the block ledger design/intake/. A second one (a combobox) beside it breaks
// «one need, one solution» (decision 0023).
//   Healthy: the real vendor folders and ledger → no problem.
//   Break: a copy of the file list with a combobox added → «two suggestion inputs in the repo»; a ledger without the
//   line → «no intake line for src/components/reui/autocomplete.tsx».
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = resolve(__dirname, "..");
const CHOSEN = "src/components/reui/autocomplete.tsx";
/** A file is a suggestion input when it builds on one of these Base UI parts. */
const SUGGESTION_PARTS = /from "@base-ui\/react\/(?:autocomplete|combobox)"/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** The vendor files under src/components/ui and src/components/reui, with their text. */
function vendorFiles(): { path: string; text: string }[] {
  return ["src/components/ui", "src/components/reui"].flatMap((dir) =>
    files(resolve(ROOT, dir)).map((path) => ({
      path: relative(ROOT, path),
      text: readFileSync(path, "utf8"),
    })),
  );
}

/** The `tep` of every line of the block ledger. */
function intakeFiles(): string[] {
  const dir = resolve(ROOT, "design/intake");
  return readdirSync(dir)
    .filter((name) => name.endsWith(".yaml") && !name.startsWith("_"))
    .flatMap((name) => {
      const tep = /^tep: (.+)$/m.exec(readFileSync(join(dir, name), "utf8"))?.[1]?.trim();
      return tep ? [tep] : [];
    });
}

function suggestionProblems(vendor: { path: string; text: string }[], intake: string[]): string[] {
  const out: string[] = [];
  const blocks = vendor.filter((f) => SUGGESTION_PARTS.test(f.text)).map((f) => f.path);
  if (blocks.length > 1) out.push("two suggestion inputs in the repo");
  if (!blocks.includes(CHOSEN)) out.push(`the suggestion input is not ${CHOSEN}`);
  if (!intake.includes(CHOSEN)) out.push(`no intake line for ${CHOSEN}`);
  return out;
}

describe("E9 · one suggestion input in the store", () => {
  it("is the ReUI Autocomplete, with its intake line, and nothing beside it", () => {
    expect(suggestionProblems(vendorFiles(), intakeFiles())).toEqual([]);
  });

  it("the check fails on a copy with a combobox added", () => {
    const copy = [
      ...vendorFiles(),
      {
        path: "src/components/ui/combobox.tsx",
        text: 'import { Combobox } from "@base-ui/react/combobox"',
      },
    ];
    expect(suggestionProblems(copy, intakeFiles())).toEqual(["two suggestion inputs in the repo"]);
  });

  it("the check fails on a ledger without the block's line", () => {
    const copy = intakeFiles().filter((tep) => tep !== CHOSEN);
    expect(suggestionProblems(vendorFiles(), copy)).toEqual([`no intake line for ${CHOSEN}`]);
  });
});
