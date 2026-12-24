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
  "src/modules/messaging/reply/burst.ts",
  "src/modules/messaging/reply/judge.ts",
  "src/modules/messaging/reply/outgoing.ts",
  "src/modules/messaging/reply/reading.ts",
];

/** Single functions of files that otherwise have nothing to do with reading. */
export const READING_PARTS: readonly { file: string; name: string }[] = [
  { file: "src/modules/company-config/rules.ts", name: "fold" },
];

/** Files the reading passes through that decide nothing of it, each with why. */
export const NOT_READING: Readonly<Record<string, string>> = {
  "src/ai/llm.ts": "the client and the name of the model; the model is a part of the mark itself",
  "src/modules/messaging/reply/ask.ts": "sends the request, counts tokens, times out",
};

export const READING_HASH = {
  words: "3d9c7611b2f4b5138ffbb6b678f0cf0baab17594ad885e8c34c8397847b8086f",
  code: "e26652ca485360a652a67fd30738e5fce3090a0de80a3211fd5e8afb365a0904",
} as const;
