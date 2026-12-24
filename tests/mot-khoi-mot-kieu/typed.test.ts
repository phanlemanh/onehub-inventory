// Row NQ-B, AC-5: every field that takes text reaches the question asked before typed words are lost, and nothing opens
// over a record without that question. Each check is seen going red on a broken copy of the source.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "./copy-of-src";
import { OPENERS, SKIP, TYPED } from "./declared";
import {
  checkOpeners,
  checkTyped,
  readTree,
  type OpenerNames,
  type Report,
  type TypedNames,
} from "./reader";

const PARTS = "src/modules/listings/ui/record-parts";
const PRICE = `${PARTS}/quick-edit.tsx`;
const CALL = `${PARTS}/call-mode.tsx`;
const OWNER = "src/modules/contacts/ui/owner-part.tsx";
const MESSAGE = "src/modules/sharing/ui/copy-panel.tsx";
const NEW = "src/modules/contacts/ui/new-sheet.tsx";

const tree = readTree(ROOT, SKIP);

/**
 * What the tree still owes to Task 1 of the plan, which waits for row 3i: the frame's openers do not ask yet, and the
 * call mode does not count its closing price and date. Written out so the check says what is true today; the change that
 * repays a line has to take it out here.
 */

const say = (r: Report) =>
  console.info([JSON.stringify(r.counts), ...r.listed.map((l) => `  ${l}`)].join("\n"));

/** The problems a break adds to those of the tree as it is. */
const added = (after: Report, before: Report) =>
  after.problems.filter((p) => !before.problems.includes(p));

const typedNow = checkTyped(tree, TYPED);
const typedAfter = (edits: Parameters<typeof brokenCopy>[0], d: TypedNames = TYPED) =>
  added(checkTyped(readTree(brokenCopy(edits), SKIP), d), typedNow);

const sheet = (body: string, imports = "") => `"use client";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent } from "@/components/ui/sheet";
${imports}
export function NewSheet() {
  const [words, setWords] = useState("");
  return ${body};
}
`;
const FIELD = `<Input value={words} onChange={(e) => setWords(e.target.value)} />`;

