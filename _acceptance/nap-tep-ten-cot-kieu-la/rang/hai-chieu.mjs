// The red direction of each measure: one way of breaking the rule at a time, and the words the measure must then throw.
const FORMS = "src/modules/imports/odd-forms.ts";
const SEND = "src/modules/imports/send-rule.ts";

/** name: the measure, the words it must throw, and the edits [file, from, to]. */
export const BREAKS = {
  "luat-cu": {
    of: "E1",
    says: "kieu-la: còn đi nguyên",
    edits: [[SEND, "const plain = plainForms(header);", "const plain = header;"]],
  },
  "bo-chu-lam-dau": {
    of: "E1",
    says: "kieu-la: còn đi nguyên",
    edits: [[FORMS, '.replace(EACH_UNREAD_SIGN, "·")', ""]],
  },
  "bo-chu-giong-so": {
    of: "E1",
    says: "kieu-la: còn đi nguyên",
    edits: [[FORMS, ".replace(EACH_FIGURE, plainFigure)", ""]],
  },
  "bo-email": {
    of: "E1",
    says: "kieu-la: còn đi nguyên",
    edits: [[FORMS, '`${who}@${(bracketed ?? signed ?? "").replace(EACH_DOT, ".")}`', "_"]],
  },
  "chi-so-lien-cach": {
    of: "E1",
    says: "kieu-tron: ",
    edits: [[FORMS, "const BETWEEN = `(?:[^\\\\p{L}\\\\p{N}]|[${SIGN_LETTER}])`;", 'const BETWEEN = "[ .-]";']],
  },
  "chi-nhan-di-dong": {
    of: "E1",
    says: "so-khac: còn đọc được",
    edits: [[FORMS, "if (figures < SHORTEST_ACCOUNT ||", "if (figures !== 10 ||"]],
  },
  "bo-chu-toan-kho": {
    of: "E1",
    says: "dia-chi-khac: còn đi",
    edits: [[FORMS, '.replace(STYLED, (character) => character.normalize("NFKC"))\n    .replace(NUMBER_RUN', ".replace(NUMBER_RUN"]],
  },
  "luon-lay-dang-doi": {
    of: "E2",
    says: "doi-chu: «",
    edits: [[SEND, 'return shownBy(read) < shownBy(typed.replace(BROKEN_MARK, "")) ? read : typed;', "return maskedHeader(plain);"]],
  },
  "chu-han-la-dau": {
    of: "E2",
    says: "doi-chu: «",
    edits: [[FORMS, '"\\\\p{Lm}\\\\u115F', '"\\\\p{Lm}\\\\p{Lo}\\\\u115F']],
  },
  "khong-giu-cho-cat": {
    of: "E3",
    says: "noi-long: «",
    edits: [[SEND, 'if (at < 0) return " ";', "if (at < 0) return stretch;"]],
  },
  "chu-sau-cho-cat": {
    of: "E3",
    says: "cho-cat: chữ sau chỗ cắt đi theo",
    edits: [[SEND, "const read = asTyped(maskedHeader(plain), typed);", "const read = maskedHeader(plain);"]],
  },
  "gui-chu-da-doi": {
    of: "E3",
    says: "de-doc-hon: đổi chữ đã gõ",
    edits: [[SEND, "(isShown(c) ? (letters.shift() ?? \"\") : c)", "c"]],
  },
  "de-ten-rong": {
    of: "E3",
    says: "ten-rong: ",
    edits: [
      [SEND, "if (i % 2 === 1) return stretch;", 'if (i % 2 === 1) return "";'],
      [SEND, 'return text === "" ? TEXT_MARK : text;', "return text;"],
    ],
  },
  "giu-mau-dau-che-do": {
    of: "E3",
    says: "cho-cat: mất phần chữ",
    edits: [[SEND, '.replace(BROKEN_MARK, "")\n    .split', ".split"]],
  },
  "tia-xong-de-mau-dau": {
    of: "E3",
    says: "cho-cat: mẩu email đi theo",
    edits: [[SEND, 'text = text.replace(BROKEN_MARK, "").trim();', ""]],
  },
  "dem-ca-ngoac-da-go": {
    of: "E3",
    says: "cho-cat: mất chữ đã gõ",
    edits: [[SEND, 'shownBy(typed.replace(BROKEN_MARK, ""))', "shownBy(typed)"]],
  },
  "o-trong-tep-di": {
    of: "E3",
    says: "o-trong-tep: ",
    edits: [[SEND, "out.add(known ? text.slice(0, EXAMPLE_LENGTH) : TEXT_MARK);", "out.add(raw);"]],
  },
  "chu-x-la-dau": {
    of: "E4",
    says: "da-khai: đổi",
    edits: [[FORMS, '"\\\\p{Lm}\\\\u115F', '"\\\\p{Lm}x\\\\u115F']],
  },
  // A rule that reads a long run again from each of its letters: about a second, never without end.
  "doc-lai-nhieu-lan": {
    of: "E5",
    says: "cham: ",
    edits: [[FORMS, ".replace(NUMBER_RUN, plainNumber)", '.replace(/О*О*x@/gu, "").replace(NUMBER_RUN, plainNumber)']],
  },
  "doc-cham": {
    of: "E5",
    says: "cham: ",
    edits: [
      [
        SEND,
        "const plain = plainForms(header);",
        "for (const stop = performance.now() + 1100; performance.now() < stop; );\n  const plain = plainForms(header);",
      ],
    ],
  },
};
