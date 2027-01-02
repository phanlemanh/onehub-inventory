// Roadmap row 12 (them-can), a watch on one point of E1 that cannot be measured yet (ledger d-…-55, supervisor's
// order G-2911-129): «the customer page's data, built by the sharing module's redaction rule, does not carry the new
// listing». Today the sharing module has no function that builds customer-page data, so there is nothing to measure.
// This watch reads the sharing module's public doors (index.ts and server.ts) and stays green while they export
// nothing beyond the pinned list below. The day sharing exports something new, it turns red and says what to do: add
// the measure of E1's customer-page point, or, when the new export builds no customer-page data, pin it here.
// The ui door is left out: it draws screens, it builds no data.
import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { tempDir } from "./support/temp-dir";

const SHARING = join(__dirname, "..", "src", "modules", "sharing");

/**
 * The exports of the sharing module's index.ts and server.ts: none on 2026-11-29. Row 16 (gui-link) adds the send rules
 * and the share link doors; none of them builds customer-page data (that is row 17), so they are pinned here.
 */
const PINNED: readonly string[] = [
  "RECIPIENT_NAME_MAX",
  "SEND_MAX_LISTINGS",
  "SEND_MESSAGE_MAX",
  "SHARE_CODE_PATTERN",
  "createListShareLinksHandler",
  "createShareLinksHandlers",
  "mySentLinks",
  "shareLinkHandlers",
  "checkSendDraft",
  "defaultSendMessage",
  // The pick on Inventory before a send (row 16, pick.ts): which ticked units may go, never what a customer sees.
  "dropFromPick",
  "notSendableWhy",
  "readPick",
  "togglePick",
  "togglePickVisible",
  // Row 16a (chep-cho-khach). Four names build no unit data of their own, pinned: the floor band of a floor, the
  // list of public fields, and the cap and file names of photos the server already let out.
  "floorBand",
  "PUBLIC_UNIT_FIELDS",
  "SHARE_PHOTOS_MAX",
  "sharePhotoFiles",
  // Three names build what a customer reads. customerCopies is the one door screens call: it drops every unit that may
  // not go, «Chưa đủ để rao» included, before publicUnit and publicUnitText run. E1's customer-page point is measured
  // there: tests/chep-cho-khach-cua-chep.test.ts, «keeps only the units that may go, in the order given, each with the
  // rule's own text» and «gives nothing when no ticked unit may go».
  "customerCopies",
  "publicUnit",
  "publicUnitText",
  // Row 18b (sua-go-xoa-du-lieu): which listings the viewer can see were sent, for hiding «…» removal on the internal
  // unit record only. It answers listing ids, never customer-page data; «customer builders never read it» below holds it.
  "sentListingIds",
  // Row ZL-7 (the-can-va-anh-chu-gui): the card of one unit in a chat with its owner. unitCard gives the text of
  // customerCopies and nothing beside it, and refuses a unit that may not go, «Chưa đủ để rao» included; E1's point is
  // measured in src/modules/sharing/unit-card.test.ts, «is refused with the reason of «Gửi cho khách» for every unit
  // that may not go». withCard joins that text to the words a person typed and builds no unit data.
  "unitCard",
  "withCard",
  // Row ZL-8 (gui-can-qua-zalo-cua-san): the one text of a message to a buyer. It joins the person's words and the texts
  // customerCopies already gave, and reads no unit. Measured in tests/gui-can-zalo-chu.test.ts: «is the text «Chép tất
  // cả» copies…» and «is the SHA-256 of its bytes…»; the caps are plain numbers.
  "MAX_MESSAGE_CHARS",
  "MAX_UNITS_IN_MESSAGE",
  "messageDigest",
  "unitsMessage",
];

/** The files that build what a customer reads (customerCopies, publicUnit, publicUnitText, unitCard). */
const CUSTOMER_BUILDERS: readonly string[] = ["customer-copy.ts", "public-unit.ts", "unit-card.ts"];

/** The sharing file that reads which listings were sent (row 18b). */
const SENT_READ = "sent-listings.ts";

