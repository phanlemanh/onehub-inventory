// The rule of the row's first round (commit 2ca71057d), copied word for word from src/modules/imports/targets.ts, but for
// what speaks of other people's columns: what it dropped and a later rule lets in must be written down, as in luat-vong-2.ts.
import { fold } from "@/modules/company-config";

/**
 * Headers of the owner's name or a phone: those go on the unit's record (row 11b), never into this import (Hỏi-12). A
 * header is read by its folded words: any phrase below as whole words anywhere in it, so «SĐT chủ nhà», «Họ tên chủ nhà»,
 * «Số ĐT», «Phone» are caught while «DT» (living area) and «Ghi chú» are not.
 */
const OWNER_PHRASES = [
  // phones and other ways to reach a person
  "sdt",
  "so dt",
  "dt chu",
  "dt cn",
  "dien thoai",
  "phone",
  "tel",
  "mobile",
  "zalo",
  "lien he",
  "lien lac",
  // the owner by name
  "chu nha",
  "ten chu",
  "so chu",
  "chu can",
  "chu so huu",
].map(fold);

/** Whole headers that name a person on their own («Tên», «Họ tên»): not as words inside a longer header. */
const OWNER_WHOLE = new Set(["ten", "ho ten", "ho va ten"]);

/** Whether a folded header names the owner or a phone (see OWNER_PHRASES). */
function isOwnerFolded(folded: string): boolean {
  const bare = folded.replace(/[^a-z0-9]+/g, " ").trim();
  if (OWNER_WHOLE.has(bare)) return true;
  const padded = ` ${bare} `;
  return OWNER_PHRASES.some((p) => padded.includes(` ${p} `));
}

// What a header may hold that nobody sees: the characters Unicode calls ignorable, format or control, by their class and
// never by a list; a tab and a line break stay, they part two words.
const UNSEEN = /(?![\t\n\r])[\p{DI}\p{Cf}\p{Cc}]/gu;
/** Excel writes a character its XML cannot hold as its code: «_x000D_» is a carriage return. */
const EXCEL_CODE = /_x([0-9a-f]{4})_/gi;

/** A header as a person reads it: compatible forms and Excel's codes read, what nobody sees dropped, «Ð» read as «Đ». */
function cleanHeader(header: string): string {
  return header
    .normalize("NFKC")
    .replace(EXCEL_CODE, (_, code: string) => String.fromCharCode(parseInt(code, 16)))
    .replace(UNSEEN, "")
    .replace(/[Ðð]/g, "đ");
}

