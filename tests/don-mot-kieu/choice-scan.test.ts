// Record don-mot-khoi-mot-kieu (row NQ-C), E1: every button of the source that looks or reads as chosen is the shared
// answer button, or declared.ts says what else it is (decision:one-answer-one-look). Seen going red on a broken copy.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "../mot-khoi-mot-kieu/copy-of-src";
import { SKIP } from "../mot-khoi-mot-kieu/declared";
import { readTree } from "../mot-khoi-mot-kieu/reader";

import { checkChoices } from "./choice-rule";
import { CHOICES } from "./declared";

const now = checkChoices(readTree(ROOT, SKIP), CHOICES);
const after = (edits: Parameters<typeof brokenCopy>[0]) =>
  checkChoices(readTree(brokenCopy(edits), SKIP), CHOICES).problems;

const REASON = "src/modules/listings/ui/listing-cell-edit.tsx";
const NEW = "src/modules/contacts/ui/new-choice.tsx";
const group = (look: string, imports = `import { Button } from "@/components/ui/button";`) => `
"use client";
import { useState } from "react";
${imports}
export function NewChoice() {
  const [chosen, setChosen] = useState("a");
  return ["a", "b"].map((v) => (
    <Button key={v} ${look} onClick={() => setChosen(v)}>{v}</Button>
  ));
}
`;

describe("the shared answer button", () => {
  it("is every button that says it is chosen, or a line says what else it is", () => {
    console.info([JSON.stringify(now.counts), ...now.listed.map((l) => `  ${l}`)].join("\n"));
    expect(now.problems).toEqual([]);
    expect(now.counts["files"]).toBeGreaterThan(0);
    // The eight files' groups of AC-1; the import's four calls go through its one button. The tenth is row ZL-8's: the
    // buyer or tenant of a contact saved in place (src/modules/contacts/ui/save-buyer.tsx). The eleventh
    // is row ZL-8a's: which side a line of somebody who sells and buys is about (src/modules/messaging/ui/inbox/side-tag.tsx).
    expect(now.counts["shared"]).toBe(11);
    expect(now.counts["exempt"]).toBe(CHOICES.reasons.length);
  });

  it("a group put back to the dark fill is red", () => {
    const dark = (text: string) =>
      swap(
        "chosen={reason === r}",
        'variant={reason === r ? "default" : "outline"}',
      )(text)
        .replace(/<ChoiceButton/g, "<Button")
        .replace(/<\/ChoiceButton>/g, "</Button>")
        .concat('\nimport { Button } from "@/components/ui/button";\n');
    expect(after({ [REASON]: dark })).toEqual([
      `chosen answer dressed as the save button: ${REASON}`,
    ]);
  });

  it.each([
    ["its look", `variant={chosen === v ? "secondary" : "outline"}`],
    ["its look worked out elsewhere", "variant={lookOf(chosen === v)}"],
    ["its state alone", "aria-pressed={chosen === v}"],
    ["the state of a radio", `role="radio" aria-checked={chosen === v}`],
    ["the state of an option", `role="option" aria-selected={chosen === v}`],
    ["the one that is current", `aria-current={chosen === v ? "true" : undefined}`],
    ["its classes", `className={chosen === v ? "bg-primary" : "bg-muted"}`],
    ["its classes in cn", `className={cn("p-2", chosen === v && "bg-primary")}`],
    ["its classes in cn, by name", `className={cn("p-2", { "bg-primary": chosen === v })}`],
    ["its classes in a template", "className={`p-2 ${chosen === v ? 'bg-primary' : ''}`}"],
    ["its style", `style={{ opacity: chosen === v ? 1 : 0.5 }}`],
    ["a state for the stylesheet", `data-state={chosen === v ? "on" : "off"}`],
    ["a state under a name of its own", `data-mine={chosen === v}`],
    ["a state spread onto it", `{...{ "aria-pressed": chosen === v }}`],
    ["classes spread onto it", `{...{ className: chosen === v ? "bg-primary" : "" }}`],
    ["one of two things spread onto it", `{...(chosen === v ? { title: "a" } : {})}`],
  ])("a new group of its own, told by %s, is red", (_, look) => {
    expect(after({ [NEW]: () => group(look) })).toEqual([
      `choose-one group outside the shared block: ${NEW}`,
    ]);
  });

  it("a button under another name is still a button", () => {
    const text = group("aria-pressed={chosen === v}", "").replaceAll("Button", "Press");
    expect(
      after({
        [NEW]: () => `import { Button as Press } from "@/components/ui/button";${text}`,
      }),
    ).toEqual([`choose-one group outside the shared block: ${NEW}`]);
  });

  it("a ✓ drawn on a condition is red", () => {
    const text = group("").replace(
      "{v}</Button>",
      "{chosen === v ? <CheckIcon /> : null}{v}</Button>",
    );
    expect(text).toContain("CheckIcon");
    expect(after({ [NEW]: () => text })).toEqual([
      `choose-one group outside the shared block: ${NEW}`,
    ]);
  });

  it("a tag that is no button but has the role of one is red", () => {
    const text = group(`role="radio" aria-checked={chosen === v}`, "").replaceAll("Button", "div");
    expect(after({ [NEW]: () => text })).toEqual([
      `choose-one group outside the shared block: ${NEW}`,
    ]);
  });

  it.each([
    ["classes worked out elsewhere", "className={lookOf(chosen === v)}", "lookOf(chosen === v)"],
    ["a list of classes from outside", `className={cn("p-2", looks[v])}`, "looks[v]"],
    ["what is spread, worked out elsewhere", "{...propsOf(v)}", "...propsOf(v)"],
    ["what is spread, given to the component", "{...rest}", "...rest"],
  ])("%s cannot be read, and that is red", (_, look, what) => {
    expect(after({ [NEW]: () => group(look) })).toEqual([
      `cannot tell whether it is chosen: ${NEW} ${what}`,
    ]);
  });

  it("a second sign on a button that has a reason for another one is red", () => {
    const file = "src/modules/listings/ui/photos/photo-head.tsx";
    const more = swap(
      "data-photo-id={photo.id}",
      'data-state={shownId === photo.id ? "on" : "off"}',
    );
    expect(after({ [file]: more })).toEqual([`choose-one group outside the shared block: ${file}`]);
  });

  it.each([
    ["an ordinary button", `variant="outline"`],
    ["fixed classes", `className="p-2"`],
    ["fixed classes in cn", `className={cn("p-2", "bg-muted")}`],
    ["a fixed thing spread onto it", `{...{ title: "a" }}`],
    ["data that is no state", `data-value={v}`],
  ])("control: %s stays green", (_, look) => {
    expect(after({ [NEW]: () => group(look) })).toEqual([]);
  });

  it("a reason that points at nothing is red", () => {
    const file = "src/components/candidate/record-panel.tsx";
    const gone = [...CHOICES.reasons, { file, what: "gone", why: "nothing" }];
    expect(checkChoices(readTree(ROOT, SKIP), { ...CHOICES, reasons: gone }).problems).toEqual([
      `stale exemption: ${file} gone`,
    ]);
  });
});
