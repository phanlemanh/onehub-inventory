// Row DT-11: the projects of VNRE's list, read into the shared catalog. Pure: the reader of one page, which project of
// our own files a VNRE project is, and how many may leave the list at once. The load runs in db/scripts/nap-du-an-vnre.ts.
// The shape is GET /v1/projects of VNRE's public API description, version 0.2.0, where every field may be null.

export interface VnreProject {
  /** VNRE's own id of the project; it stays when the name changes. */
  id: number;
  name: string;
  ward?: string;
  builderName?: string;
  buildingCount?: number;
}

export interface VnrePage {
  projects: VnreProject[];
  /** Ids still in VNRE's list whose name cannot be one here: not loaded, and not counted as gone. */
  unusable: number[];
  /** Rows not loaded: no id, or a name that cannot be one. */
  skipped: number;
  /** Rows of the page, loaded or not. */
  rows: number;
}

/** A longer ward or builder name tells nobody anything in a search row. */
const DETAIL_LIMIT = 200;
/** Signs nobody sees, the blank letters (Hangul fillers, empty Braille) included: two names must not only look the same. */
const UNSEEN = /[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}\u115F\u1160\u2800\u3164\uFFA0]/u;
/** No project has more buildings; a larger count is a mistake in the list, and says nothing about the project. */
const BUILDINGS_LIMIT = 10_000;

const wrong = (at: string): never => {
  throw new Error(`wrong shape at ${at}`);
};

function optionalText(value: unknown, at: string): string | undefined {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== "string") return wrong(at);
  const text = value.normalize("NFC").trim();
  return text === "" || text.length > DETAIL_LIMIT || UNSEEN.test(text) ? undefined : text;
}

function wholeNumber(value: unknown, from: number, at: string): number | undefined {
  if (value === null || value === undefined) return undefined;
  return Number.isSafeInteger(value) && (value as number) >= from ? (value as number) : wrong(at);
}

/**
 * One page of the list. `nameOf` is the product's rule for a project name: the name as it is kept, or null when it cannot
 * be one. Throws on a page of any other shape, naming the field and never its value.
 */
export function readVnrePage(json: unknown, nameOf: (typed: string) => string | null): VnrePage {
  const data = (json as { data?: unknown } | null)?.data;
  if (!Array.isArray(data)) return wrong("data");
  const projects: VnreProject[] = [];
  const unusable: number[] = [];
  let skipped = 0;
  data.forEach((row: unknown, i) => {
    if (typeof row !== "object" || row === null || Array.isArray(row)) return wrong(`data[${i}]`);
    const r = row as Record<string, unknown>;
    const at = (field: string) => `data[${i}].${field}`;
    const id = wholeNumber(r["projectId"], 1, at("projectId"));
    const typed = r["subdivisionName"] ?? "";
    if (typeof typed !== "string") return wrong(at("subdivisionName"));
    const ward = optionalText(r["city"], at("city"));
    const builderName = optionalText(r["builderName"], at("builderName"));
    // VNRE counts the towers it knows, so 0 says nothing about the project.
    const counted = wholeNumber(r["buildingCount"], 0, at("buildingCount")) || undefined;
    const buildingCount = counted && counted <= BUILDINGS_LIMIT ? counted : undefined;
    const name = UNSEEN.test(typed.trim()) ? null : nameOf(typed);
    if (id === undefined || name === null) {
      skipped += 1;
      if (id !== undefined) unusable.push(id);
      return undefined;
    }
    projects.push({
      id,
      name,
      ...(ward ? { ward } : {}),
      ...(builderName ? { builderName } : {}),
      ...(buildingCount ? { buildingCount } : {}),
    });
    return undefined;
  });
  return { projects, unusable, skipped, rows: data.length };
}

export interface JoinPlan {
  /** VNRE projects that are a project our files already made. */
  join: { slug: string; id: number }[];
  /** VNRE projects that become a project of the catalog. */
  make: VnreProject[];
}

/** A VNRE project is one of ours only when each side has exactly one project of that name; anything else is a guess. */
export function planJoin(
  ours: readonly { slug: string; name: string }[],
  theirs: readonly VnreProject[],
  nameKey: (name: string) => string,
): JoinPlan {
  const count = (names: readonly { name: string }[]) => {
    const by = new Map<string, number>();
    for (const n of names) by.set(nameKey(n.name), (by.get(nameKey(n.name)) ?? 0) + 1);
    return by;
  };
  const [ofOurs, ofTheirs] = [count(ours), count(theirs)];
  const slugBy = new Map(ours.map((o) => [nameKey(o.name), o.slug]));
  const slugOf = (t: VnreProject): string | undefined => {
    const key = nameKey(t.name);
    return ofOurs.get(key) === 1 && ofTheirs.get(key) === 1 ? slugBy.get(key) : undefined;
  };
  return {
    join: theirs.flatMap((t) => {
      const slug = slugOf(t);
      return slug === undefined ? [] : [{ slug, id: t.id }];
    }),
    make: theirs.filter((t) => slugOf(t) === undefined),
  };
}

export interface RepeatedName {
  /** The project the file would make. */
  slug: string;
  name: string;
  /** The keys of the VNRE projects that have that name already: the file must use one of them. */
  use: string[];
}

/**
 * The projects of our own files that would be a second project of a name VNRE has. A project already in the catalog is
 * none: it was there first, and its file loads as it always did.
 */
export function repeatedNames(
  files: readonly { slug: string; name: string }[],
  known: ReadonlySet<string>,
  ofVnre: readonly { slug: string; names: readonly string[] }[],
  nameKey: (name: string) => string,
): RepeatedName[] {
  return files.flatMap(({ slug, name }) => {
    if (known.has(slug)) return [];
    const same = ofVnre.filter((p) => p.names.some((n) => nameKey(n) === nameKey(name)));
    return same.length > 0 ? [{ slug, name, use: same.map((p) => p.slug).sort() }] : [];
  });
}

/** More than a tenth of the known projects gone at once reads as a broken answer, not as news. */
export const tooManyGone = (known: number, gone: number): boolean => gone * 10 > known;

/** The catalog key of a project made from VNRE's list: from its id, so a new name never moves a unit. */
export const vnreProjectKey = (id: number): string => `vnre-${id}`;
