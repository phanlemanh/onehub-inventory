// Row 18b (sua-go-xoa-du-lieu): erasing a contact's name and number at that person's request. The database does the
// work in one privileged function, app.erase_contact (migration 044), which reads the company and the person from the
// session and answers one code; this file shapes the body, knows the Vietnamese «today», and maps the code. Nothing here
// reads or returns a name or a number.
import { z } from "zod";

import type { DbClient } from "@/modules/identity/server";

export { vnToday } from "./vn-day";

/** A calendar day written YYYY-MM-DD that exists (2026-02-30 does not). */
const IsoDay = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  });

/**
 * POST /api/v1/contacts/[id]/erase: the version the person saw, and the day the company got the request. `phone` is the
 * number the team lead typed to reach a removed contact: the server cannot read a removed contact's numbers, so it looks
 * for others with the one it is given (S4-r7 t7).
 */
export const EraseBody = z
  .object({
    version: z.number().int().min(1),
    requestedOn: IsoDay,
    phone: z.string().max(40).optional(),
  })
  .strict();
export type EraseBody = z.infer<typeof EraseBody>;

export type EraseRefusal = "not-found" | "conflict" | "erased" | "forbidden" | "invalid";
export type EraseResult = { ok: true; version: number } | { ok: false; code: EraseRefusal };

const REFUSALS: readonly string[] = ["not-found", "conflict", "erased", "forbidden", "invalid"];

/** Erases one contact and every contact merged into it, through app.erase_contact; answers its code. */
export async function eraseContact(
  db: DbClient,
  input: { id: string; version: number; requestedOn: string },
): Promise<EraseResult> {
  const { rows } = await db.query("select code, version from app.erase_contact($1, $2, $3)", [
    input.id,
    input.version,
    input.requestedOn,
  ]);
  const r = rows[0] as { code: string; version: number | null } | undefined;
  if (r?.code === "ok" && typeof r.version === "number") return { ok: true, version: r.version };
  if (r && REFUSALS.includes(r.code)) return { ok: false, code: r.code as EraseRefusal };
  throw new Error(`app.erase_contact answered an unknown code: ${r?.code ?? "none"}`);
}

/**
 * How a contact stands for an erase (row ZL-7): «over» when there is nothing left to erase on it, since it was erased or merged
 * into another; null when the company of the session has no such contact.
 */
export async function eraseStanding(
  db: DbClient,
  id: string,
): Promise<"in-use" | "removed" | "over" | null> {
  const { rows } = await db.query(
    `select full_name is null or merged_into is not null as over, removed_at is not null as removed
       from contacts where id = $1`,
    [id],
  );
  const [held] = rows as { over: boolean; removed: boolean }[];
  if (!held) return null;
  return held.over ? "over" : held.removed ? "removed" : "in-use";
}
