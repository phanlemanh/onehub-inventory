// Row NQ-B, AC-5: every field that takes text reaches the question asked before typed words are lost, and nothing opens
// over a record without that question. Each check is seen going red on a broken copy of the source.
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "./copy-of-src";
import { OPENERS, REASONS, SKIP, TYPED } from "./declared";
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

/** What was read and every line that excuses a place, printed for the evidence page. */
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

  it("a reason that says the words are kept names tests that are there", () => {
    const proofs = REASONS.flatMap((r) => r.proof ?? []);
    expect(proofs.length).toBeGreaterThan(0);
    for (const [file, name] of proofs)
      expect(readFileSync(join(ROOT, file), "utf8"), `${file} no longer has «${name}»`).toContain(
        name,
      );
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
    ["the price sheet", PRICE, swap("text.trim() !== stored && ", ""), ["text"]],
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

  const DIALOG = `import { FormDialog } from "@/components/candidate/form-dialog";`;
  const RED = [`typed place without a leave question: ${NEW} words`];
  it.each([
    ["by a constant", "askBeforeDiscard={ask}", "const ask = false;"],
    ["by an object spread onto it", "{...p}", "const p = { askBeforeDiscard: false };"],
    [
      "by an object spread onto it, through a name",
      "{...p}",
      "const ask = false;\nconst p = { askBeforeDiscard: ask };",
    ],
    ["by something spread that nobody can read", "{...p}", "declare const p: object;"],
  ])("a dialog whose question is turned off %s is red", (_how, given, before) => {
    const text = sheet(
      `<FormDialog title="x" open ${given}>${FIELD}</FormDialog>`,
      `${DIALOG}\n${before}`,
    );
    expect(typedAfter({ [NEW]: () => text })).toEqual(RED);
  });

  it("a dialog whose question is off unless the caller turns it on is red", () => {
    const text = sheet("<Box ask={false}>x</Box>", DIALOG)
      .replace(
        "export function NewSheet() {",
        "export function NewSheet({ ask = false }: { ask?: boolean }) {",
      )
      .replace(
        "<Box ask={false}>x</Box>",
        `<FormDialog title="x" open askBeforeDiscard={ask}>${FIELD}</FormDialog>`,
      );
    expect(typedAfter({ [NEW]: () => text })).toEqual(RED);
  });

  it("control: a dialog with its other properties spread, or its question left on, stays green", () => {
    for (const [given, before] of [
      ["{...p}", 'const p = { description: "x" };'],
      ["askBeforeDiscard={ask}", "const ask = true;"],
    ])
      expect(
        typedAfter({
          [NEW]: () =>
            sheet(
              `<FormDialog title="x" open ${given}>${FIELD}</FormDialog>`,
              `${DIALOG}\n${before}`,
            ),
        }),
      ).toEqual([]);
  });

  it.each([
    [
      "a field held by a constant",
      `<Field value={words} onChange={() => setWords("")} />`,
      "const Field = Input;",
    ],
    [
      "a box edited in place",
      `<div contentEditable onInput={() => setWords("")}>{words}</div>`,
      "",
    ],
    [
      "the field of the side bar",
      `<SidebarInput value={words} onChange={() => setWords("")} />`,
      `import { SidebarInput } from "@/components/ui/sidebar";`,
    ],
  ])("%s is still a field", (_how, body, before) => {
    const red = typedAfter({ [NEW]: () => sheet(body, before) });
    expect(red).toHaveLength(1);
    expect(red[0]).toContain(`typed place without a leave question: ${NEW} `);
  });

  it("a question told to the record, in a sheet that is no record, is red", () => {
    const text = (body: string) =>
      sheet(
        body,
        `import { DataRegion, useRecordLeave } from "@/components/candidate/data-region";
function Words() {
  const [words, setWords] = useState("");
  useRecordLeave(words ? { dirty: words !== "", title: "x" } : null);
  return ${FIELD};
}`,
      ).replace('  const [words, setWords] = useState("");\n  return', "  return");
    expect(
      typedAfter({
        [NEW]: () => text("<Sheet open><SheetContent><Words /></SheetContent></Sheet>"),
      }),
    ).toEqual([`question asked outside the record: ${NEW} Words`]);
    expect(typedAfter({ [NEW]: () => text("<DataRegion record={() => <Words />} />") })).toEqual(
      [],
    );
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
  const BODY = TYPED.holders.findIndex((h) => h.text === "store");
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

  it("the unit draft whose question stops looking at its store is red", () => {
    const red = typedAfter({
      "src/modules/listings/ui/listing-record-draft.tsx": swap(
        "dirty: draftTyped(draft, start),",
        "dirty: false,",
      ),
    });
    expect(new Set(red)).toEqual(
      new Set(["holder forgot the value: src/modules/listings/ui/listing-record-draft.tsx store"]),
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

const openersNow = checkOpeners(tree, OPENERS);
const openersAfter = (edits: Parameters<typeof brokenCopy>[0]) =>
  added(checkOpeners(readTree(brokenCopy(edits), SKIP), OPENERS), openersNow);

describe("what opens over a record", () => {
  it("every place asks, or has a reason that is written down", () => {
    say(openersNow);
    expect(openersNow.problems).toEqual([]);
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
      "sent through the router by a variable",
      `const to = "/inventory?them=1";
export const go = (router: { push(to: string): void }) => {
  router.push(to);
};
`,
      3,
      "router.push(to)",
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
    [
      "back in the browser's history",
      "export const go = () =>\n  window.history.back();\n",
      2,
      "window.history.back()",
    ],
    ["back, further", "export const go = () =>\n  history.go(-1);\n", 2, "history.go(-1)"],
    [
      "back through the router",
      `export const go = (router: { back(): void }) => {
  router.back();
};
`,
      2,
      "router.back()",
    ],
    [
      "back through a router of another name",
      `import { useRouter } from "next/navigation";
export function useGo() { const nav = useRouter();
  return () => nav.back(); }
`,
      3,
      "nav.back()",
    ],
    [
      "sent through a function taken off the router",
      `import { useRouter } from "next/navigation";
export function useGo() { const { push } = useRouter();
  return () => push("/inventory?them=1"); }
`,
      3,
      'push("/inventory?them=1")',
    ],
    [
      "written through the history under another name",
      `const h = window.history;
export const go = () => h.pushState(null, "", "?record=1");
`,
      2,
      'h.pushState(null, "", "?record=1")',
    ],
  ])("%s without the question is red", (_how, text, line, name) => {
    expect(openersAfter({ [file]: () => text })).toEqual([
      `record replaced without the leave question: ${file}:${line} (${name})`,
    ]);
  });

  const screen = "src/modules/listings/ui/new-link.tsx";
  const link = (href: string, onClick = "", before = "") => `import Link from "next/link";
import { openRecordAddress, RECORD_PARAM, recordHref, useRecordHref } from "@/components/candidate/record-panel";
export function Go({ id }: { id: string }) {
  ${before}
  return <Link href={${href}}${onClick}>x</Link>;
}
`;
  it.each([
    ["written in the link", "`?record=${id}`", ""],
    ["written with the name of the parameter", "`?${RECORD_PARAM}=${id}`", ""],
    ["held by a variable", "to", "const to = `/inventory?record=${id}`;"],
    ["made by the panel's own function", 'recordHref("/inventory", "", id)', ""],
    ["made by the panel's own hook", "href(id)", "const href = useRecordHref();"],
  ])("a link to a record, its address %s, is red", (_how, href, before) => {
    expect(openersAfter({ [screen]: () => link(href, "", before) })).toEqual([
      `record replaced without the leave question: ${screen}:5 (href={${href}})`,
    ]);
  });

  it("a link to a record whose handler leaves the browser to follow it is red", () => {
    const text = link("`?record=${id}`", " onClick={() => openRecordAddress(id)}");
    expect(openersAfter({ [screen]: () => text })).toHaveLength(1);
  });

  it("control: a link that opens in place through the panel is green; so is one to another screen", () => {
    const inPlace = " onClick={(e) => { e.preventDefault(); openRecordAddress(id); }}";
    const byName = "const go = (e: Event) => { e.preventDefault(); openRecordAddress(id); };";
    expect(openersAfter({ [screen]: () => link("`?record=${id}`", inPlace) })).toEqual([]);
    expect(
      openersAfter({ [screen]: () => link("`?record=${id}`", " onClick={go}", byName) }),
    ).toEqual([]);
    const made = byName.replace("(e: Event) =>", "(id: string) => (e: Event) =>");
    expect(
      openersAfter({ [screen]: () => link("`?record=${id}`", " onClick={go(id)}", made) }),
    ).toEqual([]);
    expect(openersAfter({ [screen]: () => link('"/inventory?view=1"') })).toEqual([]);
  });

  it("the link to the contact who has the number, back as it was, is red", () => {
    const red = openersAfter({
      "src/modules/contacts/ui/contacts-grid.tsx": (t) =>
        swap(
          "event.preventDefault();\n                      openRecordAddress(takenHere.id);",
          "",
        )(t),
    });
    expect(red).toHaveLength(1);
    expect(red[0]).toContain("(href={`?record=${takenHere.id}`})");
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

  describe("inside the panel's own file", () => {
    const home = OPENERS.home;
    const added = (words: string) => (text: string) => `${text}\n${words}\n`;
    const calls = `import { openAnother } from "@/components/candidate/record-panel";
export const go = () => openAnother("1");
`;
    const pushes = 'window.history.pushState(null, "", "?record=" + id)';
    it.each([
      ["a new function", `export function openAnother(id: string) { ${pushes}; }`, pushes],
      ["one held by a constant", `export const openAnother = (id: string) => ${pushes};`, pushes],
      [
        "one that goes through a function of the file",
        "export function openAnother(id: string) { replaceWithRecord(id); }",
        "replaceWithRecord",
      ],
      [
        "one that goes through a function of its own",
        `function quietly(id: string) { ${pushes}; }
export function openAnother(id: string) { const go = () => quietly(id); go(); }`,
        "go",
      ],
      [
        "one given away under another name",
        `function quietly(id: string) { ${pushes}; }
export { quietly as openAnother };`,
        pushes,
      ],
      [
        "one that goes through a function that goes straight",
        "export function openAnother(id: string) { openSavedRecordAddress(id); }",
        "openSavedRecordAddress",
      ],
      [
        "a hook that hands the way out",
        "export function openAnother(id: string) { return useRecordAddress().navigate(id); }",
        "useRecordAddress",
      ],
    ])("%s that opens a record without the question is red, called or not", (_how, words, what) => {
      for (const more of [{}, { [file]: () => calls }] as Record<string, () => string>[]) {
        const red = openersAfter({ [home]: added(words), ...more });
        expect(red).toHaveLength(1);
        expect(red[0]).toContain(`record replaced without the leave question: ${home}:`);
        expect(red[0]).toMatch(/\((openAnother|quietly): /);
        expect(red[0]).toContain(what);
      }
    });

    it("control: a new function there that asks first is green", () => {
      for (const words of [
        "export function openAnother(id: string) { leaveOpenRecord(() => replaceWithRecord(id)); }",
        `export function openAnother(id: string) {
  const go = () => replaceWithRecord(id);
  leaveOpenRecord(go);
}`,
        "export function openAnother(id: string) { openRecordAddress(id); }",
      ])
        expect(openersAfter({ [home]: added(words), [file]: () => calls }), words).toEqual([]);
    });

    it.each([
      [
        "openRecordAddress",
        "leaveOpenRecord(() => replaceWithRecord(id));",
        "replaceWithRecord(id);",
      ],
      [
        "openDraftAddress",
        "if (draftOpenNow()) go();\n  else leaveOpenRecord(go);",
        "go();\n  go();",
      ],
      [
        "openSendAddress",
        "leaveOpenRecord(() => pushAddress(sendHref(window.location.pathname, window.location.search)));",
        "pushAddress(sendHref(window.location.pathname, window.location.search));",
      ],
    ])("%s that no longer asks is red", (name, was, now) => {
      const red = openersAfter({
        [home]: (text) => {
          const at = text.indexOf(`export function ${name}(`);
          expect(text.indexOf(was, at)).toBeGreaterThan(at);
          return text.slice(0, at) + text.slice(at).replace(was, () => now);
        },
      });
      expect(red).toHaveLength(1);
      expect(red[0]).toContain(`(${name}: `);
    });
  });

  it.each([
    [
      "called where it is used",
      `import { useRecordAddress } from "@/components/candidate/record-panel";
export function useGo(id: string) {
  return () => useRecordAddress().navigate(id);
}
`,
      ["3 (useRecordAddress().navigate)", "3 (useRecordAddress)"],
    ],
    [
      "kept, then called",
      `import { useRecordAddress as useIt } from "@/components/candidate/record-panel";
export function useGo(id: string) {
  const address = useIt();
  return () => address.navigate(id);
}
`,
      ["3 (useIt)", "4 (address.navigate)"],
    ],
    [
      "taken apart",
      `import { useRecordAddress } from "@/components/candidate/record-panel";
export function useGo() {
  const { closeDraft } = useRecordAddress();
  return closeDraft;
}
`,
      ["3 (useRecordAddress)"],
    ],
  ])("the panel's own hook on another screen, %s, is red", (_how, text, at) => {
    const red = openersAfter({ [file]: () => text });
    expect(red.sort()).toEqual(
      at.map((w) => `record replaced without the leave question: ${file}:${w}`).sort(),
    );
  });

  it("the grid that moves the address past the panel's question is red", () => {
    const red = openersAfter({
      "src/components/candidate/data-region.tsx": swap(
        "else addressNavigate.current?.(id);",
        "else pageAddress.navigate(id);",
      ),
    });
    expect(red).toHaveLength(1);
    expect(red[0]).toContain("(pageAddress.navigate)");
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
