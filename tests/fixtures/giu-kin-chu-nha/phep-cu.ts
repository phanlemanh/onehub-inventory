// Rules the header cases of nap-tep-giu-kin-chu-nha are held against: the rule in main before the row (commit
// 9c899d126), copied word for word, and the drafts that were tried and dropped. Each draft is wrong in one way, and a
// case names what it gets wrong, so a rule rewritten that way later turns the case red.
import { fold } from "@/modules/company-config";

const PHRASES = [
  ...["sdt", "so dt", "dt chu", "dt cn", "dien thoai", "phone", "tel", "mobile", "zalo"],
  ...["lien he", "lien lac", "chu nha", "ten chu", "so chu", "chu can", "chu so huu"],
];
const WHOLE = new Set(["ten", "ho ten", "ho va ten"]);
const words = (header: string) =>
  fold(header)
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const glued = (text: string) => text.replaceAll(" ", "");

/** Every phrase of the rule before the row. */
export const OLD_PHRASES: readonly string[] = PHRASES;

/** The rule before the row: a phrase as whole words, or a whole header that names a person. */
export function oldRule(header: string): boolean {
  const bare = words(header);
  return WHOLE.has(bare) || PHRASES.some((p) => ` ${bare} `.includes(` ${p} `));
}

const OLD_PERSON_WORDS = new Set([
  ...["ten", "khach", "nguoi", "zalo", "stk", "sdt", "email", "mail", "phone", "name"],
]);
const OLD_PERSON_PHRASES = [
  ...["lien he", "lien lac", "dien thoai", "tai khoan", "chu nha", "so tk", "contact"],
];

/** The rule before the row for a column whose values are not sent to Claude. */
export function oldPersonRule(header: string): boolean {
  const f = fold(header);
  return (
    f.split(/[^a-z0-9]+/).some((w) => OLD_PERSON_WORDS.has(w)) ||
    OLD_PERSON_PHRASES.some((p) => f.includes(p))
  );
}

/** Draft: the long phrases looked for inside each glued word. It misses a phrase cut by one space. */
export function longPhrasesRule(header: string): boolean {
  const long = PHRASES.filter((p) => p.length > 6).map(glued);
  return (
    oldRule(header) ||
    words(header)
      .split(" ")
      .some((w) => long.some((p) => w.includes(p)))
  );
}

/** Draft: every space taken out of the header. It holds «Chủ nhận» for «chủ nhà». */
export function spacesOutRule(header: string): boolean {
  return PHRASES.some((p) => glued(words(header)).includes(glued(p)));
}

/** Draft: a digit read as a space. It holds «Lô số 1 · DT», a living area, for «số đt». */
export function digitsAsSpacesRule(header: string): boolean {
  const bare = words(header).replace(/[0-9 ]+/g, " ");
  return PHRASES.some((p) => ` ${bare} `.includes(` ${p} `));
}

/** Draft: an upper heading with the word «chu» anywhere. It holds «Ghi chú · Tên». */
export function chuAnywhereRule(header: string): boolean {
  const [upper = "", lower = ""] = header.split(" · ");
  return / chu (?!dau tu)/.test(` ${words(upper)} `) && ["ten", "so"].includes(words(lower));
}

const SYLLABLE =
  "(?:ngh|ng|nh|gh|gi|kh|ph|qu|th|tr|ch|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?";
/** Draft: the split into syllables as one nested repeat. Its time grows exponentially with the letters. */
export const NESTED_SPLIT = new RegExp(`^(?:sdt|dt|stk|cn$|${SYLLABLE})+$`);
