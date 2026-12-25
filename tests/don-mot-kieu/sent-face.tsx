// The record of a sent link as a person reads it: its lines, label then value, from the drawn page. The cases are fixed
// here so the lines before and after the change come from the same links (row NQ-C, AC-4).
import { render } from "@testing-library/react";

import type { GridRow } from "../../src/components/candidate/data-region";
import { label } from "../../src/modules/company-config";
import {
  SENT_FIELDS,
  SentRecordBody,
  sentRows,
  type SentField,
} from "../../src/modules/sharing/ui";

const LONG = `[Tên] ${"Khách ở xa có tên rất dài ".repeat(4)}`
  .slice(0, 80)
  .trimEnd()
  .padEnd(80, "n");

const link = (over: Record<string, unknown>) =>
  sentRows([
    {
      id: "4d415500-0010-4000-8000-0000000000aa",
      companyId: "c",
      senderId: "s",
      code: "x",
      recipientName: "[Tên] Khách A",
      listingCount: 3,
      sentAt: "2026-12-23T18:30:00.000Z",
      openCount: 12,
      interestCount: 2,
      lastOpenedAt: "2026-12-24T03:05:00.000Z",
      ...over,
    } as never,
  ])[0]!;

export const SENT_CASES: Readonly<Record<string, GridRow>> = {
  whole: link({}),
  "never opened, no name": link({
    recipientName: undefined,
    openCount: 0,
    interestCount: 0,
    lastOpenedAt: undefined,
  }),
  "name of 80 letters": link({ recipientName: LONG }),
};

export const SENT_HEADERS = Object.fromEntries(SENT_FIELDS.map((f) => [f, `[${f}]`])) as Record<
  SentField,
  string
>;

/** Draws one case; the caller cleans up. */
export const drawSent = (row: GridRow) =>
  render(
    <SentRecordBody
      row={row}
      headers={SENT_HEADERS}
      units={["Căn 0101 · S1.01"]}
      unitsHeading={label("Unit")}
    />,
  );

const words = (el: Element | null | undefined) => (el?.textContent ?? "").trim();

/** The lines of a sent link, as the record's shared line draws them, or as the list it drew before this row. */
export function sentLines(container: HTMLElement): [string, string][] {
  const shared = [...container.querySelectorAll('[data-slot="record-field"][data-mode="read"]')];
  const before = [...container.querySelectorAll("dl > [data-field]")];
  return (shared.length > 0 ? shared : before).map((line) => [
    words(line.querySelector('[data-slot="record-field-label"], dt')),
    words(line.querySelector('[data-slot="record-field-text"], dd')),
  ]);
}
