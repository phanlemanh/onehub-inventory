// The measures of wave 1 «Bỏ Sheet» per company (roadmap row 20, _acceptance/so-do-dot-bo-sheet). Reads, never writes:
// one transaction opened read only as the table owner (scope gate Hỏi-1, option A), fixed count queries grouped by
// company, and only the company name, the dates, the labels and the numbers reach the output. Link sends and opens are
// not recorded since row 16a (chep-cho-khach) — the command says so instead of printing a count (re-signed 17/12).
// Members locked when the period ends are in neither side of the active-member rate (row 20b, so-do-bo-nguoi-da-khoa).
// The speed of real people's pages (row 20a, cwv-nguoi-dung-that): p75 and the number of samples of LCP, INP and CLS per
// company over the whole period, and per device width (scope gate Hỏi-2); p75 is percentile_disc, so it is always a
// sample that was measured (Hỏi-4); read in the same read-only owner transaction (Hỏi-3).
//
//   make so-do DB=<lane database>            (DB_PORT, default 5560)
//   MIGRATE_DATABASE_URL=… make so-do        (a hosted database)
//   TU=YYYY-MM-DD DEN=YYYY-MM-DD             (Vietnam dates, both ends included; default: 14 days ending today)
//   JSON=1                                   (the same numbers as JSON)
//
// No line ever carries the connection string, its password or its host.
import pg from "pg";
import { pathToFileURL } from "node:url";

/** Vietnam is UTC+7 all year. */
const VN_OFFSET_MS = 7 * 3600 * 1000;
const DAY_MS = 24 * 3600 * 1000;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LANE_NAME = /^[a-z0-9_]+$/;

export const LABELS = {
  confirmed: "Căn đang bán đã xác nhận 14 ngày",
  confirmedNote: "(mẫu số là căn đang bán hôm nay)",
  active: "Người có việc ≥ 3 ngày ở tuần hai",
  sheet: "Sheet không sửa",
  askToSend: "Khách hỏi → gửi",
  links: "Link gửi và đã mở",
};

/** The three lines the machine does not read, with the reason each prints. */
export const NOT_READ = [
  { key: "sheet_khong_sua", label: LABELS.sheet, reason: "đo ngoài máy — chủ sàn đếm ngày" },
  { key: "khach_hoi_gui", label: LABELS.askToSend, reason: "đo ngoài máy — bấm giờ 10 lần" },
  { key: "link_gui_da_mo", label: LABELS.links, reason: "chưa ghi trong máy — chờ ZL-8" },
];

/** The speed lines (row 20a): metric, label, unit. LCP and INP in milliseconds, CLS without unit. */
export const CWV = [
  { key: "lcp", metric: "LCP", label: "LCP p75 (người dùng thật)" },
  { key: "inp", metric: "INP", label: "INP p75 (người dùng thật)" },
  { key: "cls", metric: "CLS", label: "CLS p75 (người dùng thật)" },
];
/** The device widths under each speed line, in the order printed. */
export const FORM_FACTORS = [
  { key: "phone", label: "điện thoại" },
  { key: "tablet", label: "máy tính bảng" },
  { key: "desktop", label: "máy tính" },
];

export class UsageError extends Error {}

/** Today's date in Vietnam, YYYY-MM-DD. */
export function vnToday(now = new Date()) {
  return new Date(now.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);
}

