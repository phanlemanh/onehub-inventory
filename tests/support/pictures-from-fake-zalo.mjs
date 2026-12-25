// Loaded into the product's own process by the browser tests of row ZL-7 (NODE_OPTIONS=--import): a picture the product asks for at
// `p<port>.zdn.vn` is given by the stand-in for Zalo that listens on that port of this machine. The product keeps its closed list of
// hosts and has no switch that widens it. Every call for a picture is written down with its host, so a scene can say that no other
// place was asked; a picture anywhere else is refused here, without a network. Any other call goes on untouched.
import { appendFileSync } from "node:fs";

const log = process.env["PICTURES_LOG"];
const real = globalThis.fetch;
const STAND_IN = /^p(\d+)\.(?:zdn|zadn)\.vn$/;

const words = process.env["PRODUCT_LOG"];
if (words)
  for (const stream of [process.stdout, process.stderr]) {
    const write = stream.write.bind(stream);
    // What the product says of itself, for the scenes that look for a word where it must not be.
    stream.write = /** @type {typeof stream.write} */ (
      (/** @type {any} */ chunk, /** @type {any[]} */ ...rest) => {
        appendFileSync(words, chunk);
        return write(chunk, ...rest);
      }
    );
  }

/** @param {URL} url @param {RequestInit | undefined} init @returns {Promise<Response>} */
async function picture(url, init) {
  if (log)
    appendFileSync(
      log,
      `${JSON.stringify({ host: url.host, protocol: url.protocol, path: url.pathname })}\n`,
    );
  const port = STAND_IN.exec(url.hostname)?.[1];
  if (!port) throw new TypeError("fetch failed");
  const answer = await real(`http://127.0.0.1:${port}${url.pathname}`, {
    ...init,
    redirect: "manual",
  });
  const to = answer.headers.get("location");
  // What a call that follows would do: go there, whatever the place.
  if (to && init?.redirect !== "manual") return picture(new URL(to, url), init);
  return answer;
}

globalThis.fetch = /** @type {typeof fetch} */ (
  async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : String(input), "http://127.0.0.1");
    if (!STAND_IN.test(url.hostname) && !url.pathname.startsWith("/picture/"))
      return real(input, init);
    return picture(url, input instanceof Request ? { redirect: input.redirect, ...init } : init);
  }
);
