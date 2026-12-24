// The greeting of a friend invitation (row ZL-4): the text the box opens with, the same wherever it opens, and what is
// wrong with one. It names the brokerage only: no unit code, since an owner may have several units and a mistyped number
// belongs to a stranger, and no name of the agent.

/** The network's room for a greeting, counted as it counts: UTF-16 units, the text as it stands. */
export const GREETING_CHARS = 150;

const ASK = "xin kết bạn để tiện trao đổi";
const ABOUT_THEIR_UNIT = " về căn của anh chị";
const startsWithBrokerage = /^sàn(?!\p{L})/iu;

/** The sentence the box opens with. A long name first costs the words about their unit, then the name itself. */
export function openingGreeting(company: string): string {
  // One code per letter, so that the count is of letters and the word for a brokerage is found however it was typed.
  const name = company.normalize("NFC").trim();
  const from = startsWithBrokerage.test(name) ? name : `sàn ${name}`;
  const texts = [
    `Chào anh chị, em ở ${from}. Em ${ASK}${ABOUT_THEIR_UNIT} ạ.`,
    `Chào anh chị, em ở ${from}. Em ${ASK} ạ.`,
  ];
  return texts.find((text) => text.length <= GREETING_CHARS) ?? `Chào anh chị, em ${ASK} ạ.`;
}

/** What is wrong with a greeting, or null. The text itself is never trimmed: what is on screen is what goes. */
export function greetingProblem(text: string): "blank" | "long" | null {
  if (text.trim() === "") return "blank";
  return text.length > GREETING_CHARS ? "long" : null;
}
