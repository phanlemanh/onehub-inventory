import { LABELS } from "@/generated/labels";

/** The most one invitation carries, in characters. */
const MOST = 150;
const BROKERAGE = LABELS.Company.pref;
const ASK = "Em xin kết bạn để tiện gửi căn phù hợp cho anh chị ạ.";
const ASK_SHORT = "Em xin kết bạn để tiện gửi căn ạ.";

/** The name as it reads in a sentence: people type spaces, line breaks, and marks apart from their letters. */
const tidy = (company: string) => company.normalize("NFC").replace(/\s+/g, " ").trim();

/** «sàn [Tên]», or the name alone when it already begins with that word. */
function called(company: string): string {
  const [firstWord = ""] = company.split(" ", 1);
  const saysItself = firstWord.toLowerCase() === BROKERAGE.toLowerCase();
  return saysItself ? company : `${BROKERAGE.toLowerCase()} ${company}`;
}

/**
 * The greeting that stands ready when an agent invites a buyer; they may change it before it goes. It names no unit and no
 * agent. A long name shortens the sentence, and one that still does not fit is left out (the owner, 25/12).
 */
export function buyerGreeting(company: string): string {
  const name = tidy(company);
  const hello = name ? `Chào anh chị, em ở ${called(name)}.` : "Chào anh chị.";
  const whole = [`${hello} ${ASK}`, `${hello} ${ASK_SHORT}`].find((text) => text.length <= MOST);
  return whole ?? `Chào anh chị. ${ASK_SHORT}`;
}
