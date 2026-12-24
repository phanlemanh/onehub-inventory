// The doors of the inbox, as the browser calls them (row ZL-2). A call says what happened and never throws.
export const INBOX_API = "/api/v1/messaging";

export type Problem = "offline" | "error" | "signed-out" | "forbidden";
export type Answer<T> =
  | { ok: true; body: T }
  /** `rule`: the rule of ours that refused it; `said`: what the door said with it. */
  | { ok: false; why: Problem | "not-found" | "conflict"; rule?: string; said?: object };

const WHY: Record<number, "signed-out" | "forbidden" | "not-found" | "conflict"> = {
  401: "signed-out",
  403: "forbidden",
  404: "not-found",
  409: "conflict",
};

export async function ask<T>(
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
      ...(body && {
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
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
    return { ok: false, why: WHY[answer.status] ?? "error" };
  }
}
