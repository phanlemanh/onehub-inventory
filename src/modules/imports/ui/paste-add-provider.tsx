"use client";

// Row 12b (them-can-tren-luoi, AC-5, AC-8): the paste preview the inventory grid's add row opens. The grid lives in the
// listings module, which may not reach the imports module; the screen puts this provider around the grid, and the add
// row calls the opener it gives (`PasteAddOpener` of listings) with the block and the columns the grid shows.
import { useRouter } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";

import { allowedScope } from "@/modules/identity";
import { useSessionRoles } from "@/modules/identity/ui";
import { PasteAddOpener, type AddRowPasteColumn, type OpenPasteAdd } from "@/modules/listings/ui";

import { PasteAddDialog } from "./paste-add-dialog";

type Pasted = {
  block: readonly (readonly string[])[];
  columns: readonly AddRowPasteColumn[];
  /** A new number for each paste: the preview starts afresh. */
  key: number;
};

export function PasteAddProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  // A session that imports for the whole company (a team lead) picks the list agent who keeps the units, as on the
  // import screen (AC-8).
  const pickAgent = allowedScope(useSessionRoles(), "importListings") === "company";
  const [pasted, setPasted] = useState<Pasted | null>(null);
  const open = useCallback<OpenPasteAdd>(
    (block, columns) => setPasted({ block, columns, key: Date.now() }),
    [],
  );
  return (
    <PasteAddOpener value={open}>
      {children}
      {pasted ? (
        <PasteAddDialog
          key={pasted.key}
          open
          columns={pasted.columns}
          block={pasted.block}
          pickAgent={pickAgent}
          onApplied={() => {
            setPasted(null);
            router.refresh();
          }}
          onClose={() => setPasted(null)}
        />
      ) : null}
    </PasteAddOpener>
  );
}
