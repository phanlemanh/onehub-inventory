// Row VP12 (may-giu-nut): the rule core of the button keeper. Pure functions over the buttons a browser lane measured
// (tests/e2e/nut-cho-do.ts reads them off the drawn page): the five red rules (AC-3 to AC-7), the exceptions of the
// screen register and the list of known drifts (AC-8), and the two writers — the sample file the unit tests run on and
// the place file the role × screen × button table reads (AC-10). No file or browser access here: the lanes and the
// unit tests feed it, so a rule is the same in both.
import { CHO, type To } from "./nut-cho-ban-do";

/** One button as a lane measured it. */
export interface NutDo {
  /** Screen id of the register. */
  man: string;
  /** Role code (`ListAgent`…), or `khach` for a page nobody is signed in to. */
  vai: string;
  /** Width of the lane's project: 360, 414, 1024, 1440. */
  kho: string;
  /** What was open: `mo-man`, `ho-so`, `hop:<opener>` or `trinh-don:<opener>`. */
  trang_thai: string;
  /** The view the button belongs to (AC-4's «one main per view»): `trang`, `ho-so`, `hop`. */
  khung: string;
  /** Accessible name. */
  ten: string;
  /** Visible text; empty for an icon-only button. */
  chu: string;
  /** Hover hint read at 1024 and 1440 for an icon-only button; null where not read. */
  goi_y: string | null;
  /** Place id of the deepest container that matches a place of the map; null outside every place. */
  cho: string | null;
  /** The button's own box, px, rounded. */
  rong: number;
  cao: number;
  /** The touch box: the larger of the button and its touch-target wrapper. */
  rong_cham: number;
  cao_cham: number;
  to: To;
  /** A «…»: the title of its record when the page says it, else empty. */
  ba_cham: { ten_ban_ghi: string } | null;
  /** An opener of a dialog: the dialog's submit button (its solid footer button), as read after opening it. */
  mo_hop: { gui: string } | null;
  /** The permission action the button stands for (`data-action`), when it has one. */
  thao_tac: string | null;
}

export type Luat =
  | "ngoai cho"
  | "khac co"
  | "khac kieu"
  | "hai nut chinh"
  | "duoi 44 px"
  | "ten rong"
  | "chu tieng Anh"
  | "thieu chu goi y"
  | "ten «…» sai"
  | "nut mo trung chu nut gui";

export interface Loi {
  luat: Luat;
  man: string;
  vai: string;
  kho: string;
  trang_thai: string;
  ten: string;
  cho: string | null;
  /** The pinned message: `<luat>` or `<luat>: <detail>`. */
  thong_diep: string;
}

const PHONE = new Set(["360", "414"]);
const DESKTOP = new Set(["1024", "1440"]);
const MIN_TOUCH = 44;
const PLACES = new Map(CHO.map((c) => [c.id, c]));

/**
 * English interface words the gauge knows (contract note: a word outside the list passes). Whole words, any case.
 * Kept to words with no Vietnamese homograph.
 */
export const TU_TIENG_ANH: readonly string[] = [
  "Add",
  "Apply",
  "Back",
  "Cancel",
  "Clear",
  "Close",
  "Collapse",
  "Columns",
  "Copy",
  "Delete",
  "Dismiss",
  "Edit",
  "Expand",
  "Filter",
  "Loading",
  "Menu",
  "More",
  "Next",
  "Open",
  "Previous",
  "Remove",
  "Reset",
  "Save",
  "Search",
  "Select",
  "Settings",
  "Sidebar",
  "Sort",
  "Submit",
  "Toggle",
];
const ENGLISH = new RegExp(`(?<![\\p{L}])(${TU_TIENG_ANH.join("|")})(?![\\p{L}])`, "iu");

/** The first word of a button's text, as people read it. */
export function chuDau(text: string): string {
  return text.trim().split(/\s+/)[0] ?? "";
}

/** The «…» name rule: «Việc với <tên bản ghi>»; with no title known, «Việc với » and something after it. */
export function moreNameProblem(name: string, title: string | null): string | null {
  const ok = title ? name === `Việc với ${title}` : /^Việc với \S/.test(name);
  return ok ? null : `ten «…» sai: ${name}`;
}

function loi(n: NutDo, luat: Luat, detail?: string): Loi {
  return {
    luat,
    man: n.man,
    vai: n.vai,
    kho: n.kho,
    trang_thai: n.trang_thai,
    ten: n.ten,
    cho: n.cho,
    thong_diep: detail ? `${luat}: ${detail}` : luat,
  };
}

/** The most common value; ties go to the first seen. */
function mode<T>(values: readonly T[]): T | undefined {
  const count = new Map<T, number>();
  for (const v of values) count.set(v, (count.get(v) ?? 0) + 1);
  let best: T | undefined;
  let top = 0;
  for (const [v, c] of count)
    if (c > top) {
      best = v;
      top = c;
    }
  return best;
}

