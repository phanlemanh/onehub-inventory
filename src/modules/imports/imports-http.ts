// The import over HTTP (row 11, nhap-excel): plain Request in, Response out, so route files stay one line and tests call
// these directly. Each handler names its action of the permission table and opens the identity module's shared door
// before touching data (decision 0026). Error bodies are fixed codes; nothing about the file is logged.
import { z } from "zod";
import { isProjectChoice, NAME_LIMIT, type ProjectChoice } from "@/modules/company-config";
import { MatchesBusyError } from "@/modules/company-config/server";

import type { ListingPropertySubType } from "@/generated/ontology";
import type { ActionName } from "@/modules/identity";
import type { DbClient, DbPool, DoorError, OpenedDoor } from "@/modules/identity/server";

import { CallsUsedUpError, takeCall } from "./call-days";
import type { FileAbout } from "./group-rows";
import { arePromisedOf, leftOutOf, type BatchAnswer } from "./left-out";
import { isOwnerHeader, type Choices, type WithdrawnReason } from "./mark";
import { REASON_OPTIONS } from "./status-questions";
import {
  BATCH_ROWS,
  openImport,
  previewImport,
  listAgents,
  recentImports,
  undoImport,
  writeBatch,
  columnsForSuggest,
} from "./store";
import { DEFAULT_CALLS_PER_DAY, suggestFrom, type AskDeps } from "./suggest";
import type { SuppliedField } from "./supplement";
import { AnswerSchema, CELL_LIMIT, written } from "./target-schema";
import { VALUE_CONCEPTS } from "./targets";

export interface ImportsDeps {
  door(req: Request, action: ActionName): Promise<OpenedDoor | DoorError>;
  withCompany<T>(
    pool: DbPool,
    ctx: { userId: string; companyId: string },
    fn: (c: DbClient) => Promise<T>,
  ): Promise<T>;
  /** Row NT-E: the column guess. Absent, the suggest door answers an empty list. */
  ask?: AskDeps;
}

export interface ImportsHandlers {
  preview(req: Request): Promise<Response>;
  /**
   * Row NT-E: the machine's guess for the columns the three tiers leave open; empty on any failure of the call. Row
   * NT-K: each call is counted for the company before it is sent, and a spent day answers «rate-limited».
   */
  suggest(req: Request): Promise<Response>;
  open(req: Request): Promise<Response>;
  batch(req: Request, id: string): Promise<Response>;
  undo(req: Request, id: string): Promise<Response>;
  recent(req: Request): Promise<Response>;
  /** The list agents a team lead imports for (Hỏi-7); empty for a role that imports only for itself. */
  agents(req: Request): Promise<Response>;
}

type Code =
  | DoorError
  | "bad-request"
  | "not-found"
  | "blocked-cells"
  | "counts-changed"
  | "table-changed"
  | "bad-agent"
  | "closed"
  | "batches-missing"
  | "project-refused"
  | "already-undone"
  | "owner-column"
  | "rate-limited"
  | "matches-busy";
const STATUS: Record<Code, number> = {
  unauthenticated: 401,
  forbidden: 403,
  "server-error": 500,
  "bad-request": 400,
  "not-found": 404,
  "blocked-cells": 400,
  "bad-agent": 400,
  "counts-changed": 409,
  "table-changed": 409,
  closed: 409,
  "batches-missing": 409,
  "project-refused": 409,
  "already-undone": 409,
  "owner-column": 422,
  "rate-limited": 429,
  "matches-busy": 503,
};
const error = (code: Code) => Response.json({ error: code }, { status: STATUS[code] });

