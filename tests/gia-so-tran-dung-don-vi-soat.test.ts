// Row gia-so-tran-dung-don-vi, E1: the headers the independent review of 24/12 typed by hand, kept as fixed cases, and a
// word nobody listed put at every place of a header. The answers follow the contract, not the lists of the code.
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { read } from "./support/doc-gia";

const CASES = "tests/fixtures/nhap-excel/gia-so-tran/ca-soat-tieu-de.tsv";

describe("the headers of the independent review", () => {
  it("each cell reads as the criterion it follows says", () => {
    const [head, ...rows] = readFileSync(CASES, "utf8")
      .split("\n")
      .filter((l) => l !== "" && !l.startsWith("#"))
      .map((l) => l.split("\t"));
    const cells = head!.slice(2);
    let compared = 0;
    for (const [, header, ...answers] of rows)
      for (const [i, cell] of cells.entries()) {
        const [want, criterion] = answers[i]!.split(" ");
        compared += 1;
        expect.soft(read(header!, cell), `${criterion} broken: ${header} | ${cell}`).toBe(want);
      }
    expect(compared).toBe(406 * 9);
  });

  it("a sign for thousands that names a place or a count multiplies nothing", () => {
    for (const header of ["Giá lô K", "Giá căn K", "Giá (1.000 căn)", "Giá không (nghìn đồng)"])
      expect.soft(read(header, "4.650.000"), `multiplied by a name: ${header}`).toBe("hỏi");
    for (const cell of ["4.650,000", "4,650.000"])
      expect.soft(read("Giá (nghìn đồng)", cell), `multiplied by a guess: ${cell}`).toBe("hỏi");
  });
});

describe("a word nobody listed, at every place of the header", () => {
  const STRANGE = ["xyz", "ưu đãi", "đợt", "VIP", "Q3", "lạ hoắc"];
  /** The header with the word before it, between any two words of it, and after it. */
  const withWord = (header: string, word: string) => {
    const words = header.split(" ");
    return words.concat("").map((_, i) => words.toSpliced(i, 0, word).join(" "));
  };
  const places = (header: string) => STRANGE.flatMap((w) => withWord(header, w));

  it("a number in full is asked under any unit, and never multiplied (AC-1, AC-2, AC-4)", () => {
    for (const plain of ["Giá bán", "Giá bán (triệu)", "Giá bán (tỷ)", "Giá bán (nghìn đồng)"])
      for (const header of places(plain))
        for (const cell of ["4.650.000", "25.000.000"])
          expect.soft(read(header, cell), `a strange word let through: ${header}`).toBe("hỏi");
  });

  it("a price per square metre stays one (AC-3)", () => {
    for (const plain of ["Giá bán / m2", "Đơn giá bán", "Giá (triệu / m²)", "Giá mỗi mét vuông"])
      for (const header of places(plain).filter((h) => /m2|m²|Đơn giá|mét vuông/.test(h)))
        for (const cell of ["4.650.000", "232.500.000", "75 triệu"])
          expect.soft(read(header, cell), `a price per m² let through: ${header}`).toBe("m²");
  });

  it("a number past 100 million and a cell with its own unit read as before (AC-7)", () => {
    for (const plain of ["Giá bán", "Giá bán (triệu)", "Giá bán (tỷ)"])
      for (const header of places(plain))
        for (const [cell, want] of [
          ["232.500.000", "232.5tr"],
          ["4.650.000.000", "4.65ty"],
          ["75 triệu", "75tr"],
          ["4,65 tỷ", "4.65ty"],
        ] as const)
          expect.soft(read(header, cell), `asked beyond the promise: ${header}`).toBe(want);
  });
});