function groupBy<T>(items: readonly T[], key: (t: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const t of items) out.set(key(t), [...(out.get(key(t)) ?? []), t]);
  return out;
}

const screenKey = (n: NutDo) => [n.man, n.vai, n.kho, n.trang_thai].join("\u0000");

/** AC-3: a button in no place of the map. */
export function ngoaiCho(nuts: readonly NutDo[]): Loi[] {
  return nuts
    .filter((n) => n.cho === null)
    .map((n) => loi(n, "ngoai cho", `${n.man} ${n.vai} ${n.kho} ${n.ten}`));
}

/**
 * AC-4: within one view and one place, the secondary buttons share one height (within 1 px) and one kind; a place whose
 * kind the ledger fixes holds every button to it; a view has at most one solid button.
 */
export function khacCoKieu(nuts: readonly NutDo[]): Loi[] {
  const out: Loi[] = [];
  const placed = nuts.filter((n) => n.cho !== null);
  for (const group of groupBy(
    placed,
    (n) => `${screenKey(n)}\u0000${n.khung}\u0000${n.cho}`,
  ).values()) {
    const fixed = PLACES.get(group[0]!.cho!)?.kieu;
    const secondary = group.filter((n) => n.to !== "dac");
    const height = mode(secondary.map((n) => n.cao));
    for (const n of secondary)
      if (height !== undefined && Math.abs(n.cao - height) > 1)
        out.push(loi(n, "khac co", `${n.ten} ${n.cao} px, cho ${n.cho} ${height} px`));
    if (fixed) {
      for (const n of group)
        if (!fixed.includes(n.to))
          out.push(loi(n, "khac kieu", `${n.ten} ${n.to}, cho ${n.cho} ${fixed.join("/")}`));
    } else {
      const kind = mode(secondary.map((n) => n.to));
      for (const n of secondary)
        if (n.to !== kind) out.push(loi(n, "khac kieu", `${n.ten} ${n.to}, cho ${n.cho} ${kind}`));
    }
  }
  for (const view of groupBy(nuts, (n) => `${screenKey(n)}\u0000${n.khung}`).values()) {
    const solid = view.filter((n) => n.to === "dac");
    for (const n of solid.slice(1))
      out.push(loi(n, "hai nut chinh", `${solid[0]!.ten} + ${n.ten}`));
  }
  return out;
}

/** AC-5: at 360 and 414 a button of a 44 px place has a touch box of at least 44 px both ways. */
export function duoi44(nuts: readonly NutDo[]): Loi[] {
  return nuts
    .filter((n) => PHONE.has(n.kho) && n.cho !== null && PLACES.get(n.cho)?.phone44)
    .filter((n) => Math.min(n.rong_cham, n.cao_cham) < MIN_TOUCH)
    .map((n) =>
      loi(n, "duoi 44 px", `${PLACES.get(n.cho!)!.ten} ${n.ten} ${n.rong_cham}x${n.cao_cham}`),
    );
}

/** AC-6: the name is not empty, has no English interface word, an icon-only button hints its name, «…» reads right. */
export function tenNut(nuts: readonly NutDo[]): Loi[] {
  const out: Loi[] = [];
  for (const n of nuts) {
    if (n.ten.trim() === "") {
      out.push(loi(n, "ten rong", `${n.cho ?? "ngoai cho"} ${n.rong}x${n.cao}`));
      continue;
    }
    const english = ENGLISH.exec(n.ten);
    if (english) out.push(loi(n, "chu tieng Anh", english[1]));
    if (DESKTOP.has(n.kho) && n.chu.trim() === "" && n.goi_y?.trim() !== n.ten.trim())
      out.push(loi(n, "thieu chu goi y", `${n.ten} (goi y: ${n.goi_y ?? "khong co"})`));
    if (n.ba_cham) {
      const problem = moreNameProblem(n.ten, n.ba_cham.ten_ban_ghi || null);
      if (problem) out.push({ ...loi(n, "ten «…» sai"), thong_diep: problem });
    }
  }
  return out;
}

/** AC-7: an opener of a dialog does not share its first word with the dialog's submit button. */
export function moTrungGui(nuts: readonly NutDo[]): Loi[] {
  return nuts
    .filter((n) => n.mo_hop && n.mo_hop.gui.trim() !== "")
    .filter(
      (n) =>
        chuDau(n.chu || n.ten).toLocaleLowerCase("vi") ===
        chuDau(n.mo_hop!.gui).toLocaleLowerCase("vi"),
    )
    .map((n) =>
      loi(
        n,
        "nut mo trung chu nut gui",
        `${chuDau(n.mo_hop!.gui)} (${n.chu || n.ten} / ${n.mo_hop!.gui})`,
      ),
    );
}