const Cell = written(CELL_LIMIT);
const Table = {
  headers: z.array(written(200)).min(1).max(500),
  rows: z.array(z.array(Cell).max(500)).max(5000),
};
/** The reasons a person may give are the buttons of the screen: one list, from the ontology (status-questions.ts). */
const REASON_VALUES = REASON_OPTIONS.map((o) => o.value) as [WithdrawnReason, ...WithdrawnReason[]];
const ChoicesSchema = z
  .object({
    columns: z
      .record(
        z.string(),
        z.object({ target: AnswerSchema, learnLabel: z.boolean().optional() }).strict(),
      )
      .default({}),
    values: z
      .record(
        z.string(),
        z
          .object({
            // One of the choices of a field, and a choice is as long as the cell it was read from.
            value: z.string().max(CELL_LIMIT).nullable(),
            remember: z.boolean(),
            raw: z.string().max(NAME_LIMIT).optional(),
          })
          .strict(),
      )
      .default({}),
    units: z
      .record(
        z.string(),
        z.union([
          z.object({ unitKey: z.string(), remember: z.boolean() }).strict(),
          z.object({ pending: z.literal(true) }).strict(),
          z.object({ skipRow: z.literal(true) }).strict(),
        ]),
      )
      .default({}),
    skipRows: z.array(z.number().int().min(0)).max(5000).optional(),
    // Row NT-C3: the answer to the sale proposal, a yes or a no and nothing to remember (AC-4).
    proposals: z.object({ sold: z.boolean() }).strict().optional(),
    // Row NT-C3 (Q11): the answer to a question one row asks, keyed «row:column»: a value and nothing to remember.
    cells: z
      .record(
        z.string().regex(/^\d+:\d+$/),
        z
          .object({
            // One of the choices of a field, and a choice is as long as the cell it was read from.
            value: z.string().max(CELL_LIMIT).nullable(),
            // Row NT-S: why the row is withdrawn, one of the product's reasons.
            reason: z.enum(REASON_VALUES).optional(),
          })
          .strict(),
      )
      .optional(),
    // Row nap-tep-gia-kbp-giu-nghia-phi: a block pasted into the grid, whose headers say nothing of the fee.
    pasted: z.literal(true).optional(),
    // Row nap-tep-cot-la-cho-bam-giu: columns taken out of a standard field, or asked about again; no word to keep them.
    returned: z.array(z.number().int().min(0).max(500)).max(500).optional(),
  })
  .strict();
/**
 * Row NT-D: at most this many contexts: one for each different word of a column of projects and one of phân khu, over the
 * most rows a file has, one for each sheet, and the file's own four.
 */
const CONTEXT_LIMIT = 2 * 5000 + 500 + 4;
const ProjectSaid = z
  .object({ choice: z.custom<ProjectChoice>(isProjectChoice), name: z.string().min(1).max(200) })
  .strict()
  .nullable();
const Row = z.number().int().min(0).max(5000);
const KIND_VALUES = Object.keys(VALUE_CONCEPTS["Unit.propertySubType"]!);
const ContextSchema = z
  .object({
    // A group row is read from the table itself, never sent.
    scope: z.enum(["file", "sheet", "column"]),
    from: Row.optional(),
    to: Row.optional(),
    column: z.number().int().min(0).max(500).optional(),
    text: Cell.optional(),
    project: ProjectSaid.optional(),
    complexName: z.string().min(1).max(200).optional(),
    propertySubType: z
      .string()
      .refine((v): v is ListingPropertySubType => KIND_VALUES.includes(v))
      .optional(),
    priceUnit: z.enum(["Billion", "Million", "Dong", "MillionPerSqm"]).optional(),
    priceBefore: z.enum(["Billion", "Million", "Dong", "MillionPerSqm"]).optional(),
    source: z.enum([
      "unit-codes",
      "file-name",
      "sheet-name",
      "title-row",
      "column",
      "values",
      "work-area",
      "person",
    ]),
  })
  .strict()
  .refine((c) => c.scope !== "sheet" || (c.from ?? 0) < (c.to ?? 0))
  .refine((c) => c.scope !== "column" || (c.column !== undefined && c.text !== undefined));