describe("typed fields", () => {
  it("every field asks, is held by a place that asks, or has a reason", () => {
    say(typedNow);
    expect(typedNow.problems).toEqual([]);
    const { files, filesWithField, fields, dialog, wired, held, exempt } = typedNow.counts;
    for (const n of [files, filesWithField, fields, dialog, wired, held, exempt])
      expect(n).toBeGreaterThan(0);
    expect(dialog! + wired! + held! + exempt!).toBe(fields);
    for (const r of TYPED.reasons)
      expect(typedNow.listed.join("\n")).toContain(`${r.file} ${r.what}: ${r.why}`);
  });

  it("a new sheet with a field is red", () => {
    expect(
      typedAfter({
        [NEW]: () => sheet(`<Sheet open><SheetContent>${FIELD}</SheetContent></Sheet>`),
      }),
    ).toEqual([`typed place without a leave question: ${NEW} words`]);
  });

  it("a field under another name is still a field", () => {
    expect(
      typedAfter({
        [NEW]: () =>
          sheet(
            `<Box value={words} onChange={(e) => setWords(e.target.value)} />`,
            `import { Textarea as Box } from "@/components/ui/textarea";`,
          ),
      }),
    ).toEqual([`typed place without a leave question: ${NEW} words`]);
  });

  it("control: a field inside FormDialog stays green", () => {
    const text = sheet(
      `<FormDialog title="x" open>${FIELD}</FormDialog>`,
      `import { FormDialog } from "@/components/candidate/form-dialog";`,
    );
    expect(typedAfter({ [NEW]: () => text })).toEqual([]);
    expect(
      typedAfter({ [NEW]: () => text.replace(" open>", " open askBeforeDiscard={false}>") }),
    ).toEqual([`typed place without a leave question: ${NEW} words`]);
  });

  it.each([
    ["the price sheet", PRICE, swap("text.trim() !== opened && ", ""), ["text"]],
    [
      "a new owner",
      OWNER,
      swap(`(draft.fullName.trim() !== "" || draft.phone.trim() !== "") &&`, ""),
      ["draft.fullName", "draft.phone"],
    ],
    ["an owner's edit", OWNER, swap("editTyped(edit) && ", ""), ["edit.fullName", "phone"]],
    [
      "one word of an owner's edit",
      OWNER,
      swap("fullName.trim() !== opened.fullName.trim() ||", ""),
      ["edit.fullName"],
    ],
    [
      "the message to a customer",
      MESSAGE,
      swap("message !== null && message !== sample && message !== taken", "units.length < 0"),
      ["greeting"],
    ],
    [
      "the message, its words never handed to the panel",
      MESSAGE,
      swap("  useRecordLeave(leave);\n", ""),
      ["greeting"],
    ],
    ["one word of the call", CALL, swap(`draft.note.trim() !== "" ||`, ""), ["draft.note"]],
  ])("%s taken out of the question is red", (_name, file, edit, fields) => {
    expect(typedAfter({ [file]: edit })).toEqual(
      fields.map((f) => `typed place without a leave question: ${file} ${f}`),
    );
  });

  it("a field drawn inside a dialog, and once outside one, is red", () => {
    const text = sheet(
      `<FormDialog title="x" open><Field words={words} set={setWords} /></FormDialog>`,
      `import { FormDialog } from "@/components/candidate/form-dialog";
const Field = (p: { words: string; set: (s: string) => void }) => (
  <Input value={p.words} onChange={(e) => p.set(e.target.value)} />
);`,
    );
    expect(typedAfter({ [NEW]: () => text })).toEqual([]);
    expect(
      typedAfter({
        [NEW]: () => `${text}export const Loose = () => <Field words="" set={() => 0} />;\n`,
      }),
    ).toEqual([`typed place without a leave question: ${NEW} p.words`]);
  });

  it("a new field in a file that already asks is red", () => {
    const edit = (text: string) =>
      swap(
        "function MessageLeave(",
        `function Extra() {
  const [extra, setExtra] = useState("");
  return <Textarea value={extra} onChange={(e) => setExtra(e.target.value)} />;
}

function MessageLeave(`,
      )(text);
    expect(typedAfter({ [MESSAGE]: edit })).toEqual([
      `typed place without a leave question: ${MESSAGE} extra`,
    ]);
  });

  it("a dialog that turned its question off is red for every field inside", () => {
    const file = "src/app/(app)/settings/members/member-dialogs.tsx";
    expect(
      typedAfter({
        [file]: (t) => t.replaceAll("<FormDialog", "<FormDialog askBeforeDiscard={false}"),
      }),
    ).toEqual([
      `typed place without a leave question: ${file} email`,
      `typed place without a leave question: ${file} name`,
    ]);
  });

  it("a dialog's shell is followed too, in its own file and in others", () => {
    const file = "src/modules/company-config/ui/layer-dialogs.tsx";
    const red = typedAfter({
      [file]: (t) => t.replaceAll("<FormDialog", "<FormDialog askBeforeDiscard={false}"),
    });
    const at = "src/modules/company-config/ui";
    expect(red.map((p) => p.split(`${at}/`)[1]!.split(".tsx ")[0]).sort()).toEqual([
      "assign-project",
      ...Array<string>(5).fill("layer-dialogs"),
      "link-project",
    ]);
  });

  const holder = (at: number, to: Partial<TypedNames["holders"][number]>): TypedNames => ({
    ...TYPED,
    holders: TYPED.holders.map((h, i) => (i === at ? { ...h, ...to } : h)),
  });
  const FLOOR = TYPED.holders.findIndex((h) => h.text === "draft.floor");
  const BODY = TYPED.holders.findIndex((h) => h.text === "body");
  const floorFile = TYPED.holders[FLOOR]!.file;

  it("a holder that does not draw the field is red", () => {
    const red = checkTyped(tree, holder(FLOOR, { holder: OWNER })).problems;
    expect(red).toContain(`holder does not render it: ${OWNER} ${floorFile}`);
    const body = checkTyped(tree, holder(BODY, { holder: MESSAGE })).problems;
    expect(body).toContain(`holder does not render it: ${MESSAGE} ${TYPED.holders[BODY]!.file}`);
  });

  it("a holder whose question forgot the text is red", () => {
    expect(typedAfter({ [CALL]: swap(`draft.floor.trim() !== "" ||`, "") })).toEqual([
      `holder forgot the value: ${CALL} draft.floor`,
    ]);
  });

  it("the unit draft that stops hearing its body is red", () => {
    const red = typedAfter({
      "src/modules/listings/ui/listing-record-draft.tsx": swap(
        "      onInput={() => setTyped(true)}\n",
        "",
      ),
    });
    expect(new Set(red)).toEqual(
      new Set(["holder forgot the value: src/modules/listings/ui/listing-record-draft.tsx body"]),
    );
  });

  it("a wrapper drawn in a new place is red there", () => {
    const text = `import { FloorField } from "@/modules/listings/ui/record-parts/floor-field";
export const Other = (p: Parameters<typeof FloorField>[0]) => <FloorField {...p} />;
`;
    const file = "src/modules/listings/ui/other-floor.tsx";
    expect(typedAfter({ [file]: () => text })).toEqual([
      `typed place without a leave question: ${file} FloorField`,
    ]);
  });

  it("a reason that points at no field is red", () => {
    const stale = {
      check: "typed" as const,
      file: "src/app/(app)/account-menu.tsx",
      what: "text",
      why: "nothing is typed there",
    };
    expect(checkTyped(tree, { ...TYPED, reasons: [...TYPED.reasons, stale] }).problems).toContain(
      `stale exemption: ${stale.file} text`,
    );
  });
});

