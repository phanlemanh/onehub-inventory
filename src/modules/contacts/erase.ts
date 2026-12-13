// Row 18b (sua-go-xoa-du-lieu): erasing a contact's name and number at that person's request. The database does the
// work in one privileged function, app.erase_contact (migration 039), which reads the company and the person from the
// session and answers one code; this file shapes the body, knows the Vietnamese «today», and maps the code. Nothing here
// reads or returns a name or a number.
import { z } from "zod";

import type { DbClient } from "@/modules/identity/server";

/** Vietnam keeps UTC+7 all year (no daylight saving). */
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** The day in Vietnam at `now`, as YYYY-MM-DD: the latest day a request may be dated. */
export function vnToday(now: Date): string {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

/** A calendar day written YYYY-MM-DD that exists (2026-02-30 does not). */
const IsoDay = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((s) => {
    const d = new Date(`${s}T00:00:00Z`);
    return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
  });

/** POST /api/v1/contacts/[id]/erase: the version the person saw, and the day the company got the request. */
export const EraseBody = z
  .object({ version: z.number().int().min(1), requestedOn: IsoDay })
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
