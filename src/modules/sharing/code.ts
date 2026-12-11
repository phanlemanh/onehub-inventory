// The code in a share link (roadmap row 16, _acceptance/gui-link, E9): 16 bytes from crypto.randomBytes written as 22
// base64url characters. Never derived from an id or a time, so a link cannot be guessed from another (rule
// code-is-random of ontology/entities/ShareLink.yaml). Server only: the write door makes the code.
import { randomBytes } from "node:crypto";

import { SHARE_CODE_PATTERN } from "./send";

/** A new link code: 16 random bytes, 22 characters. `random` is for tests only. */
export function newShareCode(random: (n: number) => Buffer = randomBytes): string {
  const bytes = random(16);
  if (bytes.length !== 16) throw new Error(`newShareCode: cần 16 byte, nhận ${bytes.length}`);
  const code = bytes.toString("base64url");
  if (!SHARE_CODE_PATTERN.test(code)) throw new Error("newShareCode: mã sai dạng");
  return code;
}
