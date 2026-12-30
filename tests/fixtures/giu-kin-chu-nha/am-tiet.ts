// The syllables of Vietnamese with their tones, built from an onset, a rime and a tone and not from a list of words.
// «hoà» and «hòa» are both here: sheets put the tone on either vowel.
const ONSETS = [
  ..."b c ch d đ g gh gi h k kh l m n ng ngh nh p ph qu r s t th tr v x".split(" "),
  "",
];
const RIMES = [
  ..."a ac ach ai am an ang anh ao ap at au ay ăc ăm ăn ăng ăp ăt âc âm ân âng âp ât âu ây".split(
    " ",
  ),
  ..."e ec em en eng eo ep et ê êch êm ên ênh êp êt êu i ia ich iêc iêm iên iêng iêp iêt iêu".split(
    " ",
  ),
  ..."im in inh ip it iu o oa oac oach oai oan oang oanh oat oay oăn oăng oc oe oi om on ong".split(
    " ",
  ),
  ..."op ot ô ôc ôi ôm ôn ông ôp ôt ơ ơi ơm ơn ơp ơt u ua uân uât uây uc uê ui um un ung uôc uôi".split(
    " ",
  ),
  ..."uôm uôn uông uôt up ut uy uya uych uyên uyêt uynh uyt ư ưa ưc ưi ưng ươc ươi ươm ươn ương".split(
    " ",
  ),
  ..."ươp ươt ưt ưu y yêm yên yêu oam oap oăc oăt oen oeo oet oong ooc uêch uênh uơ uyp uyu ươu yêt yêng".split(
    " ",
  ),
  ..."yt ych ynh".split(" "),
];
const TONES = ["", "\u0300", "\u0301", "\u0309", "\u0303", "\u0323"];
/** A syllable that ends in a stop takes only the acute or the dot below. */
const tonesOf = (rime: string) => (/(?:c|ch|p|t)$/.test(rime) ? ["\u0301", "\u0323"] : TONES);

/** The letters that may carry the tone: the marked vowel, else the last before a consonant, else either of two. */
function toneAt(rime: string): number[] {
  const marked = Math.max(...[..."ăâêôơư"].map((v) => rime.lastIndexOf(v)));
  if (marked >= 0) return [marked];
  const vowels = /^[aeiouy]+/.exec(rime)![0].length;
  if (vowels === 1 || vowels < rime.length) return [vowels - 1];
  if (vowels === 3) return [1];
  return /^(?:oa|oe|uy)$/.test(rime) ? [0, 1] : [0];
}

export const SYLLABLES: readonly string[] = [
  ...new Set(
    ONSETS.flatMap((onset) =>
      RIMES.flatMap((rime) =>
        tonesOf(rime).flatMap((tone) =>
          toneAt(rime).map((at) =>
            (onset + rime.slice(0, at + 1) + tone + rime.slice(at + 1)).normalize("NFC"),
          ),
        ),
      ),
    ),
  ),
];
