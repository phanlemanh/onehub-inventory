// Row NQ-B, AC-11: what a dialog sends is what its controls said when it was sent. The cases of saving.test.tsx press
// the dialogs that are there; this one reads every dialog, so one written later that forgets to hold its controls still
// is red the day it is written.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "./copy-of-src";
import { FREE, SKIP } from "./declared";
import { checkFree, readTree } from "./reader";

const now = checkFree(readTree(ROOT, SKIP), FREE);
const after = (edits: Parameters<typeof brokenCopy>[0]) =>
  checkFree(readTree(brokenCopy(edits), SKIP), FREE).problems;

const SAY = "control free while its dialog sends:";
const NEW = "src/modules/contacts/ui/new-form.tsx";
const form = (body: string, more = "") => `"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { FormDialog } from "@/components/candidate/form-dialog";
${more}
export function NewForm() {
  const [name, setName] = useState("");
  const [on, setOn] = useState(false);
  const [busy] = useState(false);
  return <FormDialog title="x" open busy={busy}>${body}</FormDialog>;
}
`;

describe("the controls of a dialog that sends", () => {
  it("every one is held still while it sends, or has a reason", () => {
    console.info([JSON.stringify(now.counts), ...now.listed.map((l) => `  ${l}`)].join("\n"));
    expect(now.problems).toEqual([]);
    const { controls, held, exempt } = now.counts;
    expect(held).toBeGreaterThan(20);
    expect(held! + exempt!).toBe(controls);
  });

  it.each([
    ["a field", `<Input value={name} onChange={(e) => setName(e.target.value)} />`, "Input name"],
    [
      "a field told it is never still",
      `<Input value={name} readOnly={false} onChange={(e) => setName(e.target.value)} />`,
      "Input name",
    ],
    ["a choice", `<Checkbox checked={on} onCheckedChange={setOn} />`, "Checkbox on"],
  ])("a new dialog that forgets %s is red", (_name, body, what) => {
    expect(after({ [NEW]: () => form(body) })).toEqual([`${SAY} ${NEW} ${what}`]);
  });

  it("control: held still while it sends is green", () => {
    expect(
      after({
        [NEW]: () =>
          form(`<Input value={name} readOnly={busy} onChange={(e) => setName(e.target.value)} />
<Checkbox checked={on} disabled={busy} onCheckedChange={setOn} />`),
      }),
    ).toEqual([]);
  });

  it("a field drawn by a component of its own is red too", () => {
    const own = `const Own = (p: { v: string; set: (s: string) => void }) => (
  <Input value={p.v} onChange={(e) => p.set(e.target.value)} />
);`;
    expect(after({ [NEW]: () => form(`<Own v={name} set={setName} />`, own) })).toEqual([
      `${SAY} ${NEW} Input p.v`,
    ]);
  });

  it("the lock taken out of a dialog that is there is red", () => {
    const at = "src/modules/listings/ui/view-name-dialog.tsx";
    expect(after({ [at]: swap("readOnly={busy}", "") })).toEqual([`${SAY} ${at} Input name`]);
  });
});
