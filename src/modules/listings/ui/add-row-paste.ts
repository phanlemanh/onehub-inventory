"use client";

// Row 12b (them-can-tren-luoi, AC-5, Hỏi-5): what the add row hands the paste preview. The preview belongs to the imports
// module, which may use listings but not the other way round, so the inventory grid reaches it through this context: the
// screen puts the imports module's provider around the grid, and the add row calls what the provider gives.
import { createContext, useContext } from "react";

import type { FieldKey } from "@/components/candidate/column-kind";

/** A grid column as it shows, from the unit code column on; `custom` names the company's own field it shows. */
export interface AddRowPasteColumn {
  field: string;
  header: string;
  custom?: string;
}

/** Opens the paste preview on a block pasted into the add row, with the columns the grid shows. */
export type OpenPasteAdd = (
  block: readonly (readonly string[])[],
  columns: readonly AddRowPasteColumn[],
) => void;

/** The column a pasted block's first cell is read in: the unit code. */
const CODE_FIELD = "Listing.unitNumber";
const CUSTOM_PREFIX = "custom.";

/**
 * The columns a pasted block is read against, in the order the grid shows them, from the unit code column on (Hỏi-5).
 * A `custom.<code>` column is named by its code only when `customCodes` holds it: the company's own fields; any other
 * column keeps its field, and the preview drops it by name. Without the unit code column there is nothing to read.
 */
export function pasteColumnsOf(
  visibleFields: readonly FieldKey[],
  headerOf: (field: FieldKey) => string,
  customCodes: ReadonlySet<string>,
): AddRowPasteColumn[] {
  const from = visibleFields.indexOf(CODE_FIELD as FieldKey);
  if (from < 0) return [];
  return visibleFields.slice(from).map((field) => {
    const code = field.startsWith(CUSTOM_PREFIX) ? field.slice(CUSTOM_PREFIX.length) : null;
    return {
      field,
      header: headerOf(field),
      ...(code !== null && customCodes.has(code) ? { custom: code } : {}),
    };
  });
}

const PasteAddContext = createContext<OpenPasteAdd | null>(null);

/** Given by the imports module's provider around the grid; absent, a pasted block opens nothing. */
export const PasteAddOpener = PasteAddContext.Provider;

/** The opener of the paste preview, or null when the screen offers none. */
export function usePasteAdd(): OpenPasteAdd | null {
  return useContext(PasteAddContext);
}