const SUPPLIED = ["project", "complex", "kind", "stories"] as const satisfies SuppliedField[];
export const AboutSchema = z
  .object({
    origin: z
      .object({
        fileName: z.string().max(200),
        sheets: z
          .array(
            z
              .object({
                name: z.string().max(200).nullable(),
                from: Row,
                to: Row,
                titleRows: z.array(z.string().max(200)).max(10),
              })
              .strict(),
          )
          .max(500),
      })
      .strict(),
    contexts: z.array(ContextSchema).max(CONTEXT_LIMIT).optional(),
    project: ProjectSaid.optional(),
    notes: z.enum(["not-units", "rows"]).optional(),
    supplement: z
      .object({
        blank: z.array(z.enum(SUPPLIED)).max(SUPPLIED.length).optional(),
        // The kind proposed stands before the cell's word in the key (kindAnswerKey).
        kinds: z.record(z.string().max(2100), z.enum(["keep", "change"])).optional(),
        stories: z.enum(["take", "blank"]).optional(),
      })
      .strict()
      .optional(),
  })
  .strict();
/** What a file is about as the rules read it; the schema has checked every value. */
const aboutOfBody = (a: z.infer<typeof AboutSchema> | undefined): { about?: FileAbout } =>
  a ? { about: a as FileAbout } : {};
/** The guess of a column's meaning is asked without the contexts: nothing of them reaches the model (AC-9). */
const SUGGEST = z.object({ ...Table, choices: ChoicesSchema }).strict();
const PREVIEW = z
  .object({ ...Table, choices: ChoicesSchema, about: AboutSchema.optional() })
  .strict();
const OPEN = z
  .object({
    ...Table,
    choices: ChoicesSchema,
    fileName: z.string().min(1).max(200),
    sheetName: z.string().max(200).nullable(),
    listAgentUserId: z.string().uuid().optional(),
    about: AboutSchema.optional(),
    expected: z
      .object({
        keep: z.number(),
        fixed: z.number(),
        ask: z.number(),
        block: z.number(),
        createCount: z.number(),
      })
      .strict(),
  })
  .strict();
const BATCH = z
  .object({
    headers: Table.headers,
    rows: z.array(z.array(Cell).max(500)).max(BATCH_ROWS),
    choices: ChoicesSchema,
    batchNo: z.number().int().min(0),
    rowOffset: z.number().int().min(0),
    last: z.boolean(),
    about: AboutSchema.optional(),
    allNewFieldCells: z.record(z.string(), Cell).optional(),
    // The rows of this batch the preview promised, counted over the whole file: the answer says which got no listing.
    promised: z.array(z.number().int().min(0)).max(BATCH_ROWS).optional(),
  })
  .strict();

