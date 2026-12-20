// Row DT-5a (ten-du-an-can-cho-ra-mat), eval E7: the files of db/danh-muc/ that only name a project (`rows` empty). A
// name and a slug that were loaded once cannot be changed by a later load, so both must be right in the first file.
//   «thu muc that» — the real folder has no fault. Through rang/chay.sh E7 (TEN_DU_AN=1) it also holds at least one
//     name, and every name of the owner's list (ten-du-an.txt of the record) letter for letter.
//   «tep sai» — eight bad folders written here, each refused by its file and its fault; a right one passes.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { sampleCatalog } from "@/modules/catalog";
import { fold } from "@/modules/company-config/rules";

const FOLDER = "db/danh-muc";
const OWNER_LIST = "_acceptance/ten-du-an-can-cho-ra-mat/ten-du-an.txt";

interface CatalogFile {
  project?: { slug?: unknown; name?: unknown };
  rows?: unknown;
}
type Folder = Readonly<Record<string, CatalogFile>>;

const SAMPLE_SLUGS = new Map(sampleCatalog().subdivisions.map((s) => [fold(s.name), s.slug]));

/** The slug of a project: its sample's when the sample catalog has that project, else its name without accents, dashed. */
function slugOf(name: string): string {
  return (
    SAMPLE_SLUGS.get(fold(name)) ??
    fold(name)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
  );
}

const keysOf = (v: unknown) => (v && typeof v === "object" ? Object.keys(v).sort().join() : "");

/** Every fault of the folder as «<file>: <fault>», in file order. */
function faults(folder: Folder): string[] {
  const out: string[] = [];
  const slugs = new Map<string, string>();
  const names = new Map<string, string>();
  for (const [file, json] of Object.entries(folder)) {
    const say = (fault: string) => out.push(`${file}: ${fault}`);
    const slug = String(json.project?.slug ?? "");
    const name = String(json.project?.name ?? "");
    if (!Array.isArray(json.rows)) say("no rows list");
    const nameOnly = !Array.isArray(json.rows) || json.rows.length === 0;
    if (nameOnly && (keysOf(json) !== "project,rows" || keysOf(json.project) !== "name,slug"))
      say("extra key");
    if (!name.trim()) {
      say("empty name");
      continue;
    }
    if (name !== name.trim().replace(/\s+/g, " ")) say("stray space in the name");
    if (/\[(MAU|MẪU)\]/i.test(name) || /^mau-/.test(slug)) say("sample file");
    else if (nameOnly && slug !== slugOf(name)) say(`slug ${slug} is not ${slugOf(name)}`);
    if (slugs.has(slug)) say(`slug ${slug} is also in ${slugs.get(slug)}`);
    if (names.has(fold(name))) say(`name is also in ${names.get(fold(name))}`);
    slugs.set(slug, slugs.get(slug) ?? file);
    names.set(fold(name), names.get(fold(name)) ?? file);
  }
  return out;
}

const real = (): Folder =>
  Object.fromEntries(
    readdirSync(FOLDER)
      .filter((f) => f.endsWith(".json"))
      .sort()
      .map((f) => [f, JSON.parse(readFileSync(join(FOLDER, f), "utf8")) as CatalogFile]),
  );

describe("thu muc that", () => {
  it("thu muc that: every file that names a project is right", () => {
    expect(faults(real())).toEqual([]);
  });

  it.runIf(process.env["TEN_DU_AN"] === "1")(
    "thu muc that: at least one project, and every name of the owner's list letter for letter",
    () => {
      const named = Object.values(real()).map((f) => String(f.project?.name));
      console.log(`ten-du-an: ${named.length} dự án\n${named.join("\n")}`);
      if (named.length === 0) throw new Error("no project name file");
      const asked = readFileSync(OWNER_LIST, "utf8")
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      expect(asked.length).toBeGreaterThan(0);
      // One way only, on purpose: a project added later is not on this list (AC-6, last sentence). The names printed
      // above are the whole folder, and the sign-off card shows each of them with its code.
      expect(asked.filter((n) => !named.includes(n))).toEqual([]);
    },
  );
});

describe("tep sai", () => {
  const file = (name: string, slug: string, more: object = {}) => ({
    project: { slug, name },
    rows: [],
    ...more,
  });
  const GOOD = { "a.json": file("Khu Đô Thị Một", "khu-do-thi-mot") };
  const sample = sampleCatalog().subdivisions[0]!;

  it("a right folder passes, also for a project the sample catalog has under its own slug", () => {
    expect(faults(GOOD)).toEqual([]);
    expect(faults({ "b.json": file(sample.name, sample.slug) })).toEqual([]);
  });

  it.each<[string, Folder, string]>([
    ["extra key", { "b.json": file("Hai", "hai", { complexes: [] }) }, "b.json: extra key"],
    [
      "no rows list",
      { "b.json": { project: { slug: "hai", name: "Hai" } } },
      "b.json: no rows list",
    ],
    ["empty name", { "b.json": file(" ", "hai") }, "b.json: empty name"],
    ["stray space", { "b.json": file("Khu  Hai", "khu-hai") }, "b.json: stray space in the name"],
    [
      "same slug",
      { ...GOOD, "b.json": file("Khu Đô Thị - Một", "khu-do-thi-mot") },
      "b.json: slug khu-do-thi-mot is also in a.json",
    ],
    [
      "same name, other accents",
      { ...GOOD, "b.json": file("Khu đô thị mốt", "khu-do-thi-mot-2") },
      "b.json: name is also in a.json",
    ],
    ["sample file", { "b.json": file("[MAU] Hai", "mau-hai") }, "b.json: sample file"],
    [
      "slug not of the name",
      { "b.json": file("Khu Hai", "khu-2") },
      "b.json: slug khu-2 is not khu-hai",
    ],
  ])("tep sai: %s", (_case, folder, want) => {
    expect(faults(folder)).toContain(want);
  });
});
