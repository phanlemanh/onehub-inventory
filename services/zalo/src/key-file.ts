// The session key of a brokerage's Zalo: one encrypted file for each company, on the machine of the service only.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { mkdir, open, readdir, readFile, rename, rm } from "node:fs/promises";
import { join } from "node:path";

/** What logs in to Zalo again without a scan. */
export type SessionKey = { cookie: unknown; imei: string; userAgent: string };

/** A key file that does not open: another secret, another company, or damaged. */
export class KeyFileError extends Error {}
/** The secret is not the one the files of this folder were written with. */
export class WrongSecret extends Error {}

const MAGIC = Buffer.from("ZKF1");
const IV_BYTES = 12;
const TAG_BYTES = 16;
const HEAD_BYTES = MAGIC.length + 8;
const COMPANY = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const SUFFIX = ".key";
const CHECK = "key-check";

function seal(secret: Buffer, about: Buffer, text: string): Buffer {
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv("aes-256-gcm", secret, iv).setAAD(about);
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]);
}

function unseal(secret: Buffer, about: Buffer, sealed: Buffer): string {
  const iv = sealed.subarray(0, IV_BYTES);
  const tag = sealed.subarray(IV_BYTES, IV_BYTES + TAG_BYTES);
  const decipher = createDecipheriv("aes-256-gcm", secret, iv, { authTagLength: TAG_BYTES })
    .setAAD(about)
    .setAuthTag(tag);
  const body = sealed.subarray(IV_BYTES + TAG_BYTES);
  return Buffer.concat([decipher.update(body), decipher.final()]).toString("utf8");
}

function pathOf(dir: string, companyId: string): string {
  if (!COMPANY.test(companyId)) throw new KeyFileError("not a company id");
  return join(dir, companyId + SUFFIX);
}

const isMissing = (error: unknown) => (error as NodeJS.ErrnoException).code === "ENOENT";

/** Written beside the target, flushed, then renamed: a stop at any point leaves the old file or the new one. */
async function writeWhole(path: string, bytes: Buffer): Promise<void> {
  const draft = `${path}.${randomBytes(6).toString("hex")}.tmp`;
  try {
    const file = await open(draft, "wx", 0o600);
    try {
      await file.writeFile(bytes);
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(draft, path);
  } catch (error) {
    await rm(draft, { force: true });
    throw error;
  }
}

export async function writeKey(
  dir: string,
  secret: Buffer,
  at: { companyId: string; generation: number },
  key: SessionKey,
): Promise<void> {
  const path = pathOf(dir, at.companyId);
  const head = Buffer.alloc(HEAD_BYTES);
  MAGIC.copy(head);
  head.writeBigUInt64BE(BigInt(at.generation), MAGIC.length);
  const about = Buffer.concat([head, Buffer.from(at.companyId)]);
  await writeWhole(path, Buffer.concat([head, seal(secret, about, JSON.stringify(key))]));
}

export async function readKey(
  dir: string,
  secret: Buffer,
  companyId: string,
): Promise<{ generation: number; key: SessionKey } | null> {
  const path = pathOf(dir, companyId);
  let bytes: Buffer;
  try {
    bytes = await readFile(path);
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
  const head = bytes.subarray(0, HEAD_BYTES);
  try {
    const about = Buffer.concat([head, Buffer.from(companyId)]);
    const key = JSON.parse(unseal(secret, about, bytes.subarray(HEAD_BYTES))) as SessionKey;
    return { generation: Number(head.readBigUInt64BE(MAGIC.length)), key };
  } catch {
    // The cause stays out: it could carry a piece of the file.
    throw new KeyFileError("the key file does not open");
  }
}

export async function removeKey(dir: string, companyId: string): Promise<void> {
  await rm(pathOf(dir, companyId), { force: true });
}

/** The companies whose key this instance can open. A damaged file is left out: its session is over. */
export async function listKeys(
  dir: string,
  secret: Buffer,
): Promise<{ companyId: string; generation: number }[]> {
  const companies = (await readdir(dir))
    .filter((name) => name.endsWith(SUFFIX))
    .map((name) => name.slice(0, -SUFFIX.length))
    .filter((id) => COMPANY.test(id))
    .sort();
  const found = await Promise.all(
    companies.map(async (companyId) => {
      try {
        const file = await readKey(dir, secret, companyId);
        return file && { companyId, generation: file.generation };
      } catch (error) {
        if (error instanceof KeyFileError) return null;
        throw error;
      }
    }),
  );
  return found.filter((f) => f !== null);
}

/** Refuses a secret other than the first one, so that a mistyped key stops the service and never ends a session. */
export async function checkSecret(dir: string, secret: Buffer): Promise<void> {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const path = join(dir, CHECK);
  const about = Buffer.from(CHECK);
  let sealed: Buffer;
  try {
    sealed = await readFile(path);
  } catch (error) {
    if (!isMissing(error)) throw error;
    await writeWhole(path, seal(secret, about, CHECK));
    return;
  }
  try {
    unseal(secret, about, sealed);
  } catch {
    throw new WrongSecret("ZALO_SESSION_KEY is not the key this folder was written with");
  }
}