/** The places that go round the question today: each is repaid by Task 1, or by the second half of Task 4. */
const OPENERS_WAIT = [
  ["src/modules/sharing/ui/inventory-send.tsx", "closePickAddress"],
  ["src/modules/sharing/ui/inventory-send.tsx", "closePickAddress"],
];

const openersNow = checkOpeners(tree, OPENERS);
const openersAfter = (edits: Parameters<typeof brokenCopy>[0]) =>
  added(checkOpeners(readTree(brokenCopy(edits), SKIP), OPENERS), openersNow);

describe("what opens over a record", () => {
  it("every place is known, and those that go round the question are written down", () => {
    say(openersNow);
    expect(openersNow.problems.map((p) => p.replace(/:\d+ /, " ")).sort()).toEqual(
      OPENERS_WAIT.map(
        ([file, name]) => `record replaced without the leave question: ${file} (${name})`,
      ),
    );
    for (const n of Object.values(openersNow.counts)) expect(n).toBeGreaterThan(0);
  });

  const file = "src/modules/listings/ui/new-opener.ts";
  it.each([
    [
      "called",
      `import { closeRecordAddress } from "@/components/candidate/data-region";
export const go = () => closeRecordAddress();
`,
      2,
      "closeRecordAddress",
    ],
    [
      "passed by name",
      `import { closeRecordAddress as done } from "@/components/candidate/data-region";
export const actions = [done];
`,
      2,
      "done",
    ],
    [
      "called through a renamed re-export",
      `import { closePickAddress } from "@/components/candidate/row-pick";
export const go = () => closePickAddress();
`,
      2,
      "closePickAddress",
    ],
    [
      "read off a whole module",
      `import * as panel from "@/components/candidate/record-panel";
export const go = () => panel.openSavedRecordAddress("1");
`,
      2,
      "openSavedRecordAddress",
    ],
    [
      "written into the address",
      `export const go = (id: string) =>
  window.history.pushState(null, "", \`?record=\${id}\`);
`,
      2,
      'window.history.pushState(null, "", `?record=${id}`)',
    ],
    [
      "sent through the router",
      `export const go = (router: { push(to: string): void }) => {
  router.push("/inventory?them=1");
};
`,
      2,
      'router.push("/inventory?them=1")',
    ],
    [
      "set as a parameter",
      `import { RECORD_PARAM } from "@/components/candidate/record-panel";
export const go = (next: URLSearchParams) => next.set(RECORD_PARAM, "1");
`,
      2,
      'next.set(RECORD_PARAM, "1")',
    ],
    [
      "into the call mode",
      `import { enterCallMode as call } from "./record-parts/call-mode-store";
export const go = () => call("1");
`,
      2,
      "call",
    ],
  ])("%s without the question is red", (_how, text, line, name) => {
    expect(openersAfter({ [file]: () => text })).toEqual([
      `record replaced without the leave question: ${file}:${line} (${name})`,
    ]);
  });

  it("control: the call mode entered from inside the question is green", () => {
    const text = `import { useRecordAsk } from "@/components/candidate/data-region";
import { enterCallMode } from "./record-parts/call-mode-store";
export function useGo() {
  const { ask } = useRecordAsk();
  return () => ask(() => enterCallMode("1"));
}
`;
    expect(openersAfter({ [file]: () => text })).toEqual([]);
  });

  it("control: a way out handed to the panel's own question is green; a function of the same name is not", () => {
    const text = (
      from: string,
    ) => `import { closeRecordAddress } from "@/components/candidate/data-region";
${from}
export const go = () => leaveOpenRecord(() => closeRecordAddress());
`;
    const theirs = 'import { leaveOpenRecord } from "@/components/candidate/data-region";';
    const another = "const leaveOpenRecord = (go: () => void) => go();";
    expect(openersAfter({ [file]: () => text(theirs) })).toEqual([]);
    expect(openersAfter({ [file]: () => text(another) })).toEqual([
      `record replaced without the leave question: ${file}:3 (closeRecordAddress)`,
    ]);
  });

  it("one reason excuses one place, not a second one in the same file", () => {
    const red = openersAfter({
      [`${PARTS}/more.tsx`]: (t) => `${t}\nexport const again = () => closeRecordAddress();\n`,
    });
    expect(red).toHaveLength(1);
    expect(red[0]).toContain(`${PARTS}/more.tsx`);
  });

  it("a name that is no longer there, and a reason that points nowhere, are red", () => {
    const d: OpenerNames = {
      ...OPENERS,
      straight: [...OPENERS.straight, "openNothing"],
      reasons: [...OPENERS.reasons, { file: "src/a.ts", what: "x", why: "y" }],
    };
    const red = checkOpeners(tree, d).problems;
    expect(red).toContain(`declared name is not there: openNothing`);
    expect(red).toContain("stale exemption: src/a.ts x");
  });
});
