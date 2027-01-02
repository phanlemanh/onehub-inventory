// Public, browser-safe API of the imports module (row 11, nhap-excel): reading a file, the marks of every cell and the
// questions. Server code goes in ./server.ts.
export * from "./csv";
export * from "./read-file";
export * from "./targets";
export * from "./mark";
export { heldGroups, heldQuestions, isHeld, willCreate, type HeldSign } from "./held-columns";
export * from "./table";
export * from "./learned";
export * from "./shape";
export * from "./suggestion";
export * from "./file-context";
export * from "./group-rows";
export * from "./supplement";
// The one redaction rule of the product: row ZL-6 masks an owner's reply with it before a reading.
export { NUMBER_GAP, REDACT_MARKS, redactText } from "./redact";
