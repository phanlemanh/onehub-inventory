// The body of POST /api/v1/listings when one listing is added by hand (roadmap row 12): its schema, its type and the
// longest text a person may type. A file of its own with no server import, so the draft in the browser can name the
// body's type without reaching the server door (add-listing.ts).
import { z } from "zod";

import { isProjectChoice, type ProjectChoice } from "@/modules/company-config";

/** The longest code, tower or unit a person may type: the limits of a pending unit (migration 010). */
export const TYPED_LIMIT = 80;
/** The longest price a person may type («4,65 tỷ»): the add door refuses a longer one, and so does the draft. */
export const PRICE_TYPED_LIMIT = 40;

/** The project of a pending unit (row DT-5); a catalog unit has its own and takes none. */
const project = z.custom<ProjectChoice>(isProjectChoice).optional();
const typed = z.string().trim().min(1).max(TYPED_LIMIT);
export const AddListingBodySchema = z
  .object({
    unit: z.union([
      z.object({ upi: z.string().min(1).max(64), code: typed.optional() }).strict(),
      z.object({ pendingUnitId: z.uuid(), project }).strict(),
      z
        .object({
          code: typed,
          buildingText: typed.optional(),
          unitText: typed.optional(),
          project,
        })
        .strict(),
    ]),
    /** The person who keeps the unit; absent, the person adding it. */
    listAgentUserId: z.uuid().optional(),
    /** The list price as typed («4,65 tỷ»), read by the price rule of row 4; absent or empty, no price. */
    listPrice: z.string().max(PRICE_TYPED_LIMIT).optional(),
    /**
     * Take back the latest closed listing's details of this unit in the company (AC-12): its price unless one is
     * typed, the four details, custom values and own unit values. Absent or false, nothing of it comes along.
     */
    reuse: z.boolean().optional(),
  })
  .strict();
export type AddListingBody = z.infer<typeof AddListingBodySchema>;
