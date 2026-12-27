// Row NQ-B, AC-6: a button is locked only while something is being sent, or for a reason written down here. The eight
// submit buttons of row NQ-A keep their own test (tests/ap-0312/nut-gui.test.tsx); this one reads every screen.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "./copy-of-src";
import { LOCKED, SKIP } from "./declared";
import { checkLocked, readTree } from "./reader";

const tree = readTree(ROOT, SKIP);
const now = checkLocked(tree, LOCKED);
const after = (edits: Parameters<typeof brokenCopy>[0]) =>
  checkLocked(readTree(brokenCopy(edits), SKIP), LOCKED).problems;

const SAY = "button locked by something other than busy:";
const NEW = "src/modules/contacts/ui/new-form.tsx";
const form = (attrs: string, before = "") => `"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { FormDialog } from "@/components/candidate/form-dialog";

export function NewForm() {
  const [name] = useState("");
  const [saving] = useState(false);
  ${before}
  return ${attrs};
}
`;

describe("locked buttons", () => {
  it("every one is busy or has a reason, and the parts add up", () => {
    console.info([JSON.stringify(now.counts), ...now.listed.map((l) => `  ${l}`)].join("\n"));
    expect(now.problems).toEqual([]);
    const { files, buttons, busy, reasons, debts, handed } = now.counts;
    for (const n of [files, buttons, busy, reasons, handed]) expect(n).toBeGreaterThan(0);
    expect(busy! + reasons! + debts!).toBe(buttons);
    for (const r of LOCKED.reasons)
      expect(now.listed.join("\n")).toContain(`${r.file} ${r.what}: ${r.why}`);
  });

  it("a button locked by an empty field is red on any screen", () => {
    expect(after({ [NEW]: () => form(`<Button disabled={!name}>Lưu</Button>`) })).toEqual([
      `${SAY} ${NEW} !name`,
    ]);
    expect(
      after({ [NEW]: () => form(`<Button disabled={saving || name === ""}>Lưu</Button>`) }),
    ).toEqual([`${SAY} ${NEW} saving || name === ""`]);
  });

  it("control: a button locked while saving is green", () => {
    expect(
      after({
        [NEW]: () => form(`<Button disabled={busy}>Lưu</Button>`, "const busy = saving === true;"),
      }),
    ).toEqual([]);
  });

  it("a busy name that hides another condition where it is declared is red", () => {
    expect(
      after({
        [NEW]: () => form(`<Button disabled={busy}>Lưu</Button>`, "const busy = saving || !name;"),
      }),
    ).toEqual([`${SAY} ${NEW} busy`]);
  });

  it("a dialog told it is busy because a field is empty is red", () => {
    expect(
      after({ [NEW]: () => form(`<FormDialog title="x" open busy={saving || !name} />`) }),
    ).toEqual([`${SAY} ${NEW} busy={saving || !name}`]);
  });

  it("a hook that hands out a busy hiding another condition is red", () => {
    expect(after({ [NEW]: () => form(`{ busy: saving || !name } as never`) })).toEqual([
      `${SAY} ${NEW} busy: saving || !name`,
    ]);
  });

  it.each([
    [
      "a hook that hands the name out bare",
      form(`{ busy } as never`, "const busy = saving || !name;"),
      "busy",
    ],
    [
      "a hook that hands it out under another name",
      form(`{ busy: blocked } as never`, "const blocked = saving || !name;"),
      "busy: blocked",
    ],
    [
      "the condition inside Boolean()",
      form(`<Button disabled={busy}>Lưu</Button>`, "const busy = Boolean(saving || !name);"),
      "busy",
    ],
    [
      "the condition inside useMemo()",
      form(
        `<Button disabled={busy}>Lưu</Button>`,
        "const busy = useMemo(() => saving || !name, [saving, name]);",
      ),
      "busy",
    ],
    [
      "the lock spread onto the button",
      form(`<Button {...waiting}>Lưu</Button>`, "const waiting = { disabled: !name };"),
      "...waiting: !name",
    ],
    [
      "the lock spread as an object written there",
      form(`<Button {...(name ? {} : { disabled: true })}>Lưu</Button>`),
      "...(name ? {} : { disabled: true }): true",
    ],
    ["aria-disabled", form(`<Button aria-disabled={!name}>Lưu</Button>`), "!name"],
    [
      "a fieldset around the button",
      form(`<fieldset disabled={!name}><Button>Lưu</Button></fieldset>`),
      "!name",
    ],
  ])("%s is red", (_how, text, what) => {
    expect(after({ [NEW]: () => text })).toEqual([`${SAY} ${NEW} ${what}`]);
  });

  it("the save hook of Contacts, its busy hiding the problems it found, is red", () => {
    const file = "src/modules/contacts/ui/contacts-grid.tsx";
    const red = after({
      [file]: swap(
        "  return { problems, taken, failed, conflict, setConflict, busy, save, begin, sent };",
        "  const blocked = busy || problems.length > 0;\n  return { problems, taken, failed, conflict, setConflict, busy: blocked, save, begin, sent };",
      ),
    });
    expect(red).toEqual([`${SAY} ${file} busy: blocked`]);
  });

  it("control: a lock spread while saving, a busy handed out bare and a text named busy are green", () => {
    for (const text of [
      form(`<Button {...waiting}>Lưu</Button>`, "const waiting = { disabled: saving };"),
      form(`{ busy } as never`, "const busy = saving === true;"),
      form(`{ busy: words } as never`, 'const words = "x";'),
    ])
      expect(after({ [NEW]: () => text })).toEqual([]);
  });

  it("a declared button whose condition changed is red twice: the button and its reason", () => {
    const file = "src/modules/listings/ui/save-view-buttons.tsx";
    const red = after({
      [file]: swap("disabled={busy || !view}", "disabled={busy || !view || view.shared}"),
    });
    expect(red).toEqual([
      `${SAY} ${file} busy || !view || view.shared`,
      `stale exemption: ${file} busy || !view`,
    ]);
  });
});
