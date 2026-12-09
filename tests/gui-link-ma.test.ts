// Row 16 (gui-link) E9: the link code is 16 random bytes in 22 base64url characters, never derived from an id.
import { describe, expect, it } from "vitest";

import { SHARE_CODE_PATTERN } from "../src/modules/sharing";
import { newShareCode } from "../src/modules/sharing/code";

const decode = (code: string) => Buffer.from(code, "base64url");

/** What the measure says of a code maker: nothing when its codes are random-looking, else what is wrong. */
function judge(make: (i: number) => string): string[] {
  const codes = Array.from({ length: 1000 }, (_, i) => make(i));
  const problems: string[] = [];
  if (new Set(codes).size !== codes.length) problems.push("codes repeat");
  if (codes.some((c) => !SHARE_CODE_PATTERN.test(c))) problems.push("code outside the pattern");
  if (codes.some((c) => decode(c).length !== 16)) problems.push("code is not 16 bytes");
  // An id-derived maker gives codes that share a long prefix.
  const prefix = (a: string, b: string) => {
    const at = [...a].findIndex((ch, i) => ch !== b[i]);
    return at === -1 ? a.length : at;
  };
  if (codes.slice(1).filter((c, i) => prefix(c, codes[i]!) >= 8).length > 10)
    problems.push("code derived from the link id");
  return problems;
}

describe("newShareCode (E9)", () => {
  it("gives 1 000 distinct codes of 22 characters, each 16 bytes", () => {
    expect(judge(() => newShareCode())).toEqual([]);
  });

  it("a fixed random source gives a fixed code", () => {
    const zeros = () => Buffer.alloc(16);
    expect(newShareCode(zeros)).toBe("AAAAAAAAAAAAAAAAAAAAAA");
    const ff = () => Buffer.alloc(16, 255);
    expect(newShareCode(ff)).toBe("_____________________w");
    expect(decode(newShareCode(ff))).toEqual(Buffer.alloc(16, 255));
  });

  it("refuses a random source that does not give 16 bytes", () => {
    expect(() => newShareCode(() => Buffer.alloc(8))).toThrow("cần 16 byte");
  });

  it("break: a code derived from an id is named", () => {
    const fromId = (i: number) =>
      Buffer.from(`00000000-000${String(i).padStart(4, "0")}`)
        .toString("base64url")
        .slice(0, 22);
    expect(judge(fromId)).toContain("code derived from the link id");
  });
});