/** The words of a header, folded, one space apart. A run of digits is the word «#»: a wall no phrase crosses. */
const wordsOf = (header: string) =>
  fold(header)
    .replace(/[0-9]+/g, " # ")
    .replace(/[^a-z#]+/g, " ")
    .trim();
const lettersOf = (words: string) => words.replace(/[ #]/g, "");

// Phrases no ordinary word holds, found anywhere, with their spaces or without.
const ANYWHERE = /dien ?thoai|chu ?so ?huu|phone|mobile|zalo/;
// Phrases an ordinary header may hold by chance once its spaces are gone («Chủ nhận», «HSDT», «Liền hẻm»): each counts
// only where the letters glued to it are whole pieces of their own.
const bounded = (phrases: readonly string[]) =>
  phrases.map((phrase) => ({
    find: new RegExp(`(?=(${phrase.replaceAll(" ", " ?")}))`, "g"),
    // «Emailliên hệ»: what stands before these two is often no Vietnamese word.
    anyLeft: phrase.startsWith("lien "),
  }));
const BOUNDED = bounded([
  ...["chu nha", "ten chu", "so chu", "dt chu", "chu can", "so dt", "dt cn", "sdt"],
  ...["lien he", "lien lac"],
]);
// The same phrases typed letter by letter: «S.Đ.T», «C h ủ n h à».
const SPELLED =
  /(?:^| )(?:s d t|c h u n h a|d i e n t h o a i|t e n c h u|s o c h u|c h u c a n|l i e n h e)(?: |$)/;
// «Tel» on its own, after «số» or before «chủ»; never inside «Hotel». Read before folding: «Giá thực tếL1» holds «tếL».
const TEL = /(?:^|[^\p{L}]|(?:^|[^\p{L}])[sS][oOốỐ])(?:tel|Tel|TEL)(?=$|[^\p{L}]|[cC][hH])/u;

const SYLLABLE =
  "(?:ngh|ng|nh|gh|gi|kh|ph|qu|th|tr|ch|[bcdghklmnpqrstvx])?[aeiouy]{1,3}(?:ch|ng|nh|[cmnpt])?";
const PIECE = new RegExp(`^(?:sdt|dt|stk|${SYLLABLE})$`);
const LONGEST_PIECE = 9;
const VOWEL = /[aeiouy]/;

/**
 * Where a glued word can be cut so that the letters on one side are whole pieces: Vietnamese syllables, «sđt», «đt»,
 * «stk», or «cn» at the end. `before(i)` speaks of the first i letters, `after(i)` of the letters from i on, whose first
 * piece must open with a consonant («Số chưa bán» is not «số chủ» and «a»). One pass each way, whatever the length: the
 * same split as one nested expression held the server for 95 seconds on a header of 119 letters.
 */
function cutsOf(word: string) {
  const n = word.length;
  const endsInCn = (i: number) => i >= 2 && word.slice(i - 2, i) === "cn";
  const left = [true];
  for (let i = 1; i <= n; i += 1) {
    left[i] = false;
    for (let j = Math.max(0, i - LONGEST_PIECE); j < i && !left[i]; j += 1)
      left[i] = left[j]! && PIECE.test(word.slice(j, i));
  }
  const right: boolean[] = [];
  right[n] = true;
  for (let i = n - 1; i >= 0; i -= 1) {
    right[i] = i === n - 2 && endsInCn(n);
    for (let j = i + 1; j <= Math.min(n, i + LONGEST_PIECE) && !right[i]; j += 1)
      right[i] = right[j]! && PIECE.test(word.slice(i, j));
  }
  return {
    before: (i: number) => left[i]! || (endsInCn(i) && left[i - 2]!),
    after: (i: number) => right[i]! && !VOWEL.test(word[i] ?? ""),
  };
}

/** Whether one of the bounded phrases stands in the words, each glued side of it made of whole pieces. */
function hasBoundedPhrase(words: string): boolean {
  const list = words.split(" ");
  // For every place of the text: the word it is in, and where that word starts.
  const wordAt: number[] = [];
  const startAt: number[] = [];
  let start = 0;
  list.forEach((word, k) => {
    startAt.push(start);
    for (let i = 0; i <= word.length; i += 1) wordAt[start + i] = k;
    start += word.length + 1;
  });
  const cuts = new Map<number, ReturnType<typeof cutsOf>>();
  const cutsAt = (k: number) => {
    const known = cuts.get(k) ?? cutsOf(list[k]!);
    cuts.set(k, known);
    return known;
  };
  return BOUNDED.some(({ find, anyLeft }) => {
    for (const match of words.matchAll(find)) {
      const [from, to] = [match.index, match.index + match[1]!.length];
      const [first, last] = [wordAt[from]!, wordAt[to]!];
      const [left, right] = [from - startAt[first]!, to - startAt[last]!];
      const leftWhole = left === 0 || anyLeft || cutsAt(first).before(left);
      if (leftWhole && (right === list[last]!.length || cutsAt(last).after(right))) return true;
    }
    return false;
  });
}

const OWNER_WHOLE_GLUED = new Set([...OWNER_WHOLE].map(lettersOf));

// A merged heading that names the owner, matched whole: «Chủ đầu tư» (the developer) and «Ghi chú» also hold «chu».
const OWNER_HEADING =
  /^(?:(?:thong ?tin|tt) ?(?:cua ?|ve ?)?)?chu(?: ?(?:ho|dat|cu|moi|dai ?dien))?$/;
/** Columns that name a person only under such a heading: «Số» or «ĐT» on its own is a number or an area. */
const UNDER_OWNER_HEADING = new Set([
  ...OWNER_WHOLE_GLUED,
  ...["ho", "so", "dt", "didong", "somay", "tendt", "hotendt"],
]);

/** Whether a two-level header («Nhóm · Cột», as headersAt joins it) is a person's column under the owner's heading. */
function isUnderOwnerHeading(header: string): boolean {
  const at = header.lastIndexOf(" · ");
  if (at < 0) return false;
  const heading = wordsOf(header.slice(0, at)).replace(/[ #]+/g, " ").trim();
  return (
    OWNER_HEADING.test(heading) && UNDER_OWNER_HEADING.has(lettersOf(wordsOf(header.slice(at))))
  );
}

/**
 * Whether a header, as typed, names the owner or a way to reach them (AC-7 of nap-tep-ghep-cot-theo-chuan): the rule
 * above on the header as it is, then on the header as a person reads it, however its words are glued or spelled.
 */
export function roundOneRule(header: string): boolean {
  if (isOwnerFolded(fold(header))) return true;
  const clean = cleanHeader(header);
  if (isOwnerFolded(fold(clean))) return true;
  const words = wordsOf(clean);
  return (
    OWNER_WHOLE_GLUED.has(lettersOf(words)) ||
    ANYWHERE.test(words) ||
    SPELLED.test(words) ||
    TEL.test(clean) ||
    hasBoundedPhrase(words) ||
    isUnderOwnerHeading(clean)
  );
}
