// What the measure of row ZL-6 vouches for: the system words and every file that decides what is sent, what is read
// and what is offered. READING_HASH is written by `npx tsx evals/tra-loi-thanh-ket-qua-goi/bam.ts --write` and a test
// holds it against the files; after any change here reading stays shut until it is measured again.

/** Paths from the root of the repository, by name: a new file of the reading has to be added here by hand. */
export const READING_FILES: readonly string[] = [
  "src/ai/owner-reply.ts",
  "src/modules/imports/redact.ts",
  "src/modules/imports/unicode-numerals.ts",
  "src/modules/listings/edit-rules.ts",
  "src/modules/listings/price-in-text.ts",
  "src/modules/messaging/reply/access-code.ts",
  "src/modules/messaging/reply/ask.ts",
  "src/modules/messaging/reply/burst.ts",
  "src/modules/messaging/reply/judge.ts",
  "src/modules/messaging/reply/look-alike.ts",
  "src/modules/messaging/reply/outgoing.ts",
  "src/modules/messaging/reply/reading.ts",
];

/** Single functions of files that otherwise have nothing to do with reading. */
export const READING_PARTS: readonly { file: string; name: string }[] = [
  { file: "src/modules/company-config/rules.ts", name: "fold" },
  // Which lines are read, and which names are hidden in them.
  { file: "src/modules/messaging/reply/store.ts", name: "readLines" },
  { file: "src/modules/messaging/reply/store.ts", name: "namesFor" },
  // What of them is put into the request, and that nothing else is.
  { file: "src/modules/messaging/reply/store.ts", name: "readTurn" },
  { file: "src/modules/messaging/reply/store.ts", name: "openReply" },
  { file: "src/modules/contacts/briefs.ts", name: "readMemberNames" },
  { file: "src/modules/listings/reply-units.ts", name: "readUnitPeople" },
];

/** Files the reading passes through that decide nothing of it, each with why. */
export const NOT_READING: Readonly<Record<string, string>> = {
  "src/ai/llm.ts": "the client and the name of the model; the model is a part of the mark itself",
};

export const READING_HASH = {
  words: "bb5d0437b0732fde7c9df58e47d05f7bc1e705d07957e5143e54b5f1ef2a59c2",
  code: "bfae0665ac4d6314764540ce145edc8b9cf0a7b8da6abb80c7d8f3ed0fc58b3d",
} as const;
