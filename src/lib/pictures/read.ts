// A picture read from a short list of hosts, as a stream (row ZL-7, _acceptance/the-can-va-anh-chu-gui AC-5, AC-7).
//
// The address comes from outside the company, so it decides nothing: https, a host of the list or one below it, no user
// name, no port, no redirect. What the bytes are is read from the bytes, never from what the answer says of itself. The
// body is passed on as it comes and is never held whole; only its first 12 bytes wait, until the type is known.
//
// The chat service answers the first call for a new picture with 202 and no byte, and a later one with the picture
// (measured on 2026-12-25: five of five, the second call 0.1 to 0.5 seconds after the first). So an answer without a
// picture's bytes is «not ready»: asked again a few times, all within the silence allowed, and only then «failed»,
// which a person may try again. It is never «gone» and never a picture.
//
// Once the answer to the browser has begun its status can no longer change, so a body longer than declared ends one byte
// past the limit: the browser counts, and that one byte means «too large». Nothing here logs, and no error thrown into
// the stream says where the picture came from.

export type PictureRules = {
  /** A picture is read from these hosts and the hosts below them. */
  hosts: readonly string[];
  maxBytes: number;
  /** How long the other side may send nothing at all, before its headers or between two pieces. */
  silenceMs: number;
};

export type PictureMime = "image/jpeg" | "image/png" | "image/webp";

export type PictureRead =
  | { kind: "picture"; mime: PictureMime; body: ReadableStream<Uint8Array> }
  | { kind: "gone" | "failed" | "too-large" | "not-a-picture" };

/** Between two calls for a picture that is not ready; together well inside the silence allowed. */
const PAUSES_MS = [300, 700, 1_500, 3_000];

/** The most bytes any of the three types needs to be known by. */
const HEAD_BYTES = 12;

const startsWith = (bytes: Uint8Array, at: number, what: readonly number[]) =>
  bytes.length >= at + what.length && what.every((b, i) => bytes[at + i] === b);
const RIFF = [0x52, 0x49, 0x46, 0x46];
const WEBP = [0x57, 0x45, 0x42, 0x50];

function pictureMime(head: Uint8Array): PictureMime | null {
  if (startsWith(head, 0, [0xff, 0xd8, 0xff])) return "image/jpeg";
  if (startsWith(head, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "image/png";
  if (startsWith(head, 0, RIFF) && startsWith(head, 8, WEBP)) return "image/webp";
  return null;
}

/** The address, when it may be called at all. */
function allowed(address: string, hosts: readonly string[]): URL | null {
  if (!URL.canParse(address)) return null;
  const url = new URL(address);
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  return hosts.some((h) => url.hostname === h || url.hostname.endsWith(`.${h}`)) ? url : null;
}

/** Waits for `what` at most `ms`; past that it throws, and `giveUp` ends the call. */
async function within<T>(what: Promise<T>, ms: number, giveUp: () => void): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const silence = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("silence"));
      giveUp();
    }, ms);
  });
  try {
    return await Promise.race([what, silence]);
  } finally {
    clearTimeout(timer);
  }
}

function joined(chunks: readonly Uint8Array[]): Uint8Array {
  const out = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0));
  let at = 0;
  for (const chunk of chunks) {
    out.set(chunk, at);
    at += chunk.byteLength;
  }
  return out;
}

export async function readPicture(
  address: string,
  rules: PictureRules,
  send: typeof fetch = fetch,
): Promise<PictureRead> {
  const url = allowed(address, rules.hosts);
  if (!url) return { kind: "failed" };
  const until = Date.now() + rules.silenceMs;
  let read = await readOnce(url, rules, rules.silenceMs, send);
  for (const pause of PAUSES_MS) {
    if (read !== "not-ready") return read;
    await new Promise((resolve) => setTimeout(resolve, pause));
    const left = until - Date.now();
    if (left <= 0) break;
    read = await readOnce(url, rules, left, send);
  }
  return read === "not-ready" ? { kind: "failed" } : read;
}

/** One call. `openMs` is how long its headers, and then its first bytes, may take. */
async function readOnce(
  url: URL,
  rules: PictureRules,
  openMs: number,
  send: typeof fetch,
): Promise<PictureRead | "not-ready"> {
  const call = new AbortController();
  const giveUp = () => call.abort();

  let response: Response;
  try {
    response = await within(
      send(url, {
        redirect: "manual",
        cache: "no-store",
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: call.signal,
      }),
      openMs,
      giveUp,
    );
  } catch {
    return { kind: "failed" };
  }

  const leave = () => {
    response.body?.cancel().catch(() => {});
    giveUp();
  };
  const refuse = (kind: "gone" | "failed" | "too-large"): PictureRead => {
    leave();
    return { kind };
  };
  if (response.status === 404 || response.status === 410) return refuse("gone");
  if (!response.ok) return refuse("failed");
  if (response.status === 202) {
    leave();
    return "not-ready";
  }
  if (Number(response.headers.get("content-length") ?? "0") > rules.maxBytes)
    return refuse("too-large");
  if (!response.body) return "not-ready";

  const reader = response.body.getReader();
  const next = (ms = rules.silenceMs) => within(reader.read(), ms, giveUp);
  /** Nobody reads the rest: the source stops sending. Never waited for, since a silent source may not answer this either. */
  const stop = () => {
    reader.cancel().catch(() => {});
    giveUp();
  };

  const held: Uint8Array[] = [];
  let heldBytes = 0;
  try {
    while (heldBytes < HEAD_BYTES) {
      const { done, value } = await next(openMs);
      if (done) break;
      held.push(value);
      heldBytes += value.byteLength;
    }
  } catch {
    stop();
    return { kind: "failed" };
  }
  if (heldBytes === 0) {
    stop();
    return "not-ready";
  }
  const head = joined(held);
  const mime = pictureMime(head);
  if (!mime) {
    stop();
    return { kind: "not-a-picture" };
  }

  let waiting: Uint8Array | null = head;
  let passed = 0;
  const body = new ReadableStream<Uint8Array>(
    {
      async pull(controller) {
        let chunk = waiting;
        waiting = null;
        if (!chunk) {
          try {
            const { done, value } = await next();
            if (done) {
              controller.close();
              return;
            }
            chunk = value;
          } catch {
            stop();
            controller.error(new Error("the picture stopped halfway"));
            return;
          }
        }
        const room = rules.maxBytes + 1 - passed;
        const part = chunk.byteLength > room ? chunk.subarray(0, room) : chunk;
        passed += part.byteLength;
        if (part.byteLength > 0) controller.enqueue(part);
        if (passed > rules.maxBytes) {
          stop();
          controller.close();
        }
      },
      cancel: stop,
    },
    { highWaterMark: 0 },
  );
  return { kind: "picture", mime, body };
}