/** Every finding of the five rules, in a stable order. */
export function xetLuat(nuts: readonly NutDo[]): Loi[] {
  return [
    ...ngoaiCho(nuts),
    ...khacCoKieu(nuts),
    ...duoi44(nuts),
    ...tenNut(nuts),
    ...moTrungGui(nuts),
  ];
}

// --- AC-8: exceptions and known drifts ---

/** An exception of the screen register (`nut_ngoai_le` of a screen, or of `khung` for every staff screen). */
export interface NgoaiLe {
  /** Screen id, or `*` for an exception of the App Shell (`khung`). */
  man: string;
  nut: string;
  /** Optional: the one rule it excuses; absent, every rule for that button. */
  luat?: string;
  /** Optional comma lists narrowing where it applies; absent, every role and width. */
  vai?: string;
  kho?: string;
  /** Optional: `khong-phien` or `co-phien` when the button shows only with that lane's data; absent, both lanes. */
  lan?: string;
  ly_do: string;
}

/** A known drift: a finding a roadmap row will fix. */
export interface Lech {
  /** One screen id, several joined by commas, or `*` for every screen. */
  man: string;
  ten: string;
  luat: string;
  hang: string;
  /** One role or several joined by commas; absent, every role. */
  vai?: string;
  /** One width or several joined by commas; absent, every width. */
  kho?: string;
  /** `khong-phien` or `co-phien`; absent, both lanes. */
  lan?: string;
  ghi_chu?: string;
}

/** What a run covered, so a list entry outside it is not called stale. */
export interface PhamVi {
  lan: string;
  /** `man|vai|kho` keys walked in this run. */
  di: ReadonlySet<string>;
}

export interface KetQua {
  /** Findings no exception or drift covers: red. */
  do: Loi[];
  /** Findings an exception or drift covers, with why: shown, not red. */
  bo_qua: (Loi & { vi: string })[];
  /** Problems of the lists themselves: red. */
  so: string[];
}

/** `xong` when the row's loop closed, `chua` when not, null when the roadmap has no such row. */
export type TrangThaiHang = (ma: string) => "xong" | "chua" | null;

/** A name of a list entry: exact, or a prefix when it ends with `*` (a mark that carries its value in its name). */
const sameName = (entry: string, name: string) =>
  entry.endsWith("*") ? name.startsWith(entry.slice(0, -1)) : entry === name;
/** An entry's `man`, `vai` or `kho`: absent or `*` for any, else one value or several joined by commas. */
const oneOf = (list: string | undefined, value: string) =>
  !list ||
  list === "*" ||
  list
    .split(",")
    .map((s) => s.trim())
    .includes(value);
const matchesException = (l: Loi, e: NgoaiLe, lan: string) =>
  (!e.lan || e.lan === lan) &&
  oneOf(e.man, l.man) &&
  sameName(e.nut, l.ten) &&
  (!e.luat || e.luat === l.luat) &&
  oneOf(e.vai, l.vai) &&
  oneOf(e.kho, l.kho);
const matchesDrift = (l: Loi, d: Lech, lan: string) =>
  oneOf(d.man, l.man) &&
  sameName(d.ten, l.ten) &&
  d.luat === l.luat &&
  oneOf(d.vai, l.vai) &&
  oneOf(d.kho, l.kho) &&
  (!d.lan || d.lan === lan);

/** Whether a list entry's scope was walked in this run: only then can it be called stale. */
function inScope(
  e: { man: string; vai?: string; kho?: string; lan?: string },
  pham: PhamVi,
): boolean {
  if (e.lan && e.lan !== pham.lan) return false;
  return [...pham.di].some((k) => {
    const [man, vai, kho] = k.split("|");
    return oneOf(e.man, man!) && oneOf(e.vai, vai!) && oneOf(e.kho, kho!);
  });
}

