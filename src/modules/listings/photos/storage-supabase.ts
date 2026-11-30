// The byte store of the real environments (row 15, design §4, Hỏi-1): the private Supabase Storage bucket `unit-photos`
// through Storage's S3 API, signed with AWS Signature V4. The only file of the repository that reads the storage key;
// the key never leaves the server and never reaches the browser, which gets a link signed for LINK_SECONDS. The owner
// creates the bucket and the key and sets them with `make dat-khoa`; without them `ready` is false and the photo
// section says «Kho ảnh chưa sẵn sàng» while the rest of the record runs.
import { createHash, createHmac } from "node:crypto";

import { LINK_SECONDS } from "./rules";
import { PHOTO_SIZES, photoPath, type PhotoStore } from "./store";

/** The variables this store reads (names in .env.example; values only in the environment). */
export const PHOTO_STORE_VARS = [
  "PHOTO_S3_ENDPOINT",
  "PHOTO_S3_REGION",
  "PHOTO_S3_ACCESS_KEY_ID",
  "PHOTO_S3_SECRET_ACCESS_KEY",
] as const;
export const PHOTO_BUCKET_DEFAULT = "unit-photos";

type Env = Record<string, string | undefined>;
type Fetch = (
  url: string,
  init: { method: string; headers: Record<string, string>; body?: Uint8Array },
) => Promise<{ ok: boolean; status: number }>;

const sha256 = (data: string | Uint8Array) => createHash("sha256").update(data).digest("hex");
const hmac = (key: Buffer | string, data: string) =>
  createHmac("sha256", key).update(data).digest();
const encode = (s: string) =>
  encodeURIComponent(s).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
const encodePath = (p: string) => p.split("/").map(encode).join("/");

interface Signer {
  region: string;
  accessKeyId: string;
  secretAccessKey: string;
}

function signingKey(s: Signer, day: string): Buffer {
  return hmac(hmac(hmac(hmac(`AWS4${s.secretAccessKey}`, day), s.region), "s3"), "aws4_request");
}

/** The time stamps of Signature V4 for `now`. */
function stamps(now: Date): { amzDate: string; day: string } {
  const amzDate = now
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
  return { amzDate, day: amzDate.slice(0, 8) };
}

/** Headers of one signed request (PUT or DELETE) with its body hash. */
export function signedHeaders(
  s: Signer,
  method: string,
  url: URL,
  body: Uint8Array | null,
  now: Date,
  extra: Record<string, string> = {},
): Record<string, string> {
  const { amzDate, day } = stamps(now);
  const payload = sha256(body ?? "");
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payload,
    "x-amz-date": amzDate,
    ...Object.fromEntries(Object.entries(extra).map(([k, v]) => [k.toLowerCase(), v])),
  };
  const names = Object.keys(headers).sort();
  const canonical = [
    method,
    url.pathname,
    "",
    ...names.map((n) => `${n}:${headers[n]!.trim()}`),
    "",
    names.join(";"),
    payload,
  ].join("\n");
  const scope = `${day}/${s.region}/s3/aws4_request`;
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonical)].join("\n");
  const signature = createHmac("sha256", signingKey(s, day)).update(toSign).digest("hex");
  const { host: _host, ...rest } = headers;
  return {
    ...rest,
    authorization: `AWS4-HMAC-SHA256 Credential=${s.accessKeyId}/${scope}, SignedHeaders=${names.join(";")}, Signature=${signature}`,
  };
}

/** A GET link that works for `seconds` and then fails: query-string Signature V4. */
export function presignedGet(s: Signer, url: URL, now: Date, seconds = LINK_SECONDS): string {
  const { amzDate, day } = stamps(now);
  const scope = `${day}/${s.region}/s3/aws4_request`;
  const query: Record<string, string> = {
    "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
    "X-Amz-Credential": `${s.accessKeyId}/${scope}`,
    "X-Amz-Date": amzDate,
    "X-Amz-Expires": String(seconds),
    "X-Amz-SignedHeaders": "host",
  };
  const qs = Object.keys(query)
    .sort()
    .map((k) => `${encode(k)}=${encode(query[k]!)}`)
    .join("&");
  const canonical = [
    "GET",
    url.pathname,
    qs,
    `host:${url.host}`,
    "",
    "host",
    "UNSIGNED-PAYLOAD",
  ].join("\n");
  const toSign = ["AWS4-HMAC-SHA256", amzDate, scope, sha256(canonical)].join("\n");
  const signature = createHmac("sha256", signingKey(s, day)).update(toSign).digest("hex");
  return `${url.origin}${url.pathname}?${qs}&X-Amz-Signature=${signature}`;
}

/** The real store with what it found in the environment: `store-missing` when a variable is not set. */
export type SupabasePhotoStore = PhotoStore & {
  status: "ready" | "store-missing";
  missing: readonly string[];
};

/**
 * The real store, from the environment. Missing any variable: a store that is not ready (status `store-missing`) and
 * refuses every call without throwing at start, so a mistake shows as «Kho ảnh chưa sẵn sàng», never as a photo written
 * somewhere else and never as a page that does not open.
 */
export function supabasePhotoStore(
  env: Env = process.env,
  deps: { fetch?: Fetch; now?: () => Date } = {},
): SupabasePhotoStore {
  const missing = PHOTO_STORE_VARS.filter((n) => !(env[n] ?? "").trim());
  const notReady = async (): Promise<never> => {
    throw new Error("photo store not ready: store-missing");
  };
  if (missing.length > 0)
    return {
      ready: false,
      status: "store-missing",
      missing,
      put: notReady,
      remove: notReady,
      read: notReady,
    };
  const signer: Signer = {
    region: env.PHOTO_S3_REGION!.trim(),
    accessKeyId: env.PHOTO_S3_ACCESS_KEY_ID!.trim(),
    secretAccessKey: env.PHOTO_S3_SECRET_ACCESS_KEY!.trim(),
  };
  const bucket = (env.PHOTO_BUCKET ?? "").trim() || PHOTO_BUCKET_DEFAULT;
  const base = env.PHOTO_S3_ENDPOINT!.trim().replace(/\/+$/, "");
  const call: Fetch =
    deps.fetch ??
    ((url, init) =>
      fetch(url, {
        method: init.method,
        headers: init.headers,
        ...(init.body ? { body: new Blob([Buffer.from(init.body)]) } : {}),
      }));
  const now = deps.now ?? (() => new Date());
  const urlOf = (path: string) => new URL(`${base}/${encode(bucket)}/${encodePath(path)}`);
  return {
    ready: true,
    status: "ready",
    missing: [],
    async put(_c, photo, size, data) {
      const url = urlOf(photoPath(photo, size));
      const headers = signedHeaders(signer, "PUT", url, data, now(), {
        "content-type": photo.mime,
      });
      const res = await call(url.toString(), { method: "PUT", headers, body: data });
      if (!res.ok) throw new Error(`photo store put ${res.status}`);
    },
    async remove(_c, photo) {
      for (const size of PHOTO_SIZES) {
        const url = urlOf(photoPath(photo, size));
        const headers = signedHeaders(signer, "DELETE", url, null, now());
        const res = await call(url.toString(), { method: "DELETE", headers });
        // A copy already gone is gone; any other answer leaves bytes behind, so the removal is not recorded.
        if (!res.ok && res.status !== 404) throw new Error(`photo store delete ${res.status}`);
      }
    },
    async read(_c, photo, size) {
      return { kind: "link", url: presignedGet(signer, urlOf(photoPath(photo, size)), now()) };
    },
  };
}
