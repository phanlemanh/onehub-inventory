// What a column may be sent to, as every door of the import reads it. The column guess (suggest.ts) reads its own
// suggestions with the same schema, so a press of «Đúng» never makes a choice the door refuses.
import { z } from "zod";

import { STANDARD_TARGETS } from "./targets";

export const TargetSchema = z.union([
  z.object({ standard: z.enum(STANDARD_TARGETS) }).strict(),
  z.object({ custom: z.string().max(40) }).strict(),
  z
    .object({
      newField: z
        .object({
          name: z.string().max(40),
          kind: z.enum(["text", "number", "date", "single_select", "boolean"]),
          options: z.array(z.string().max(40)).max(30),
        })
        .strict(),
    })
    .strict(),
  z.object({ skip: z.literal(true) }).strict(),
]);
