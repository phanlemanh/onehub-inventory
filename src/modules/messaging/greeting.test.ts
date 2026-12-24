// Row ZL-4 (so-co-zalo-va-ket-ban), AC-3: the greeting the box opens with, and what is wrong with one.
import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { greetingProblem, openingGreeting } from "./greeting";
import { LIMITS } from "./service-protocol";

/** The word for a brokerage, as many names begin with it: a source file never types a label itself. */
const SAN = LABELS.Company.pref;
const named = (n: number) => "A".repeat(n);

describe("openingGreeting", () => {
  it.each([
    [
      "a short name",
      "[Tên sàn]",
      "Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.",
    ],
    [
      "a name that begins with the word",
      `${SAN} [Tên]`,
      `Chào anh chị, em ở ${SAN} [Tên]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.`,
    ],
    [
      "the same word in capitals, and written with a separate tone mark",
      "SÀN [Tên]".normalize("NFD"),
      "Chào anh chị, em ở SÀN [Tên]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.",
    ],
    [
      "a name whose first word only starts with those letters",
      "Sàng [Tên]",
      "Chào anh chị, em ở sàn Sàng [Tên]. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.",
    ],
    [
      "72 characters, the longest that keeps the whole sentence",
      named(72),
      `Chào anh chị, em ở sàn ${named(72)}. Em xin kết bạn để tiện trao đổi về căn của anh chị ạ.`,
    ],
    [
      "73 characters: no longer about their unit",
      named(73),
      `Chào anh chị, em ở sàn ${named(73)}. Em xin kết bạn để tiện trao đổi ạ.`,
    ],
    [
      "91 characters, the longest name that is still said",
      named(91),
      `Chào anh chị, em ở sàn ${named(91)}. Em xin kết bạn để tiện trao đổi ạ.`,
    ],
    [
      "92 characters: the name goes as well",
      named(92),
      "Chào anh chị, em xin kết bạn để tiện trao đổi ạ.",
    ],
    ["120 characters", named(120), "Chào anh chị, em xin kết bạn để tiện trao đổi ạ."],
  ])("%s", (_case, company, text) => {
    expect(openingGreeting(company)).toBe(text);
  });

  it("no name gives a greeting the box would refuse, and none says the word twice", () => {
    for (let n = 1; n <= 200; n++)
      for (const company of [named(n), `${SAN} ${named(n)}`]) {
        const text = openingGreeting(company);
        expect(greetingProblem(text), `${company.length}: ${text}`).toBeNull();
        expect(text).not.toMatch(/sàn sàn/iu);
      }
  });
});

describe("greetingProblem", () => {
  it("blank: nothing, or only spaces and line breaks", () => {
    expect(greetingProblem("")).toBe("blank");
    expect(greetingProblem("   ")).toBe("blank");
    expect(greetingProblem(" \n\t ")).toBe("blank");
  });

  it("150 characters are fine, 151 are too long, counted with the spaces around them", () => {
    expect(LIMITS.greetingChars).toBe(150);
    expect(greetingProblem("a".repeat(150))).toBeNull();
    expect(greetingProblem("a".repeat(151))).toBe("long");
    expect(greetingProblem(` ${"a".repeat(149)} `)).toBe("long");
  });

  it("a symbol counts by its two halves", () => {
    expect(greetingProblem("🙂".repeat(75))).toBeNull();
    expect(greetingProblem("🙂".repeat(76))).toBe("long");
  });
});