async function body<T>(req: Request, schema: z.ZodType<T>): Promise<T | null> {
  try {
    const r = schema.safeParse(await req.json());
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/**
 * Row NT-B, AC-7 (Hỏi-12 of row 11): a request that sends an owner's column — name, phone, «Xác nhận chủ nhà» — into any
 * field, standard or custom. The step only offers to drop it; this door refuses anything else before the store runs.
 */
const sendsOwnerColumn = (headers: readonly string[], choices: Choices) =>
  headers.some((h, i) => {
    const chosen = choices.columns[i];
    return isOwnerHeader(h) && chosen !== undefined && !("skip" in chosen.target);
  });

const choicesOf = (c: z.infer<typeof ChoicesSchema>): Choices => ({
  columns: Object.fromEntries(
    Object.entries(c.columns).map(([k, v]) => [Number(k), v]),
  ) as Choices["columns"],
  values: c.values,
  units: c.units,
  ...(c.skipRows ? { skipRows: c.skipRows } : {}),
  ...(c.proposals ? { proposals: c.proposals } : {}),
  ...(c.cells ? { cells: c.cells } : {}),
  ...(c.returned ? { returned: c.returned } : {}),
  ...(c.pasted ? { pasted: c.pasted } : {}),
});

export function createImportsHandlers(deps: ImportsDeps): ImportsHandlers {
  async function guarded(
    req: Request,
    action: ActionName,
    fn: (door: OpenedDoor, c: DbClient) => Promise<Response>,
  ) {
    try {
      const door = await deps.door(req, action);
      if (typeof door === "string") return error(door);
      return await deps.withCompany(door.pool, door.ctx, (c) => fn(door, c));
    } catch (err) {
      if (err instanceof MatchesBusyError) return error("matches-busy");
      console.error("[nhap-excel] lỗi máy chủ:", err instanceof Error ? err.name : "không rõ");
      return error("server-error");
    }
  }
  /** Takes one call of the company's day in a transaction of its own, closed before Claude is called. */
  async function countCall(door: OpenedDoor, ask: AskDeps): Promise<void> {
    const limit = ask.callsPerDay ?? DEFAULT_CALLS_PER_DAY;
    const now = ask.now?.() ?? new Date();
    const taken = await deps.withCompany(door.pool, door.ctx, (c) => takeCall(c, limit, now));
    if (!taken) throw new CallsUsedUpError();
  }
  return {
    preview: (req) =>
      guarded(req, "importListings", async (_d, c) => {
        const b = await body(req, PREVIEW);
        return b
          ? Response.json(await previewImport(c, b, choicesOf(b.choices), aboutOfBody(b.about)))
          : error("bad-request");
      }),
    suggest: async (req) => {
      try {
        const door = await deps.door(req, "importListings");
        if (typeof door === "string") return error(door);
        const b = await body(req, SUGGEST);
        if (!b) return error("bad-request");
        // The file is read in the company's transaction; the call to Claude waits outside it, holding no connection.
        const read = await deps.withCompany(door.pool, door.ctx, (c) =>
          columnsForSuggest(c, b, choicesOf(b.choices)),
        );
        const { ask } = deps;
        const suggestions = ask
          ? await suggestFrom(read, b.rows, ask, () => countCall(door, ask))
          : [];
        return Response.json({ suggestions });
      } catch (err) {
        if (err instanceof CallsUsedUpError) return error("rate-limited");
        console.error("[nhap-excel] lỗi máy chủ:", err instanceof Error ? err.name : "không rõ");
        return error("server-error");
      }
    },
    open: (req) =>
      guarded(req, "importListings", async (door, c) => {
        const b = await body(req, OPEN);
        if (!b) return error("bad-request");
        if (sendsOwnerColumn(b.headers, choicesOf(b.choices))) return error("owner-column");
        const agent = b.listAgentUserId ?? door.ctx.userId;
        if (door.scope === "own" && agent !== door.ctx.userId) return error("forbidden");
        const r = await openImport(
          c,
          { ...b, choices: choicesOf(b.choices), about: aboutOfBody(b.about).about },
          { importedBy: door.ctx.userId, listAgentUserId: agent },
        );
        return r.ok ? Response.json({ id: r.id }, { status: 201 }) : error(r.problem);
      }),
    batch: (req, id) =>
      guarded(req, "continueImport", async (_d, c) => {
        const b = await body(req, BATCH);
        if (!b) return error("bad-request");
        if (sendsOwnerColumn(b.headers, choicesOf(b.choices))) return error("owner-column");
        // Before the write: withCompany commits a refused request too, and the batch would stand behind the refusal.
        const { promised, ...sent } = b;
        if (promised && !arePromisedOf(promised, b)) return error("bad-request");
        const batch = { ...sent, choices: choicesOf(b.choices), about: aboutOfBody(b.about).about };
        const r = await writeBatch(c, id, {
          ...batch,
          ...(b.allNewFieldCells ? { allNewFieldCells: b.allNewFieldCells } : {}),
        });
        if (!r.ok) return error(r.problem);
        const answer: BatchAnswer = promised
          ? { ...r, leftOut: await leftOutOf(c, id, { ...batch, promised }) }
          : r;
        return Response.json(answer);
      }),
    undo: (req, id) =>
      guarded(req, "undoImport", async (door, c) => {
        const r = await undoImport(c, id, door.ctx.userId);
        return r.ok ? Response.json(r) : error(r.problem);
      }),
    recent: (req) =>
      guarded(req, "viewImports", async (_d, c) => Response.json(await recentImports(c))),
    // Whom the caller may import for, as the database function answers (migration 019): every list agent for a
    // company-wide importer, the caller alone for «own». One answer in both layers (G-2811-86, decision d-…-88).
    agents: (req) =>
      guarded(req, "importListings", async (_door, c) => Response.json(await listAgents(c))),
  };
}
