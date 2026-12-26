import { describe, expect, it } from "vitest";

import { CONTACTS_COPY } from "./contacts-copy";

describe("the words before two contacts become one", () => {
  // Merging cannot be undone, and since ZL-3 it also moves a conversation: two people made one would send an owner's
  // question to a stranger. So the dialog asks before anything is picked.
  it("asks whether the two are one person, and still says it cannot be undone", () => {
    const words = CONTACTS_COPY.merge.description("[Tên] A");
    expect(words).toMatch(/có phải (là )?một người không\?/);
    expect(words).toContain("[Tên] A");
    expect(words).toContain("không hoàn tác được");
  });
});
