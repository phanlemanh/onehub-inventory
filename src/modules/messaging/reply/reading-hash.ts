// What the measure of row ZL-6 vouches for: the system words and every file that decides what is sent, what is read
// and what is offered. READING_HASH is written by `npx tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts --write` and a test
// holds it against the files; after any change here reading stays shut until it is measured again.

/** Paths from the root of the repository, by name: a new file of the reading has to be added here by hand. */
export const READING_FILES: readonly string[] = [
  // Which lines are the owner's at all: the door in the code, and the question the database answers past its own rules.
  "db/migrations/086_moi_dong_deu_cua_chu_nha.sql",
  "src/ai/owner-reply.ts",
  "src/modules/imports/unicode-numerals.ts",
  "src/modules/listings/edit-rules.ts",
  "src/modules/listings/price-in-text.ts",
  "src/modules/messaging/reply/access-code.ts",
  "src/modules/messaging/reply/ask.ts",
  "src/modules/messaging/reply/burst.ts",
  "src/modules/messaging/reply/judge.ts",
  "src/modules/messaging/reply/look-alike.ts",
  "src/modules/messaging/reply/outgoing.ts",
  "src/modules/messaging/reply/owner-lines.ts",
  "src/modules/messaging/reply/reading.ts",
];

/** Single functions of files that otherwise have nothing to do with reading. */
export const READING_PARTS: readonly { file: string; name: string }[] = [
  { file: "src/modules/company-config/rules.ts", name: "fold" },
  // Which lines are read, and which names are hidden in them.
  { file: "src/modules/messaging/reply/store.ts", name: "readLines" },
  { file: "src/modules/messaging/reply/store.ts", name: "namesFor" },
  // Where what is read begins, and that it is kept of every reading.
  { file: "src/modules/messaging/reply/store.ts", name: "readFrom" },
  { file: "src/modules/messaging/reply/store.ts", name: "linesOfReading" },
  { file: "src/modules/messaging/reply/store.ts", name: "isReadFrom" },
  { file: "src/modules/messaging/reply/store.ts", name: "lostALine" },
  { file: "src/modules/messaging/reply/store.ts", name: "claim" },
  // What of them is put into the request, and that nothing else is.
  { file: "src/modules/messaging/reply/store.ts", name: "readTurn" },
  { file: "src/modules/messaging/reply/store.ts", name: "openReply" },
];

/**
 * One function of a file other rows change too, with everything of that file that shares a name with it, however far
 * (`connected` in bam.ts). The masking rule stands beside the reading of a column header, which no reply goes through.
 */
export const READING_ROOTS: readonly { file: string; name: string }[] = [
  { file: "src/modules/imports/redact.ts", name: "redactText" },
];

/** Files the reading passes through that decide nothing of it, each with why. */
export const NOT_READING: Readonly<Record<string, string>> = {
  "src/ai/llm.ts": "the client and the name of the model; the model is a part of the mark itself",
};

export const READING_HASH = {
  words: "bb5d0437b0732fde7c9df58e47d05f7bc1e705d07957e5143e54b5f1ef2a59c2",
  code: "d749bbed56d4c41b44d24dad134e4a2ab991dcf0b127b0bd24a92fd80c4a9e69",
} as const;
