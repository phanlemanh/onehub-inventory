// The doors of the inbox, as the browser calls them (row ZL-2). A call says what happened and never throws.
import { TAB_OWNER } from "../../tab-owner";
import type { ChosenCard } from "./unit-card";

export const INBOX_API = "/api/v1/messaging";

export type Problem = "offline" | "error" | "signed-out" | "forbidden";
export type Answer<T> =
  | { ok: true; body: T }
  | {
      ok: false;
      why: Problem | "not-found" | "conflict";
      /** The rule of ours that refused it. */
      rule?: string;
      /** What the door said with it: for a unit that changed, the card as it is now (row ZL-7). */
      said?: { card?: ChosenCard };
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
    const said = (await answer.json()) as T & { why?: string; card?: ChosenCard };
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

/** What a picture may weigh (row ZL-7). The answer has begun by the time it is known to be longer, so it is counted here. */
const PICTURE_BYTES = 20 * 1024 ** 2;
const NO_PICTURE: Partial<Record<number, "gone" | "too-large" | "bad">> = {
  410: "gone",
  413: "too-large",
  415: "bad",
};
export type PictureAnswer =
  Answer<Blob> | { ok: false; why: "gone" | "too-large" | "bad"; rule?: undefined };

/** The bytes of a photo; the page keeps them no longer than it shows them. */
export async function readPicture(owner: string, path: string): Promise<PictureAnswer> {
  try {
    const answer = await fetch(INBOX_API + path, {
      cache: "no-store",
      headers: { [TAB_OWNER]: owner },
    });
    const none = NO_PICTURE[answer.status];
    if (none) return { ok: false, why: none };
    if (!answer.ok || !answer.body) return refusal(answer);
    const pieces: Uint8Array<ArrayBuffer>[] = [];
    let bytes = 0;
    const reader = answer.body.getReader();
    for (let piece = await reader.read(); !piece.done; piece = await reader.read()) {
      bytes += piece.value.byteLength;
      if (bytes > PICTURE_BYTES) {
        await reader.cancel();
        return { ok: false, why: "too-large" };
      }
      pieces.push(piece.value);
    }
    const type = answer.headers.get("content-type") ?? "";
    return { ok: true, body: new Blob(pieces, { type }) };
  } catch {
    return { ok: false, why: "offline" };
  }
}

/** Sends a form, which writes its own type (row ZL-7). */
export async function sendForm<T>(owner: string, path: string, form: FormData): Promise<Answer<T>> {
  let answer: Response;
  try {
    answer = await fetch(INBOX_API + path, {
      method: "POST",
      cache: "no-store",
      headers: { [TAB_OWNER]: owner },
      body: form,
    });
  } catch {
    return { ok: false, why: "offline" };
  }
  if (!answer.ok) return refusal(answer);
  try {
    return { ok: true, body: (await answer.json()) as T };
  } catch {
    return { ok: false, why: "error" };
  }
}

async function refusal(answer: Response): Promise<Extract<Answer<never>, { ok: false }>> {
  const why = WHY[answer.status] ?? "error";
  try {
    const said = (await answer.json()) as { why?: string } | null;
    return { ok: false, why, ...(said?.why && { rule: said.why }) };
  } catch {
    return { ok: false, why };
  }
}
