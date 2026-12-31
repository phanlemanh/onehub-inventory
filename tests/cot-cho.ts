// Since row nap-tep-cot-la-cho-bam-giu a column no standard field takes waits for a person. The tests written before that
// row measure what such a column holds once it is in the company, so they press «Giữ» first, as the person does: every
// waiting column, each into the field its line names. What waits before the press is measured in nap-tep-cot-la.test.ts.
import {
  isHeld,
  markTable,
  matchColumns,
  NO_CHOICES,
  type Choices,
  type ColumnMatch,
  type MarkedTable,
} from "@/modules/imports";

/** The choices with «Giữ» pressed on every column that waits. */
export const keepHeld = (
  columns: readonly ColumnMatch[],
  choices: Choices = NO_CHOICES,
): Choices => ({
  ...choices,
  columns: {
    ...choices.columns,
    ...Object.fromEntries(columns.filter(isHeld).map((c) => [c.index, { target: c.proposed! }])),
  },
});

/** markTable after «Giữ» on every waiting column; a table where nothing waits is marked once, as it is. */
export const markKept: typeof markTable = (table, ctx, choices) => {
  const first = markTable(table, ctx, choices);
  return first.columns.some(isHeld)
    ? markTable(table, ctx, keepHeld(first.columns, choices))
    : first;
};

/** matchColumns after «Giữ» on every waiting column. */
export const matchKept: typeof matchColumns = (headers, layer, choices, ...rest) => {
  const first = matchColumns(headers, layer, choices, ...rest);
  return first.some(isHeld)
    ? matchColumns(headers, layer, keepHeld(first, choices), ...rest)
    : first;
};

/**
 * A table marked after the press, in the words of the code before that row: a kept column says why it became a field
 * and not that a person chose it, and the table has no list of the company's fields. For the snapshots of older code.
 */
export function asBeforeTheWait({ customFields: _, ...table }: MarkedTable): unknown {
  return {
    ...table,
    columns: table.columns.map(({ pressed, ...c }) =>
      pressed && c.why === "chosen" ? { ...c, why: "new-field" } : c,
    ),
  };
}
