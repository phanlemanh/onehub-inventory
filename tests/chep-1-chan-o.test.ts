// Row chep-1-o-gui-khach (decision 0117): a text built for a customer never carries a way to reach a person. A field that
// holds a phone, a run of nine digits or more, or a mail address is left out whole, and named for the person who sends.
// Each case asks the text itself, so it is red on a code that lets the field out and names the field that did.
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { PUBLIC_UNIT_WORDS } from "@/app/(app)/public-unit-words";
import type { Listing } from "@/generated/ontology";
import { sampleCatalog } from "@/modules/catalog";
import type { CatalogAttributes } from "@/modules/listings";
import { publicUnit, publicUnitText } from "@/modules/sharing";
import { publicParts } from "@/modules/sharing/public-unit";

const CLEAN = {
  propertySubType: "Condominium",
  bedroomsTotal: 2,
  buildingName: "S1",
  subdivisionName: "[MAU] Khu",
  livingArea: 68.5,
  directionFaces: "Đông Nam",
  furnished: "Partially",
  floor: "15A",
  listPrice: 3_200_000_000,
};
const unit = (own: object) => ({ ...CLEAN, ...own }) as unknown as Listing;
const textOf = (own: object, catalog?: CatalogAttributes) =>
  publicUnitText(publicUnit(unit(own), catalog), PUBLIC_UNIT_WORDS);

/** The digits of a text with everything that may stand between two of them taken out, its own price left aside. */
const digitsOf = (text: string) =>
  text
    .normalize("NFKC")
    .split("\n")
    .filter((line) => !line.startsWith(PUBLIC_UNIT_WORDS.price))
    .join("\n")
    .replace(/[^\d\n]/g, "");
/** The sample number is 0900 000 012; without its 0 or behind +84 its nine last digits stay. */
const reaches = (text: string) => digitsOf(text).includes("900000012") || text.includes("@");

/** Ways people type one sample number, and two mails. */
const SPELLINGS = [
  "0900000012",
  "0900 000 012",
  "0900.000.012",
  "0900-000-012",
  "0900  000  012",
  "0900\u00a0000\u00a0012",
  "090 000 0012",
  "09 0000 0012",
  "0 9 0 0 0 0 0 0 1 2",
  "0900/000/012",
  "0900_000_012",
  "(090) 000 0012",
  "900000012",
  "900.000.012",
  "84900000012",
  "+84900000012",
  "+84 900 000 012",
  "(+84) 900 000 012",
  "0084900000012",
  "０９００００００１２",
  "0900–000–012",
  "mau@example.com",
  "MAU.Hai@example.com.vn",
];
/** What may stand before and after the number: nothing, a building, a name with and without a sign between. */
const BEFORE = [
  "",
  "S1 ",
  "chị Mẫu",
  "chị Mẫu ",
  "Nguyễn Mẫu",
  "Nguyễn Mẫu-",
  "Nguyễn Mẫu ",
  "NGUYỄN MẪU",
  "C. Mẫu/",
  "S1, chị Mẫu:",
  "Lê Mẫu_",
  "Hồ Thử.",
];
const AFTER = ["", " Thử", "Thử", "-Thử", ".Thử Mẫu"];
const GLUED = ["0900000012", "0900 000 012", "900000012", "+84900000012", "0900.000.012"];

const TEXT_FIELDS = [
  ["building", "buildingName"],
  ["project", "subdivisionName"],
  ["directionFaces", "directionFaces"],
] as const;
const NUMBER_FIELDS = [
  ["livingArea", "livingArea"],
  ["bedrooms", "bedroomsTotal"],
] as const;

