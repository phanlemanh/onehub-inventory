// Row ZL-7 (E9): the states the browser goes through (tests/e2e/the-can-anh-trang-thai.ts) are the rows of the table the owner
// approved, one for one, so a state nobody looks at is not counted as passed.
import { readFileSync } from "node:fs";

import { expect, it } from "vitest";

import { ERASE_STATES, STATES } from "./e2e/the-can-anh-trang-thai";

const DESIGN = "_acceptance/the-can-va-anh-chu-gui/design.md";

// Each has to stand in the model by itself: a check that everything named is known says nothing of what nobody named.
it("the model names the photo from a message, the two things a person may do, and who asks whom", () => {
  const model = (path: string) => readFileSync(path, "utf8");
  expect(model("ontology/entities/ConversationPhoto.yaml")).toMatch(/^name: ConversationPhoto$/m);
  const actions = model("ontology/actions.yaml").split(/^ {2}- name: /m);
  for (const [name, entity] of [
    ["attachUnitCard", "ConversationCard"],
    ["addPhotoFromConversation", "ConversationPhoto"],
  ])
    expect(
      actions.find((text) => text.startsWith(`${name}\n`)),
      `no action ${name}`,
    ).toContain(`entity: ${entity}`);
  const messaging = model("architecture/modules.yaml")
    .split(/^ {2}- name: /m)
    .find((text) => text.startsWith("messaging\n"))!;
  expect(messaging, "nobody owns the photo").toMatch(/owns:[^]*?\bConversationPhoto\b[^]*?\]/);
  expect(messaging, "the card is not built by sharing").toMatch(/depends_on: \[.*\bsharing\b.*\]/);
});

it("the states are the rows of the table the owner approved", () => {
  const [, table] = /<<<UX-STATE-TABLE([\s\S]*)UX-STATE-TABLE>>>/.exec(
    readFileSync(DESIGN, "utf8"),
  )!;
  const rows = [...table!.matchAll(/^\| ST-(\S+) \|/gm)].map(([, name]) => name!);
  expect(rows).toHaveLength(29);
  const here = [
    ...Object.entries(STATES).map(([name, { row }]) => `inbox-${row ?? name}`),
    ...Object.keys(ERASE_STATES),
  ];
  expect([...new Set(here)].sort()).toEqual([...rows].sort());
});