/** Sort the findings into red and excused, and check the two lists (AC-8). */
export function phanXu(
  loi: readonly Loi[],
  ngoaiLe: readonly NgoaiLe[],
  lech: readonly Lech[],
  trangThai: TrangThaiHang,
  pham: PhamVi,
): KetQua {
  const so: string[] = [];
  for (const e of ngoaiLe)
    if (e.ly_do.trim() === "") so.push(`ngoai le thieu ly do: ${e.man} ${e.nut}`);
  for (const d of lech) {
    const state = trangThai(d.hang);
    if (state === null) so.push(`lech tro ma khong co: ${d.hang}`);
    else if (state === "xong")
      so.push(`lech tro hang da xong: ${d.hang} (${d.man} ${d.ten} ${d.luat})`);
  }
  const usedE = new Set<NgoaiLe>();
  const usedD = new Set<Lech>();
  const out: KetQua = { do: [], bo_qua: [], so };
  for (const l of loi) {
    const e = ngoaiLe.find((x) => x.ly_do.trim() !== "" && matchesException(l, x, pham.lan));
    if (e) {
      usedE.add(e);
      out.bo_qua.push({ ...l, vi: `ngoai le: ${e.ly_do}` });
      continue;
    }
    const d = lech.find((x) => matchesDrift(l, x, pham.lan));
    if (d) {
      usedD.add(d);
      out.bo_qua.push({ ...l, vi: `lech, hang ${d.hang}` });
      continue;
    }
    out.do.push(l);
  }
  for (const e of ngoaiLe)
    if (!usedE.has(e) && e.ly_do.trim() !== "" && inScope(e, pham))
      so.push(`go khoi danh sach: ngoai le ${e.man} ${e.nut}`);
  for (const d of lech)
    if (!usedD.has(d) && inScope(d, pham))
      so.push(`go khoi danh sach: lech ${d.man} ${d.ten} ${d.luat}`);
  return out;
}

/**
 * AC-2: the built screens of the register a run did not walk (or hand to the other lane), with no reason of the register
 * reader to be left out — each one red by name. `walked` comes from what the run recorded, never from the register.
 */
export function manChuaDi(
  built: readonly string[],
  walked: ReadonlySet<string>,
  coLyDo: (id: string) => boolean,
): string[] {
  return built
    .filter((id) => !walked.has(id) && !coLyDo(id))
    .map((id) => `man built chua di: ${id}`);
}

// --- writers ---

/** The key that marks the sample file as written by the browser suite, never by hand. */
export const SINH_BOI = "tests/e2e/may-giu-nut.spec.ts";

const NUT_KEYS: readonly (keyof NutDo)[] = [
  "man",
  "vai",
  "kho",
  "trang_thai",
  "khung",
  "ten",
  "chu",
  "goi_y",
  "cho",
  "rong",
  "cao",
  "rong_cham",
  "cao_cham",
  "to",
  "ba_cham",
  "mo_hop",
  "thao_tac",
];

/** One button with its keys in a fixed order, so the same reading writes the same bytes. */
function stable(n: NutDo): NutDo {
  return Object.fromEntries(NUT_KEYS.map((k) => [k, n[k]])) as unknown as NutDo;
}

const order = (a: NutDo, b: NutDo) =>
  [a.man, a.vai, a.kho, a.trang_thai, a.cho ?? "", a.ten].join("\u0000") <
  [b.man, b.vai, b.kho, b.trang_thai, b.cho ?? "", b.ten].join("\u0000")
    ? -1
    : 1;

/** The sample file: the buttons of one browser reading, in a stable order, marked with who wrote it. */
export function ghiMau(nuts: readonly NutDo[]): string {
  return `${JSON.stringify({ sinh_boi: SINH_BOI, nut: [...nuts].sort(order).map(stable) }, null, 2)}\n`;
}

/** Read the sample file back. */
export function docMau(text: string): { sinh_boi: string; nut: NutDo[] } {
  return JSON.parse(text) as { sinh_boi: string; nut: NutDo[] };
}

/**
 * The place file the role × screen × button table reads (AC-10): for each screen, role and permission action, the
 * place it was measured in at each width. Place names travel with it, so the table needs no copy of the map.
 */
export interface TepCho {
  sinh_boi: string;
  ten_cho: Record<string, string>;
  man: Record<string, Record<string, Record<string, Record<string, string>>>>;
}

export function ghiCho(nuts: readonly NutDo[]): string {
  const man: TepCho["man"] = {};
  for (const n of [...nuts].sort(order)) {
    if (!n.thao_tac || !n.cho) continue;
    const at = (((man[n.man] ??= {})[n.vai] ??= {})[n.thao_tac] ??= {});
    at[n.kho] ??= n.cho;
  }
  const ten_cho = Object.fromEntries(CHO.map((c) => [c.id, c.ten]));
  return `${JSON.stringify({ sinh_boi: SINH_BOI, ten_cho, man } satisfies TepCho, null, 2)}\n`;
}

/** Buttons measured per screen × role × width, for the lane's report (AC-2). */
export function demNut(nuts: readonly NutDo[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const n of nuts)
    out[`${n.man}|${n.vai}|${n.kho}`] = (out[`${n.man}|${n.vai}|${n.kho}`] ?? 0) + 1;
  return out;
}

/** AC-2: the walk presses no write button; a write request it saw is red with the first one. */
export function ghiProblem(writes: readonly string[]): string | null {
  return writes.length === 0 ? null : `luot di bam nut ghi: ${writes[0]}`;
}
