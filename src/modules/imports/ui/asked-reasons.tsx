"use client";
// Row NT-C: the cells the preview asks a person about, summed up by reason under the four counts. The list below shows
// the first fifty rows only, so a cell further down is named here.
import { askedReasonsOf, type MarkedTable } from "../table";
import { IMPORT_COPY as C, MARK_WORDS } from "./copy";

export function AskedReasons({ marked }: { marked: MarkedTable }) {
  const reasons = askedReasonsOf(marked);
  if (reasons.length === 0) return null;
  const rowsWith = (why: string) =>
    marked.cells.filter((row) => row.some((cell) => cell.why === why)).length;
  return (
    <div className="text-sm" data-slot="o-can-nguoi">
      <p>{`${MARK_WORDS.ask}:`}</p>
      <ul className="list-disc pl-5">
        {reasons.map(({ why, cells, rows }) => (
          <li key={why} data-why={why}>
            {C.askedCells(why, cells, rows, rowsWith(why) > rows.length)}
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground">{C.rowsCounted}</p>
    </div>
  );
}
