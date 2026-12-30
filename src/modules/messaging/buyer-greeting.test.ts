import { describe, expect, it } from "vitest";

import { LABELS } from "@/generated/labels";

import { buyerGreeting } from "./buyer-greeting";

/** The most one invitation carries. */
const MOST = 150;
/** A brokerage whose own name begins with the word for a brokerage. */
const NAMED = `${LABELS.Company.pref} [Tên]`;
const nameOf = (length: number) => "[Tên sàn] ".repeat(20).slice(0, length - 1) + "x";
const FULL = " Em xin kết bạn để tiện gửi căn phù hợp cho anh chị ạ.";
const SHORT = " Em xin kết bạn để tiện gửi căn ạ.";

describe("the greeting that opens an invitation to a buyer", () => {
  it("is the sentence the owner approved, word for word", () => {
    expect(buyerGreeting("[Tên sàn]")).toBe(
      "Chào anh chị, em ở sàn [Tên sàn]. Em xin kết bạn để tiện gửi căn phù hợp cho anh chị ạ.",
    );
  });

  it.each([
    [10, FULL],
    [72, FULL],
    [73, SHORT],
    [91, SHORT],
    [92, SHORT],
  ])("a name of %i characters is kept whole", (length, rest) => {
    const name = nameOf(length);
    expect(name).toHaveLength(length);
    expect(buyerGreeting(name)).toBe(`Chào anh chị, em ở sàn ${name}.${rest}`);
  });

  it.each([93, 120, 200])("a name of %i characters is left out, never cut in half", (length) => {
    expect(buyerGreeting(nameOf(length))).toBe(`Chào anh chị.${SHORT}`);
  });

  it.each([1, 10, 72, 73, 92, 93, 120, 200])("a name of %i characters: not too long", (length) => {
    expect(buyerGreeting(nameOf(length)).length).toBeLessThanOrEqual(MOST);
  });

  it("does not say «sàn» twice", () => {
    expect(buyerGreeting(NAMED)).toBe(`Chào anh chị, em ở ${NAMED}.${FULL}`);
  });

  // The sentence is measured, not the name: without the word before it, a longer name still fits.
  it.each([
    [76, FULL],
    [77, SHORT],
    [96, SHORT],
  ])("a name of %i characters that begins with the word for a brokerage", (length, rest) => {
    const name = NAMED.padEnd(length, "x");
    expect(name).toHaveLength(length);
    expect(buyerGreeting(name)).toBe(`Chào anh chị, em ở ${name}.${rest}`);
  });

  it("such a name is left out from 97 characters on", () => {
    expect(buyerGreeting(NAMED.padEnd(97, "x"))).toBe(`Chào anh chị.${SHORT}`);
  });

  // The name is typed by people: spaces, line breaks and marks typed apart from their letters stay out of the sentence.
  it.each([
    ["spaces around it", "  [Tên sàn]  ", "sàn [Tên sàn]"],
    ["a line break in it", "[Tên\n sàn]", "sàn [Tên sàn]"],
    ["a space before the word for a brokerage", ` ${NAMED}`, NAMED],
    ["marks typed apart from their letters", NAMED.normalize("NFD"), NAMED],
  ])("a name with %s", (_, name, called) => {
    expect(buyerGreeting(name)).toBe(`Chào anh chị, em ở ${called}.${FULL}`);
  });

  it("a name of nothing but spaces is left out", () => {
    expect(buyerGreeting(" \n ")).toBe(`Chào anh chị.${FULL}`);
  });

  it("a name that only begins with the same letters keeps the word before it", () => {
    expect(buyerGreeting("Sàng [Tên]")).toBe(`Chào anh chị, em ở sàn Sàng [Tên].${FULL}`);
  });
});