/** Internal-only reads the customer builders may never reach (invariant 3: internal data never reaches the customer page). */
const INTERNAL_ONLY = /\bsentListingIds\b|\breadSentListingIds\b|["']\.\/sent-listings["']/;

/** The customer builders, and every sharing file they import, that read an internal-only door. */
function customerReadsInternal(dir: string): string[] {
  const seen = new Set<string>();
  const hits: string[] = [];
  const visit = (name: string) => {
    const file = join(dir, name);
    // The read's own file is where the internal ids live: a builder that imports it is named, not the file itself.
    if (name === SENT_READ || seen.has(file) || !existsSync(file)) return;
    seen.add(file);
    const text = readFileSync(file, "utf8");
    if (INTERNAL_ONLY.test(text)) hits.push(name);
    for (const m of text.matchAll(/from\s+["']\.\/([\w-]+)["']/g)) visit(`${m[1]}.ts`);
  };
  for (const name of CUSTOMER_BUILDERS) visit(name);
  return hits.sort();
}

const WATCH_MESSAGE =
  "thêm phép đo ý trang khách của them-can E1 (AC-1): dữ liệu trang khách không có lần chào mới «Chưa đủ để rao»";

/** The value names a file exports, following `export * from` into the module's own files; types are left out. */
function exportsOf(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file) || !existsSync(file)) return [];
  seen.add(file);
  const text = readFileSync(file, "utf8");
  const names: string[] = [];
  for (const m of text.matchAll(
    /^export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm,
  ))
    names.push(m[1]!);
  for (const m of text.matchAll(/^export\s*\{([^}]*)\}/gm))
    for (const part of m[1]!.split(",")) {
      const p = part.trim();
      if (!p || p.startsWith("type ")) continue;
      names.push(
        p
          .split(/\s+as\s+/)
          .pop()!
          .trim(),
      );
    }
  for (const m of text.matchAll(
    /^export\s+\*\s+(?:as\s+([\w$]+)\s+)?from\s+["'](\.[^"']+)["']/gm,
  )) {
    if (m[1]) names.push(m[1]);
    else {
      const base = resolve(dirname(file), m[2]!);
      const target = [`${base}.ts`, `${base}.tsx`, join(base, "index.ts")].find(existsSync);
      if (target) names.push(...exportsOf(target, seen));
    }
  }
  return names;
}

/** What the watch says of a sharing folder: nothing while its public doors export only the pinned names. */
function watchSharing(dir: string): string[] {
  const found = [...exportsOf(join(dir, "index.ts")), ...exportsOf(join(dir, "server.ts"))];
  const fresh = [...new Set(found)].filter((n) => !PINNED.includes(n)).sort();
  return fresh.length ? [`sharing có cửa mới ${fresh.join(", ")} — ${WATCH_MESSAGE}`] : [];
}

describe("canh trang khach (them-can E1)", () => {
  it("red on a copy: a sharing module that builds customer-page data names E1's missing measure", () => {
    const dir = tempDir("canh-trang-khach-");
    cpSync(SHARING, dir, { recursive: true });
    writeFileSync(
      join(dir, "server.ts"),
      'import "server-only";\nexport { buildCustomerPage } from "./customer-page";\n',
    );
    writeFileSync(
      join(dir, "customer-page.ts"),
      "export function buildCustomerPage(): unknown[] {\n  return [];\n}\n",
    );
    expect(watchSharing(dir)).toEqual([`sharing có cửa mới buildCustomerPage — ${WATCH_MESSAGE}`]);
  });

  it("red on a copy: a value exported from index.ts counts too, a type does not", () => {
    const dir = tempDir("canh-trang-khach-");
    cpSync(SHARING, dir, { recursive: true });
    writeFileSync(
      join(dir, "index.ts"),
      "export type PublicRow = { id: string };\nexport const publicRows = (): PublicRow[] => [];\n",
    );
    expect(watchSharing(dir)).toEqual([`sharing có cửa mới publicRows — ${WATCH_MESSAGE}`]);
  });

  it("green today: the sharing module exports nothing that builds customer-page data", () => {
    expect(watchSharing(SHARING)).toEqual([]);
  });

  it("customer builders never read sentListingIds, directly or through a file they import (invariant 3)", () => {
    expect(customerReadsInternal(SHARING)).toEqual([]);
  });

  it("red on a copy: a customer builder that imports the sent read is named", () => {
    const dir = tempDir("canh-trang-khach-");
    cpSync(SHARING, dir, { recursive: true });
    const pick = join(dir, "pick.ts");
    writeFileSync(
      pick,
      `import { readSentListingIds } from "./sent-listings";\n${readFileSync(pick, "utf8")}`,
    );
    expect(customerReadsInternal(dir)).toEqual(["pick.ts"]);
  });
});
