// The doors of the inbox, as the browser calls them (row ZL-2). A call says what happened and never throws.
import { TAB_OWNER } from "../../tab-owner";

export const INBOX_API = "/api/v1/messaging";

export type Problem = "offline" | "error" | "signed-out" | "forbidden";
export type Answer<T> =
  | { ok: true; body: T }
  | {
      ok: false;
      why: Problem | "not-found" | "conflict";
      /** The rule of ours that refused it. */
      rule?: string;
      /** What the door said with it. */
      said?: object;
      /** The answer did not come from our server, or came cut: what was asked may have been done. */
      unheard?: true;
    };

const WHY: Record<number, "signed-out" | "forbidden" | "not-found" | "conflict"> = {
  401: "signed-out",
  403: "forbidden",
  404: "not-found",
  409: "conflict",
};

/** `owner` is whom this tab was drawn for: with another session the door does nothing and answers `ANOTHER_OWNER`. */
export async function ask<T>(
  owner: string,
  path: string,
  method = "GET",
  body?: object,
  /** The page may go before the answer comes. */
  keepalive?: true,
): Promise<Answer<T>> {
  let answer: Response;
  try {
    answer = await fetch(INBOX_API + path, {
      method,
      cache: "no-store",
      headers: { [TAB_OWNER]: owner, ...(body && { "content-type": "application/json" }) },
      ...(body && { body: JSON.stringify(body) }),
      ...(keepalive && { keepalive }),
    });
  } catch {
    return { ok: false, why: "offline" };
  }
  try {
    const said = (await answer.json()) as T & { why?: string };
    if (answer.ok) return { ok: true, body: said };
    return {
      ok: false,
      why: WHY[answer.status] ?? "error",
      ...(said.why && { rule: said.why, said }),
    };
  } catch {
    // The page of a proxy, or an answer cut on its way.
    const why = WHY[answer.status];
    return why ? { ok: false, why } : { ok: false, why: "error", unheard: true };
  }
}