describe("a field that holds a way to reach a person does not go out", () => {
  it("control: a clean unit shows every one of these fields", () => {
    const shown = publicUnit(unit({}));
    for (const [field] of [...TEXT_FIELDS, ...NUMBER_FIELDS])
      expect(shown[field], `the clean unit lost ${field}`).not.toBeNull();
    expect(reaches(textOf({}))).toBe(false);
  });

  describe.each(TEXT_FIELDS)("%s", (field, own) => {
    it.each(SPELLINGS)("written %j", (typed) => {
      for (const value of [typed, `S1, chị Mẫu ${typed}`]) {
        expect(
          reaches(textOf({ [own]: value })),
          `a way to reach a person went out: ${field}`,
        ).toBe(false);
        expect(
          publicUnit(unit({ [own]: value }))[field],
          `${field} was cut, not left out`,
        ).toBeNull();
      }
    });

    it("glued to a name on either side", () => {
      const out: string[] = [];
      for (const a of BEFORE)
        for (const number of GLUED)
          for (const b of AFTER)
            if (publicUnit(unit({ [own]: `${a}${number}${b}` }))[field] !== null)
              out.push(`${a}${number}${b}`);
      expect(out, `a way to reach a person went out: ${field}`).toEqual([]);
    });
  });

  it("after any letter that can open a name", () => {
    const capitals: string[] = [];
    for (let code = 0x41; code <= 0x1ffff; code += 1) {
      const letter = String.fromCodePoint(code);
      if (/[\p{Lu}\p{Lt}]/u.test(letter)) capitals.push(letter);
    }
    const kept = capitals.filter((letter) => /\p{Lu}/u.test(letter.toLowerCase()));
    expect(kept.length, "the sweep is not whole").toBeGreaterThan(400);
    const out = capitals.filter((letter) =>
      ["chị ", "a. ", "Nguyễn "].some(
        (before) =>
          publicUnit(unit({ buildingName: `S1 ${before}${letter}au0900000012` })).building !== null,
      ),
    );
    expect(out, "a way to reach a person went out after a letter").toEqual([]);
  });

  it("with any sign inside", () => {
    const out: string[] = [];
    for (let code = 0x1; code <= 0xe01ef; code += 1) {
      // Surrogates are no characters, and planes 3 to 13 hold letters of Han and nothing.
      if ((code >= 0xd800 && code <= 0xdfff) || (code >= 0x20000 && code < 0xe0000)) continue;
      const sign = String.fromCodePoint(code);
      if (/\p{L}/u.test(sign) && /\p{Script=Latin}/u.test(sign.normalize("NFKC"))) continue;
      const typed = `S1 - 0900${sign}000${sign}012`;
      if (publicUnit(unit({ buildingName: typed })).building !== null) out.push(code.toString(16));
    }
    expect(out, "a way to reach a person went out with a sign inside").toEqual([]);
  });

  it.each([..."０𝟎𝟘𝟢𝟬𝟶٠۰०๐០໐₀⓪⓿"])("its digits written like %s", (zero) => {
    const first = zero.codePointAt(0)!;
    // ⓪ and ⓿ stand apart from the nine that follow them.
    const one = { "⓪": 0x2460, "⓿": 0x2776 }[zero] ?? first + 1;
    const typed = [..."0900000012"]
      .map((d) => (d === "0" ? zero : String.fromCodePoint(one + Number(d) - 1)))
      .join("");
    expect(
      publicUnit(unit({ buildingName: `S1 ${typed}` })).building,
      "a way to reach a person went out in other digits",
    ).toBeNull();
  });

  it("its digits written as Roman numerals", () => {
    expect(
      publicUnit(unit({ buildingName: "S1 0Ⅸ00 000 0ⅠⅡ" })).building,
      "a way to reach a person went out in numerals",
    ).toBeNull();
  });

  it.each(["mau＠example.com", "mau﹫example.com", "mau@example．com", "mаu@exаmple.com"])(
    "a mail address in other signs: %s",
    (typed) => {
      expect(
        publicUnit(unit({ buildingName: `S1 ${typed}` })).building,
        "a way to reach a person went out as a mail",
      ).toBeNull();
    },
  );

  // The limits the contract declares (Out of scope): a way of writing that starts to be caught leaves this list and the contract together.
  it.each([
    "0900 000 0l2",
    "0900 000 0I2",
    "0900x000x012",
    "〇九〇〇〇〇〇〇一二",
    "0九000000一二",
    "mau@example. com",
    "mau@example。com",
    "mauⓐexample.com",
  ])("declared limit, still goes out: %s", (typed) => {
    const parts = publicParts(unit({ buildingName: typed }));
    expect(parts.unit.building, "a declared limit is caught now: take it off the contract").toBe(
      typed,
    );
    expect(parts.heldBack).toEqual([]);
  });

  it.each(NUMBER_FIELDS)("%s: a number of nine digits", (field, own) => {
    for (const n of [900_000_012, 84_900_000_012])
      expect(
        publicUnit(unit({ [own]: n }))[field],
        `a way to reach a person went out: ${field}`,
      ).toBe(null);
  });

  it.each(NUMBER_FIELDS)("%s: the limit stands between eight digits and nine", (field, own) => {
    expect(publicUnit(unit({ [own]: 99_999_999 }))[field], "the limit moved").toBe(99_999_999);
    expect(publicUnit(unit({ [own]: 100_000_000 }))[field], "the limit moved").toBeNull();
  });

  it("a value the unit takes from the catalog is asked as well", () => {
    const own = { livingArea: undefined, bedroomsTotal: undefined, directionFaces: undefined };
    // Control: the unit does take these three from the catalog.
    const clean = { livingArea: 71.5, bedroomsTotal: 3, directionFaces: "Tây Bắc" };
    const taken = publicParts(unit(own), clean as unknown as CatalogAttributes);
    expect(taken.unit, "the catalog was not read").toMatchObject({
      livingArea: 71.5,
      bedrooms: 3,
      directionFaces: "Tây Bắc",
    });
    expect(taken.heldBack).toEqual([]);
    const catalog = {
      livingArea: 900_000_012,
      bedroomsTotal: 900_000_012,
      directionFaces: "Đông 0900000012",
    } as unknown as CatalogAttributes;
    expect(reaches(textOf(own, catalog)), "a way to reach a person went out of the catalog").toBe(
      false,
    );
    const { heldBack } = publicParts(unit(own), catalog);
    expect([...heldBack].sort()).toEqual(["bedrooms", "directionFaces", "livingArea"]);
  });

  it("the price goes out as it is, though it has nine digits", () => {
    expect(publicUnit(unit({ listPrice: 900_000_012 })).price, "the price was held back").toBe(
      900_000_012,
    );
  });
});

