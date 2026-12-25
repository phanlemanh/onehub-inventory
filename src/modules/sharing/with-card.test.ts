// Row ZL-7 (_acceptance/the-can-va-anh-chu-gui AC-1, AC-2): the words a person typed and the card of a unit go out as one
// message, with one blank line between them.
import { describe, expect, it } from "vitest";

import { withCard } from "./with-card";

const CARD = "Căn hộ · 2 phòng ngủ\nGiá chào 3,2 tỷ";

describe("words and card in one message", () => {
  it.each([
    ["words", "Em gửi anh căn này", `Em gửi anh căn này\n\n${CARD}`],
    ["words on two lines", "Chào anh,\nem gửi căn", `Chào anh,\nem gửi căn\n\n${CARD}`],
    ["words that end in line breaks", "Em gửi anh\n\n\n", `Em gửi anh\n\n${CARD}`],
    ["words with spaces around", "  Em gửi anh \t", `Em gửi anh\n\n${CARD}`],
    ["no words", "", CARD],
    ["spaces only", "  \n \t ", CARD],
  ])("%s", (_what, words, message) => {
    expect(withCard(words, CARD)).toBe(message);
  });
});
