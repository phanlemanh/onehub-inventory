// What a column may be sent to, as every door of the import reads it. The column guess (suggest.ts) reads its own
// suggestions with the same shape and a shorter option, so a press of «Đúng» never makes a choice the door refuses.
import { z } from "zod";

import { OPTION_LIMIT } from "@/modules/company-config";
import { STANDARD_TARGETS } from "./targets";

/** The longest text of one cell the import reads. */
export const CELL_LIMIT = 2000;
/** The longest option Claude's suggestion may bring: a list of longer texts is prose, not a choice. */
const SUGGESTED_OPTION_LIMIT = 40;

/** What the database holds in no text: a zero byte and half a character. A file may carry both, and nobody sees either. */
const UNHELD = /[\0\p{Cs}]/gu;
/** A text a door reads: no longer than this, and without what no table can hold. */
export const written = (limit: number) =>
  z
    .string()
    .max(limit)
    .transform((s) => s.replace(UNHELD, ""));

const targetWith = (optionLimit: number) =>
  z.union([
    z.object({ standard: z.enum(STANDARD_TARGETS) }).strict(),
    z.object({ custom: z.string().max(40) }).strict(),
    z
      .object({
        newField: z
          .object({
            name: written(40),
            kind: z.enum(["text", "number", "date", "single_select", "boolean"]),
            options: z.array(written(optionLimit)).max(OPTION_LIMIT),
          })
          .strict(),
      })
      .strict(),
    z.object({ skip: z.literal(true) }).strict(),
  ]);

export const TargetSchema = targetWith(SUGGESTED_OPTION_LIMIT);
/**
 * A person's answer: the options of a kept column are cells of the file, as long as a cell may be. Before the row the
 * server made that field by itself, and no length was asked of them.
 */
export const AnswerSchema = targetWith(CELL_LIMIT);