function validDate(s) {
  if (!DATE.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function addDays(s, n) {
  return new Date(Date.parse(`${s}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/** The instant a Vietnam date starts. */
export function vnStart(s) {
  return new Date(Date.parse(`${s}T00:00:00Z`) - VN_OFFSET_MS);
}

/**
 * The period: TU..DEN in Vietnam dates, both included; DEN defaults to today and TU to 13 days before DEN.
 * «Tuần hai» is the last 7 days. Throws UsageError ('ky do sai') before any connection.
 */
export function period({ tu, den, now = new Date() }) {
  const today = vnToday(now);
  const end = den || today;
  if (!validDate(end)) throw new UsageError(`ky do sai: DEN=${end} không phải ngày YYYY-MM-DD`);
  const start = tu || addDays(end, -13);
  if (!validDate(start)) throw new UsageError(`ky do sai: TU=${start} không phải ngày YYYY-MM-DD`);
  if (start > end) throw new UsageError(`ky do sai: TU=${start} sau DEN=${end}`);
  const weekTwo = addDays(end, -6) > start ? addDays(end, -6) : start;
  return {
    tu: start,
    den: end,
    tuanHai: { tu: weekTwo, den: end },
    homNay: end === today,
    /** Instants: [weekTwoFrom, endBefore) for work, [confirmFrom, endBefore) for confirmations. */
    endBefore: vnStart(addDays(end, 1)),
    weekTwoFrom: vnStart(weekTwo),
    confirmFrom: vnStart(addDays(end, -13)),
  };
}

/** A percentage, or null when the denominator is 0 (printed «—», never «0 %»). */
export function rate(n, d) {
  return d > 0 ? Math.round((n * 100) / d) : null;
}

const pct = (r) => (r === null ? "—" : `${r} %`);
const pad = (s) => s.padEnd(34, " ");

/** The owner's connection string; throws UsageError ('cach dung') before any connection. Never printed. */
export function target(env) {
  const hosted = env["MIGRATE_DATABASE_URL"] || "";
  const db = env["DB"] || "";
  if (db && hosted)
    throw new UsageError(
      "cach dung: có cả DB lẫn MIGRATE_DATABASE_URL — bỏ một trong hai rồi chạy lại",
    );
  if (hosted) return hosted;
  if (!db || !LANE_NAME.test(db))
    throw new UsageError(
      "cach dung: make so-do DB=<cơ sở dữ liệu của dãy> | MIGRATE_DATABASE_URL=… make so-do [TU=YYYY-MM-DD] [DEN=YYYY-MM-DD] [JSON=1]",
    );
  return `postgres://postgres:local-only@127.0.0.1:${env["DB_PORT"] || "5560"}/${db}`;
}

/**
 * Runs `fn` in one transaction opened read only. Row security is set off: a role that rows would be hidden from
 * gets an error, never a silent 0. Always rolled back.
 */
export async function withReadOnly(client, fn) {
  await client.query("begin transaction read only");
  try {
    await client.query("set local row_security = off");
    return await fn(client);
  } finally {
    await client.query("rollback").catch(() => {});
  }
}

const SQL_COMPANIES = "select id::text as id, name from companies order by name, id";
const SQL_LISTINGS = `
  select company_id::text as id, count(*)::int as dang_ban,
         (count(*) filter (where last_confirmed_at >= $1 and last_confirmed_at < $2))::int as da_xac_nhan
    from listings
   where standard_status = 'Active' and removed_at is null
   group by company_id`;
// A member of the period: joined before it ended and not locked when it ended (row 20b). For a period ending today this
// is `locked_at is null`, the definition the rest of the repository uses (migration 038); for a past period someone
// locked after it ended still counts (scope gate Hỏi-1, option A). The numerator joins on the same condition.
const MEMBER_AT_END = (m, end) =>
  `${m}.created_at < ${end} and (${m}.locked_at is null or ${m}.locked_at >= ${end})`;
const SQL_MEMBERS = `
  select company_id::text as id, count(*)::int as thanh_vien
    from company_members m where ${MEMBER_AT_END("m", "$1")} group by company_id`;
const SQL_ACTIVE = `
  with viec as (
    select company_id, actor_user_id as u, occurred_at as t
      from listing_events where occurred_at >= $1 and occurred_at < $2
    union all
    select company_id, caller_user_id, called_at
      from owner_calls where called_at >= $1 and called_at < $2
  ), ngay as (
    select v.company_id, v.u,
           count(distinct (v.t at time zone 'Asia/Ho_Chi_Minh')::date) as n
      from viec v
      join company_members m on m.company_id = v.company_id and m.user_id = v.u and ${MEMBER_AT_END("m", "$2")}
     group by v.company_id, v.u
  )
  select company_id::text as id, (count(*) filter (where n >= 3))::int as co_viec
    from ngay group by company_id`;

// One row per company and metric (form_factor null) and per company, metric and device width.
export const SQL_CWV = `
  select company_id::text as id, metric, form_factor,
         percentile_disc(0.75) within group (order by value) as p75, count(*)::int as so_lan
    from web_vital_samples
   where recorded_at >= $1 and recorded_at < $2
   group by grouping sets ((company_id, metric), (company_id, metric, form_factor))`;

/** p75 and count of one metric of one company, overall and per device width; p75 null when there is no sample. */
export function cwvOf(rows, id) {
  const one = (metric, ff) => {
    const r = rows.find(
      (x) => x.id === id && x.metric === metric && (x.form_factor ?? null) === ff,
    );
    return r ? { p75: Number(r.p75), so_lan: r.so_lan } : { p75: null, so_lan: 0 };
  };
  return Object.fromEntries(
    CWV.map((c) => [
      c.key,
      {
        ...one(c.metric, null),
        theo_kho: Object.fromEntries(FORM_FACTORS.map((f) => [f.key, one(c.metric, f.key)])),
      },
    ]),
  );
}

/** The numbers of every company, read in the caller's read-only transaction. */
export async function readMeasures(c, p, cwvSql = SQL_CWV) {
  const byId = (rows) => new Map(rows.map((r) => [r.id, r]));
  const companies = (await c.query(SQL_COMPANIES)).rows;
  const listings = byId((await c.query(SQL_LISTINGS, [p.confirmFrom, p.endBefore])).rows);
  const members = byId((await c.query(SQL_MEMBERS, [p.endBefore])).rows);
  const active = byId((await c.query(SQL_ACTIVE, [p.weekTwoFrom, p.endBefore])).rows);
  const cwv = (await c.query(cwvSql, [vnStart(p.tu), p.endBefore])).rows;
  return companies.map((co) => {
    const l = listings.get(co.id);
    const dangBan = l?.dang_ban ?? 0;
    const daXacNhan = l?.da_xac_nhan ?? 0;
    const thanhVien = members.get(co.id)?.thanh_vien ?? 0;
    const coViec = active.get(co.id)?.co_viec ?? 0;
    return {
      ten: co.name,
      can: { dang_ban: dangBan, da_xac_nhan: daXacNhan, ti_le: rate(daXacNhan, dangBan) },
      nguoi: { thanh_vien: thanhVien, co_viec: coViec, ti_le: rate(coViec, thanhVien) },
      cwv: cwvOf(cwv, co.id),
    };
  });
}

/** A whole number with a space between thousands: 2340 → «2 340». */
function grouped(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}

/** One speed value as printed: «2 340 ms · 125 lần đo», «0,04 · 130 lần đo», or «— · 0 lần đo». */
export function cwvText(key, v) {
  const n = `${v.so_lan} lần đo`;
  if (v.p75 === null) return `— · ${n}`;
  return key === "cls"
    ? `${v.p75.toFixed(2).replace(".", ",")} · ${n}`
    : `${grouped(v.p75)} ms · ${n}`;
}

/** The text block of one company. */
export function textBlock(m, p) {
  const lines = [
    `${m.ten} · kỳ ${p.tu} → ${p.den} (giờ Việt Nam)`,
    `  ${pad(LABELS.confirmed)}${m.can.da_xac_nhan} / ${m.can.dang_ban} (${pct(m.can.ti_le)})`,
  ];
  if (!p.homNay) lines.push(`  ${pad("")}${LABELS.confirmedNote}`);
  lines.push(
    `  ${pad(LABELS.active)}${m.nguoi.co_viec} / ${m.nguoi.thanh_vien} (${pct(m.nguoi.ti_le)})`,
  );
  for (const x of NOT_READ) lines.push(`  ${pad(x.label)}${x.reason}`);
  for (const c of CWV) {
    const v = m.cwv[c.key];
    lines.push(`  ${pad(c.label)}${cwvText(c.key, v)}`);
    for (const f of FORM_FACTORS)
      lines.push(`    ${f.label.padEnd(32, " ")}${cwvText(c.key, v.theo_kho[f.key])}`);
  }
  return lines.join("\n");
}

/** The JSON document of every company. */
export function jsonDoc(measures, p) {
  return {
    ky: { tu: p.tu, den: p.den, tuan_hai: p.tuanHai, mau_so_can_la_hom_nay: !p.homNay },
    san: measures.map((m) => ({
      ...m,
      ...Object.fromEntries(NOT_READ.map((x) => [x.key, { gia_tri: null, ly_do: x.reason }])),
    })),
  };
}

/** The whole output for `measures`. */
export function render(measures, p, json) {
  return json
    ? JSON.stringify(jsonDoc(measures, p), null, 2)
    : measures.map((m) => textBlock(m, p)).join("\n\n");
}

/** The command: exit 0 with the numbers, 2 on a usage error, 1 when the database cannot be read. */
export async function main(
  env = process.env,
  out = process.stdout,
  err = process.stderr,
  now = new Date(),
) {
  let url;
  let p;
  try {
    p = period({ tu: env["TU"], den: env["DEN"], now });
    url = target(env);
  } catch (e) {
    if (e instanceof UsageError) {
      err.write(`so-do: ${e.message}\n`);
      return 2;
    }
    throw e;
  }
  const client = new pg.Client({ connectionString: url, connectionTimeoutMillis: 10_000 });
  let measures;
  try {
    await client.connect();
    measures = await withReadOnly(client, (c) => readMeasures(c, p));
  } catch (e) {
    // The driver's message can quote the host or the database name: print only the SQLSTATE or the error's code.
    const code = /** @type {{code?: string}} */ (e).code;
    err.write(
      `so-do: khong noi duoc hay khong doc duoc co so du lieu${code ? ` (mã ${code})` : ""}\n`,
    );
    return 1;
  } finally {
    await client.end().catch(() => {});
  }
  out.write(`${render(measures, p, Boolean(env["JSON"]))}\n`);
  return 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().then((code) => process.exit(code));
}
