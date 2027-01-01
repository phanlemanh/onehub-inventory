// The one text of units given to a customer (rows 16a and ZL-8): the drawer shows it, «Chép tất cả» copies it, and the
// brokerage's own account sends it, so the person sees beforehand what the customer will read. Pure, and safe in the browser.
// copyAllText stays where row 16a put it: the measure of what leaves the company (row DT-10) breaks that very file.
import { copyAllText } from "./ui/copy-text";

/** The most units one message to a buyer carries (Hỏi-2 of row ZL-8); the copy path keeps SEND_MAX_LISTINGS. */
export const MAX_UNITS_IN_MESSAGE = 10;
/** The longest message the inbox takes (row ZL-2), counted as its door counts it. */
export const MAX_MESSAGE_CHARS = 2_000;

/** What a buyer gets. Half of an emoji cannot be stored: it is replaced here, before it is shown, and not only by the inbox. */
export function unitsMessage(words: string, units: readonly string[]): string {
  return copyAllText(words, units).replace(/\p{Surrogate}/gu, "\uFFFD");
}

/** SHA-256 in lower-case hex. The browser says with it which text the person saw, without sending the text of a unit. */
export async function messageDigest(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
