// @vitest-environment jsdom
// Record ap-quyet-dinh-thiet-ke-0312, AC-4 (E5), ledger row decision:button-verbs-by-task: the button that opens an add dialog
// and the button that commits it do not share a first word, and their words are the ones the owner chose for Hỏi-3 at
// Gate 1. The words are read from the record's ledger — the gate1 line with `decided_by` that answers Hỏi-3 — never
// from the S1 recommendation and never copied by hand; the words on screen are read from the DOM.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { AliasDialog, FieldDialog, LabelDialog } from "@/modules/company-config/ui/layer-dialogs";
import { SessionRoles } from "@/modules/identity/ui";
import { SaveViewButtons } from "@/modules/listings/ui/save-view-buttons";
import { savedViewCopy } from "@/modules/listings/ui/saved-view-copy";
import type { Role } from "@/generated/ontology";
import { label } from "@/modules/company-config";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: () => {}, push: () => {} }) }));

const LEDGER = "_acceptance/ap-quyet-dinh-thiet-ke-0312/decisions.jsonl";
const OUT = ".acceptance-runs/ap-quyet-dinh-thiet-ke-0312/chu-nut-dom.json";

beforeAll(() => {
  Element.prototype.getAnimations ??= () => [];
});
afterEach(cleanup);

type Line = { stage?: string; answers?: string; decided_by?: string; decision?: string };

/** The opener/commit pairs of the owner's answer to Hỏi-3, in the order the answer gives them. */
export function ownerPairs(ledger: string): [string, string][] {
  const lines = ledger
    .split("\n")
    .filter(Boolean)
    .map((l) => {
      try {
        return JSON.parse(l) as Line;
      } catch {
        return {} as Line;
      }
    });
  const answer = lines
    .filter((l) => l.stage === "gate1" && l.answers === "Hỏi-3" && l.decided_by)
    .at(-1);
  if (!answer?.decision) throw new Error("Hỏi-3 has no owner answer at Gate 1");
  return [...answer.decision.matchAll(/«([^»]+)»\/«([^»]+)»/g)].map((m) => [m[1]!, m[2]!]);
}

const firstWord = (s: string) => s.trim().split(/\s+/)[0] ?? "";

/** Problems of the pairs read on screen against the owner's pairs. */
export function pairProblems(
  onScreen: { dialog: string; opener: string; commit: string }[],
  owner: [string, string][],
): string[] {
  const out: string[] = [];
  if (onScreen.length !== 4) out.push(`read ${onScreen.length} pairs, want 4`);
  onScreen.forEach((p, i) => {
    if (firstWord(p.opener) === firstWord(p.commit))
      out.push(`opener and commit share «${firstWord(p.opener)}» in ${p.dialog}`);
    const want = owner[i];
    if (!want || want[0] !== p.opener || want[1] !== p.commit)
      out.push(
        `${p.dialog} reads «${p.opener}»/«${p.commit}», owner chose «${want?.[0]}»/«${want?.[1]}»`,
      );
  });
  return out;
}

const VIEW_LABELS = {
  view: label("SavedView"),
  add: label("AddSavedView"),
  save: label("SaveView"),
  saveChanges: label("SaveViewChanges"),
  saveAsNew: label("SaveAsNewView"),
  rename: label("RenameView"),
  remove: label("RemoveView"),
  unit: label("Unit"),
  inventory: label("Inventory"),
};

/** Renders one dialog's opener, presses it, and reads the opener's and the submit's words from the DOM. */
async function readPair(
  dialog: string,
  ui: React.ReactElement,
  opener: RegExp,
  roles: readonly Role[] = ["CompanyAdmin"],
) {
  render(<SessionRoles roles={roles}>{ui}</SessionRoles>);
  const button = screen.getByRole("button", { name: opener });
  const openerWords = button.textContent?.trim() ?? "";
  fireEvent.click(button);
  await waitFor(() => expect(document.querySelector('form button[type="submit"]')).not.toBeNull());
  const commit = document.querySelector('form button[type="submit"]')!.textContent?.trim() ?? "";
  cleanup();
  return { dialog, opener: openerWords, commit };
}

describe("opener and commit words of the four add dialogs (AC-4)", () => {
  it("read from the DOM, they are the owner's Hỏi-3 words and never share a first word", async () => {
    const owner = ownerPairs(readFileSync(LEDGER, "utf8"));
    expect(owner).toHaveLength(4);
    const done = () => undefined;
    const onScreen = [
      await readPair(
        "AddCompanyLabel",
        <LabelDialog concepts={["Building"]} onDone={done} />,
        /^Thêm/,
      ),
      await readPair("AddCustomField", <FieldDialog onDone={done} />, /^Thêm/),
      await readPair("AddValueAlias", <AliasDialog fields={[]} onDone={done} />, /^Thêm/),
      await readPair(
        "AddSavedView",
        <SaveViewButtons
          current={null}
          open={null}
          changed={false}
          taken={[]}
          copy={savedViewCopy(VIEW_LABELS)}
        />,
        new RegExp(`^${label("AddSavedView")}`),
        // A view is saved by the people who work the inventory, not by the company's administrator.
        ["ListAgent"],
      ),
    ];
    mkdirSync(dirname(OUT), { recursive: true });
    writeFileSync(OUT, `${JSON.stringify(onScreen, null, 2)}\n`);
    expect(pairProblems(onScreen, owner)).toEqual([]);
  });

  describe("red direction, same functions", () => {
    const owner: [string, string][] = [
      ["Thêm nhãn riêng", "Lưu nhãn"],
      ["Thêm trường riêng", "Lưu trường"],
      ["Thêm cách viết", "Lưu cách viết"],
      ["Thêm góc nhìn", "Lưu góc nhìn"],
    ];
    const good = owner.map(([opener, commit], i) => ({ dialog: `D${i}`, opener, commit }));

    it("the good pairs pass", () => {
      expect(pairProblems(good, owner)).toEqual([]);
    });

    it("a shared first word is named", () => {
      const bad = [
        { dialog: "AddCompanyLabel", opener: "Thêm nhãn riêng", commit: "Thêm" },
        ...good.slice(1),
      ];
      expect(pairProblems(bad, owner)).toContain(
        "opener and commit share «Thêm» in AddCompanyLabel",
      );
    });

    it("a ledger with only the S1 recommendation has no owner answer", () => {
      const s1 = JSON.stringify({ stage: "S1", decision: "«Thêm nhãn riêng»/«Lưu nhãn»" });
      expect(() => ownerPairs(s1)).toThrow("Hỏi-3 has no owner answer at Gate 1");
    });
  });
});
