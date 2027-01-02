import "server-only";

// Server API of the imports module (row 11, nhap-excel): the handlers behind /api/v1/imports, through the identity
// module's shared action door and its query door, withCompany.
import { actionDoor, withCompany } from "@/modules/identity/server";

import { createImportsHandlers, type ImportsHandlers } from "./imports-http";
import { defaultAskDeps } from "./suggest";

export { createImportsHandlers, type ImportsDeps, type ImportsHandlers } from "./imports-http";
export { listingIdOf, BATCH_ROWS, stillToCome } from "./store";
// Row 3h: read the unit attributes older imports kept as written once more (make tin-rao-doc-lai).
export {
  KeptShapeUnread,
  asImporter,
  openLister,
  rereadImportValues,
  type RunAsImporter,
  type RereadSummary,
} from "./reread";

// Decision 0116: what is left of the original text past its days (make don-chu-goc).
export { dropOriginalText, originalTextDue, type OriginalTextDue } from "./original-text";

let handlers: ImportsHandlers | undefined;

/** The handlers behind /api/v1/imports. */
export function importsHandlers(): ImportsHandlers {
  handlers ??= createImportsHandlers({ door: actionDoor, withCompany, ask: defaultAskDeps() });
  return handlers;
}