describe("the fields left out are named, and only named", () => {
  it("names each one in the order of the list, and keeps the rest", () => {
    const typed = { buildingName: "S1, chị Mẫu 0900 000 012", livingArea: 900_000_012 };
    const parts = publicParts(unit(typed));
    expect(parts.heldBack, "the field left out is not named").toEqual(["building", "livingArea"]);
    expect(parts.unit).toEqual({ ...publicUnit(unit({})), building: null, livingArea: null });
    expect(JSON.stringify(parts), "what the field held went along with its name").not.toMatch(
      /Mẫu|0900|900000012/,
    );
  });

  it("names nothing on a clean unit, nor for a field that is empty", () => {
    expect(publicParts(unit({})).heldBack).toEqual([]);
    expect(publicParts({ listPrice: 1 } as unknown as Listing).heldBack).toEqual([]);
  });
});

describe("a real name is not taken for a way to reach a person", () => {
  /** Every name of a building or a project in the sample catalog and in the repository's own data files. */
  const names = () => {
    const found = new Set<string>();
    const catalog = sampleCatalog() as unknown as Record<string, Record<string, unknown>[]>;
    for (const b of catalog["buildings"] ?? []) found.add(String(b["buildingName"]));
    for (const s of catalog["subdivisions"] ?? []) found.add(String(s["name"]));
    const files = execFileSync("git", ["ls-files", "-z", "db", "docs", "tests/fixtures"], {
      encoding: "utf8",
    })
      .split("\0")
      .filter((f) => /vnre|du-an|danh-muc/i.test(f) && f.endsWith(".json"));
    for (const f of files)
      for (const m of readFileSync(f, "utf8").matchAll(
        /"(?:name|ten|buildingName|project|subdivisionName)"\s*:\s*"([^"]{2,200})"/g,
      ))
        found.add(m[1]!);
    return [...found];
  };
  const HARD = [
    "Hồ Gươm Plaza",
    "Toà 24-26 Lê Mẫu 2025",
    "S1.01, S1.02, S1.03",
    "[MAU] Park 1",
    "S2.05",
    "Lô 12-13-14-15 TT5",
  ];
  it("every name of the repository, and the hard ones, goes out as it is", () => {
    const all = [...names(), ...HARD];
    expect(all.length, "too few names to say anything").toBeGreaterThan(50);
    const lost = all.filter(
      (name) =>
        publicUnit(unit({ buildingName: name })).building !== name.trim() ||
        publicUnit(unit({ subdivisionName: name })).project !== name.trim(),
    );
    expect(lost, "a real name was held back").toEqual([]);
  });
});

