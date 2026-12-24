export type ServiceConfig = {
  productUrl: string;
  serviceKey: string;
  sessionSecret: Buffer;
  dataDir: string;
  /** Passes Vercel's protection of the trial address, sent as a header. */
  bypassSecret?: string;
};

const LOOPBACK = new Set(["localhost", "127.0.0.1", "[::1]"]);
const MIN_SERVICE_KEY = 32;
const SECRET_BYTES = 32;

/** Reads the environment. A refusal names the variable and never its value. */
export function loadConfig(env: Record<string, string | undefined>): ServiceConfig {
  const productUrl = env.MESSAGING_PRODUCT_URL ?? "";
  const url = URL.canParse(productUrl) ? new URL(productUrl) : null;
  const safe =
    url?.protocol === "https:" || (url?.protocol === "http:" && LOOPBACK.has(url.hostname));
  if (!url || !safe)
    throw new Error("MESSAGING_PRODUCT_URL must be an https address (http only on this machine)");

  const serviceKey = env.MESSAGING_SERVICE_KEY ?? "";
  if (serviceKey.length < MIN_SERVICE_KEY)
    throw new Error(`MESSAGING_SERVICE_KEY must have at least ${MIN_SERVICE_KEY} characters`);

  const secretText = env.ZALO_SESSION_KEY ?? "";
  const sessionSecret = Buffer.from(secretText, "base64");
  // Node skips what is not base64, so the text must come back the same.
  if (sessionSecret.length !== SECRET_BYTES || sessionSecret.toString("base64") !== secretText)
    throw new Error(`ZALO_SESSION_KEY must be ${SECRET_BYTES} bytes in base64`);

  const dataDir = env.ZALO_DATA_DIR ?? "";
  if (!dataDir) throw new Error("ZALO_DATA_DIR must name the folder of the service");

  const bypassSecret = env.PRODUCT_BYPASS_SECRET || undefined;
  return { productUrl: url.origin, serviceKey, sessionSecret, dataDir, bypassSecret };
}
