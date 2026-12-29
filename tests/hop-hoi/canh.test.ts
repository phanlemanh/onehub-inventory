// Row hop-hoi-mot-cach-tra-loi, AC-9 (E10): a new box that forgets to say how it keeps words, or how it takes an answer,
// is red and named. Each way to forget is seen red on a broken copy of the source.
import { describe, expect, it } from "vitest";

import { brokenCopy, ROOT, swap } from "../mot-khoi-mot-kieu/copy-of-src";
import { readTree } from "../mot-khoi-mot-kieu/reader";
import { checkBoxes } from "./box-rule";
import { BY_HAND, WAITING } from "./declared";

/** The library's own parts; the examples of /proto are read too. */
const SKIP = [/^src\/components\/(ui|reui)\//];
const now = checkBoxes(readTree(ROOT, SKIP), BY_HAND, WAITING);
const after = (edits: Parameters<typeof brokenCopy>[0]) =>
  checkBoxes(readTree(brokenCopy(edits), SKIP), BY_HAND, WAITING).problems.filter(
    (p) => !now.problems.includes(p),
  );

const NEW = "src/modules/contacts/ui/new-box.tsx";
const box = (attrs: string) => () => `"use client";
import { FormDialog as Box } from "@/components/candidate/form-dialog";
export function NewBox(props: never) {
  return <Box slot="new-box" ${attrs} {...(props as object)} />;
}
`;
const BY_LIBRARY = () => `"use client";
import { Dialog, DialogContent } from "@/components/ui/dialog";
export const NewBox = () => <Dialog open><DialogContent>Chắc chưa?</DialogContent></Dialog>;
`;

describe("canh: every box says how it keeps words and takes an answer", () => {
  it("the product as it is", () => {
    const { shared, typed, answer, exempt, waiting, byHand } = now.counts;
    console.info(
      [`shared boxes read: ${shared}`, JSON.stringify(now.counts), ...now.listed].join("\n"),
    );
    expect(now.problems).toEqual([]);
    for (const n of [typed, answer, exempt, byHand]) expect(n).toBeGreaterThan(0);
    expect(typed + answer + exempt + waiting).toBe(shared);
  });
  it.each([
    ["a new box that says nothing", { [NEW]: box("") }, NEW, "does not say"],
    ["typed, and its words go to nobody", { [NEW]: box('box="typed"') }, NEW, "hands it to nobody"],
    ["an answer that does not wait", { [NEW]: box('box="answer"') }, NEW, "does not wait"],
    ["exempt for no reason", { [NEW]: box('box={{ exempt: "" }}') }, NEW, "without a reason"],
    ["said by a word of its own", { [NEW]: box("box={props}") }, NEW, "cannot be read"],
    ["built straight from the library", { [NEW]: BY_LIBRARY }, NEW, "straight from the library"],
    [
      "one more built by hand in a file that has some",
      {
        "src/components/candidate/code-dialog.tsx": swap(
          'data-slot="code-dialog">',
          'data-slot="code-dialog"><DialogContent />',
        ),
      },
      "src/components/candidate/code-dialog.tsx",
      "straight from the library",
    ],
    [
      "a box of the record that lets go of its words",
      {
        "src/modules/listings/ui/record-parts/draft-move.tsx": (text: string) =>
          text.replaceAll("useInventoryWaysBack", "useNothing"),
      },
      "src/modules/listings/ui/record-parts/draft-move.tsx",
      "hands it to nobody",
    ],
    [
      "a box of today that lets go of its words",
      {
        "src/modules/listings/ui/view-name-dialog.tsx": (text: string) =>
          text.replaceAll("onLeft", "left").replaceAll("WayBackProps", "Props"),
      },
      "src/modules/listings/ui/view-name-dialog.tsx",
      "hands it to nobody",
    ],
  ])("%s: red, by its file", (_, edits, file, why) => {
    const red = after(edits as Parameters<typeof brokenCopy>[0]);
    expect(red, "a box that forgot is not seen").toHaveLength(1);
    expect(red[0]).toContain(file);
    expect(red[0]).toContain(why);
  });
});