describe("one road to a customer", () => {
  /** Who writes the text of a unit, and who asks the copy door for it. The sample page of what was sent sends nothing. */
  const WRITES = ["src/modules/sharing/customer-copy.ts"];
  const ASKS = [
    "src/app/(app)/inventory-send-input.ts",
    "src/app/(app)/sent/page.tsx",
    "src/modules/messaging/send-units.ts",
    "src/modules/sharing/unit-card.ts",
  ];
  const NOT_A_ROAD = new Set([
    "src/modules/sharing/public-unit.ts",
    "src/modules/sharing/customer-copy.ts",
    "src/modules/sharing/index.ts",
  ]);
  /** Every file that copies, shares or hands a text to the Zalo service. What a person wrote by themselves goes these ways too. */
  const SENDS = [
    "src/components/reui/data-grid/data-grid-cell-selection.tsx",
    "src/lib/share/index.ts",
    "src/modules/listings/ui/copy-link.tsx",
    "src/modules/messaging/ask-store.ts",
    "src/modules/messaging/card-store.ts",
    "src/modules/messaging/conversation-store.ts",
    "src/modules/messaging/people-http.ts",
    "src/modules/messaging/send-units.ts",
    "src/modules/messaging/server.ts",
    "src/modules/messaging/tasks.ts",
  ];
  type Source = readonly [file: string, text: string];
  const roads = (sources: readonly Source[]) =>
    sources.flatMap(([file, text]) => [
      // Any mention counts, not only a call: a builder handed on under another name is a road as well.
      ...(!NOT_A_ROAD.has(file) && /\b(publicUnitText|publicUnit|publicParts)\b/.test(text)
        ? [`${file} writes the text of a unit by itself`]
        : []),
      ...(!ASKS.includes(file) && !NOT_A_ROAD.has(file) && /\bcustomerCopies\b/.test(text)
        ? [`${file} is a send nobody listed`]
        : []),
      ...(!SENDS.includes(file) &&
      /\bclipboard\??\.writeText\b|\bnavigator\.share\b|\bplace(Message|Task)\b/.test(text)
        ? [`${file} hands a text out and nobody looked at it`]
        : []),
    ]);
  const product = (): Source[] =>
    readdirSync("src", { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f))
      .map((f) => [join("src", f), readFileSync(join("src", f), "utf8")]);

  it("every text of a unit is written by the copy door, and every send that asks it is listed", () => {
    const sources = product();
    expect(roads(sources), "a road around the guard").toEqual([]);
    for (const file of [...WRITES, ...ASKS])
      expect(
        sources.find(([name]) => name === file)?.[1],
        `${file} is listed and asks nothing`,
      ).toMatch(/\bcustomerCopies\b/);
  });

  it("a new road is found, and its file is named", () => {
    const file = "src/modules/messaging/new-send.ts";
    // Among the real files, as it would stand in the product.
    expect(roads([...product(), [file, "const t = publicUnitText(unit, words);"]])).toEqual([
      `${file} writes the text of a unit by itself`,
    ]);
    expect(roads([[file, 'import { publicUnit as read } from "@/modules/sharing";']])).toEqual([
      `${file} writes the text of a unit by itself`,
    ]);
    expect(
      roads([[file, "await placeTask(client, { text: `${listing.buildingName}` });"]]),
    ).toEqual([`${file} hands a text out and nobody looked at it`]);
    expect(roads([[file, "customerCopies([l], words)[0]"]])).toEqual([
      `${file} is a send nobody listed`,
    ]);
  });
});

describe("one road to the rule", () => {
  const SHARING = "src/modules/sharing";
  it("one file of the sharing module asks the redaction rule, and through one function", () => {
    const asks = readdirSync(SHARING, { recursive: true, encoding: "utf8" })
      .filter((f) => /\.tsx?$/.test(f) && !/\.(test|spec)\.tsx?$/.test(f))
      .filter((f) =>
        /\bredact(Text|Cell)\b|\bREDACT_MARKS\b/.test(readFileSync(join(SHARING, f), "utf8")),
      );
    expect(asks, "a second road to the redaction rule").toEqual(["contact-check.ts"]);
  });
});
