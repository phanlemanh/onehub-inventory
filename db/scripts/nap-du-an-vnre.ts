// Row DT-11 (danh-muc-du-an-vnre, AC-1, AC-2, decision 0091): loads the projects of VNRE's list into the shared catalog.
//
// 1. Every page is read and checked BEFORE any connection. A refused key, a used-up limit, an error, a slow or cut answer,
//    a wrong shape or an empty list ends the run with its reason and exit 1; nothing is written.
// 2. One transaction under the table owner writes the list. A project keeps the key it got the first time, whatever VNRE
//    calls it later. A name that is exactly one project of our own files, and exactly one of VNRE's, joins that project.
//    A project gone from the list is marked, never deleted. More than a tenth gone at once is refused: --nhan-giam accepts.
// 3. It prints counts and every project of our own files that has no VNRE id yet.
//
// VNRE_API_KEY goes only to https://vnre.io (VNRE_BASE_URL may name 127.0.0.1, for tests) and into no printed line: a
// failure prints one of the fixed sentences below, never the text of an error. No key: one line, exit 0.
//
//   DB=onehub_dev DB_PORT=5560 VNRE_API_KEY=… npx tsx db/scripts/nap-du-an-vnre.ts [--nhan-giam]
//   MIGRATE_DATABASE_URL=… DATABASE_URL=… VNRE_API_KEY=… npx tsx db/scripts/nap-du-an-vnre.ts [--nhan-giam]
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import pg from "pg";

import {
  planJoin,
  readVnrePage,
  tooManyGone,
  vnreProjectKey,
  type VnrePage,
  type VnreProject,
} from "../../src/modules/catalog/project-sources";
import { projectName, projectNameKey } from "../../src/modules/company-config/project-names";

import { writeTarget } from "./dich-ghi";
import type { Queryable } from "./nap-danh-muc";

const VNRE = "https://vnre.io";
/** VNRE caps a page at 100 rows. */
const PAGE = 100;
const TIMEOUT_MS = 20_000;
/** Ten thousand projects, and five megabytes a page: far past any real list, so more is a server gone wrong. */
const MAX_PAGES = 100;
const MAX_PAGE_BYTES = 5_000_000;

/** Why a list was not loaded, in words for the operator. Never holds the key or a text VNRE sent. */
export class VnreRefused extends Error {
  constructor(reason: string) {
    super(reason);
    this.name = "VnreRefused";
  }
}

/** The address of VNRE; throws for any other host, so the key never leaves for one. */
export function vnreAddress(text: string = VNRE): URL {
  const refuse = () => new VnreRefused("địa chỉ không phải https://vnre.io, không gửi khoá");
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw refuse();
  }
  const isVnre = url.origin === VNRE;
  const isThisMachine = url.protocol === "http:" && url.hostname === "127.0.0.1";
  if ((!isVnre && !isThisMachine) || url.username || url.password) throw refuse();
  return new URL(url.origin);
}

const STATUS: Readonly<Record<number, string>> = {
  401: "VNRE từ chối khoá (401)",
  403: "khoá không có quyền đọc danh sách dự án (403)",
  429: "đã hết lượt gọi VNRE (429)",
};

/** The body as text, read no further than the limit. */
async function readBody(res: Response, page: number): Promise<string> {
  const parts: Uint8Array[] = [];
  let size = 0;
  for await (const part of res.body ?? []) {
    size += part.byteLength;
    if (size > MAX_PAGE_BYTES) throw new VnreRefused(`VNRE trả dữ liệu quá lớn ở trang ${page}`);
    parts.push(part);
  }
  return Buffer.concat(parts).toString("utf8");
}

async function readPage(base: URL, key: string, offset: number, timeoutMs: number) {
  const page = offset / PAGE + 1;
  const url = new URL(`/v1/projects?limit=${PAGE}&offset=${offset}`, base);
  let status: number;
  let text: string;
  try {
    const res = await fetch(url, {
      headers: { authorization: `Bearer ${key}` },
      // A redirect would carry the request to an address nobody checked.
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    });
    status = res.status;
    text = await readBody(res, page);
  } catch (err) {
    if (err instanceof VnreRefused) throw err;
    // The error itself may quote the header, so only its kind is used.
    const isSlow = err instanceof Error && err.name === "TimeoutError";
    throw new VnreRefused(
      isSlow ? `VNRE trả lời quá lâu ở trang ${page}` : `đứt kết nối với VNRE ở trang ${page}`,
    );
  }
  if (status !== 200) throw new VnreRefused(STATUS[status] ?? `VNRE trả lỗi (${status})`);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new VnreRefused(`VNRE trả dữ liệu không phải JSON ở trang ${page}`);
  }
  try {
    return readVnrePage(json, projectName);
  } catch (err) {
    throw new VnreRefused(
      `VNRE trả dữ liệu sai khuôn ở trang ${page} (${err instanceof Error ? err.message : "?"})`,
    );
  }
}

export interface VnreRead extends Omit<VnrePage, "rows"> {
  calls: number;
}

/** The whole list, each project once. Throws VnreRefused, and returns nothing, when any page cannot be read. */
export async function readAll(
  base: URL,
  key: string,
  opts: { timeoutMs?: number } = {},
): Promise<VnreRead> {
  const projects = new Map<number, VnreProject>();
  const unusable = new Set<number>();
  let nameless = 0;
  for (let calls = 1; ; calls += 1) {
    const before = projects.size + unusable.size;
    const page = await readPage(base, key, (calls - 1) * PAGE, opts.timeoutMs ?? TIMEOUT_MS);
    for (const p of page.projects) projects.set(p.id, p);
    for (const id of page.unusable) unusable.add(id);
    nameless += page.skipped - page.unusable.length;
    if (page.rows < PAGE)
      return {
        projects: [...projects.values()],
        unusable: [...unusable],
        skipped: unusable.size + nameless,
        calls,
      };
    if (projects.size + unusable.size === before)
      throw new VnreRefused(`VNRE trả lại trang cũ ở trang ${calls}`);
    if (calls === MAX_PAGES) throw new VnreRefused(`danh sách của VNRE dài quá ${MAX_PAGES} trang`);
  }
}

export interface VnreLoad {
  /** Projects this load made in the catalog. */
  added: number;
  /** Projects of our own files this load gave a VNRE id. */
  joined: number;
  /** Projects whose name in the catalog followed VNRE's. */
  renamed: number;
  /** Projects that left VNRE's list since the last load. */
  gone: number;
  /** Names of the projects of our own files that have no VNRE id. */
  unmatched: string[];
}

interface SourceRow {
  id: number;
  slug: string;
  missing: boolean;
}

/** The writes of one load, in the caller's transaction. */
async function writeList(
  owner: Queryable,
  read: Pick<VnreRead, "projects" | "unusable">,
  acceptFewer: boolean,
): Promise<VnreLoad> {
  // One load at a time: a second one waits here and then sees what the first wrote.
  await owner.query("lock table catalog_project_sources in share row exclusive mode");
  const known = (
    await owner.query(
      `select source_id::bigint::float8 as id, subdivision_key as slug, missing_at is not null as missing
         from catalog_project_sources where source = 'vnre'`,
    )
  ).rows as SourceRow[];
  const listed = new Set([...read.projects.map((p) => p.id), ...read.unusable]);
  const live = known.filter((k) => !k.missing);
  const gone = live.filter((k) => !listed.has(k.id));
  if (!acceptFewer && tooManyGone(live.length, gone.length))
    throw new VnreRefused(
      `VNRE thiếu ${gone.length} trong ${live.length} dự án đang có; nếu đúng là VNRE đã bỏ, chạy lại với --nhan-giam`,
    );

  const ours = (
    await owner.query(
      `select n.slug, n.name from catalog_nodes n
        where n.node_type = 'project' and not exists (select from catalog_project_sources s
          where s.source = 'vnre' and s.subdivision_key = n.slug and n.slug = 'vnre-' || s.source_id)
        order by n.name, n.slug`,
    )
  ).rows as { slug: string; name: string }[];
  // A project VNRE still lists under another id keeps that id alone, even when the two swapped names.
  const taken = new Set(known.filter((k) => listed.has(k.id)).map((k) => k.slug));
  const slugById = new Map(known.map((k) => [k.id, k.slug]));
  const plan = planJoin(ours, read.projects, projectNameKey);
  const joins = plan.join.filter((j) => !slugById.has(j.id) && !taken.has(j.slug));
  for (const j of joins) slugById.set(j.id, j.slug);

  const rows = JSON.stringify(
    read.projects.map((p) => ({
      source_id: String(p.id),
      slug: slugById.get(p.id) ?? vnreProjectKey(p.id),
      name: p.name,
      ward: p.ward ?? null,
      builder_name: p.builderName ?? null,
      building_count: p.buildingCount ?? null,
    })),
  );
  const list = `jsonb_to_recordset($1::jsonb)
    as v(source_id text, slug text, name text, ward text, builder_name text, building_count integer)`;
  const made = await owner.query(
    `insert into catalog_nodes (slug, node_type, name)
     select v.slug, 'project', v.name from ${list} where v.slug = 'vnre-' || v.source_id
     on conflict (slug) do nothing`,
    [rows],
  );
  // A project of our own files keeps the name of the file.
  const renamed = await owner.query(
    `update catalog_nodes n set name = v.name from ${list}
      where n.slug = v.slug and n.slug = 'vnre-' || v.source_id and n.name <> v.name
        and not exists (select from catalog_project_sources k where k.source = 'kho' and k.subdivision_key = n.slug)`,
    [rows],
  );
  await owner.query(
    `insert into catalog_project_sources
       (source, source_id, subdivision_key, name, ward, builder_name, building_count)
     select 'vnre', v.source_id, v.slug, v.name, v.ward, v.builder_name, v.building_count from ${list}
     on conflict (source, source_id) do update
       set name = excluded.name, ward = excluded.ward, builder_name = excluded.builder_name,
           building_count = excluded.building_count, last_seen_at = now(), missing_at = null`,
    [rows],
  );
  await owner.query(
    `update catalog_project_sources set last_seen_at = now(), missing_at = null
      where source = 'vnre' and source_id = any ($1::text[])`,
    [read.unusable.map(String)],
  );
  await owner.query(
    `update catalog_project_sources set missing_at = now()
      where source = 'vnre' and source_id = any ($1::text[])`,
    [gone.map((g) => String(g.id))],
  );
  const withId = new Set(slugById.values());
  return {
    added: made.rowCount ?? 0,
    joined: joins.length,
    renamed: renamed.rowCount ?? 0,
    gone: gone.length,
    unmatched: ours.filter((o) => !withId.has(o.slug)).map((o) => o.name),
  };
}

/** Writes a list already read, whole or not at all. Throws VnreRefused when the list is empty or lost too many. */
export async function loadVnre(
  owner: Queryable,
  read: Pick<VnreRead, "projects" | "unusable">,
  opts: { acceptFewer?: boolean } = {},
): Promise<VnreLoad> {
  if (read.projects.length === 0) throw new VnreRefused("VNRE trả danh sách trống");
  await owner.query("begin");
  try {
    const done = await writeList(owner, read, opts.acceptFewer ?? false);
    await owner.query("commit");
    return done;
  } catch (err) {
    await owner.query("rollback").catch(() => {});
    throw err;
  }
}

// ---- the command ---------------------------------------------------------------------------------------------------

/** A reason fit to print: our own sentence, or the database's error code; an unknown text may hold a connection string. */
function why(err: unknown): string {
  if (err instanceof VnreRefused) return err.message;
  const code = (err as { code?: unknown } | null)?.code;
  return `cơ sở dữ liệu báo lỗi${typeof code === "string" ? ` ${code}` : ""}`;
}

export interface LoadRun {
  args: readonly string[];
  env: Readonly<Record<string, string | undefined>>;
  print: (line: string) => void;
  timeoutMs?: number;
}

/** The whole command; gives its exit code. */
export async function runLoad({ args, env, print, timeoutMs }: LoadRun): Promise<number> {
  const say = (text: string) => print(`nap-du-an-vnre: ${text}`);
  if (args.some((a) => a !== "--nhan-giam")) {
    say("cách dùng: nap-du-an-vnre.ts [--nhan-giam]");
    return 2;
  }
  const key = env["VNRE_API_KEY"]?.trim();
  if (!key) {
    say("bỏ qua — chưa có VNRE_API_KEY, giữ danh mục dự án cũ");
    return 0;
  }
  let ownerUrl: string;
  try {
    ({ ownerUrl } = writeTarget({ script: "nap-du-an-vnre.ts, DB là", db: env["DB"], env }));
  } catch (err) {
    say(err instanceof Error ? err.message : "không rõ nơi ghi");
    return 2;
  }
  let owner: pg.Client | undefined;
  try {
    const base = vnreAddress(env["VNRE_BASE_URL"] || VNRE);
    const read = await readAll(base, key, timeoutMs === undefined ? {} : { timeoutMs });
    owner = new pg.Client({ connectionString: ownerUrl });
    await owner.connect();
    const done = await loadVnre(owner, read, { acceptFewer: args.includes("--nhan-giam") });
    for (const name of done.unmatched) say(`tệp của kho chưa gắn mã VNRE: ${name}`);
    say(
      `xong — đọc ${read.projects.length} dự án trong ${read.calls} lượt gọi, bỏ qua ${read.skipped}; ` +
        `thêm ${done.added}, gắn mã ${done.joined}, đổi tên ${done.renamed}, vắng ${done.gone}`,
    );
    return 0;
  } catch (err) {
    say(`giữ danh mục dự án cũ — ${why(err)}`);
    return 1;
  } finally {
    await owner?.end().catch(() => {});
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  runLoad({
    args: process.argv.slice(2),
    env: process.env,
    print: (line) => console.log(line),
  }).then(
    (code) => process.exit(code),
    () => {
      console.error("nap-du-an-vnre: lỗi không rõ, giữ danh mục dự án cũ");
      process.exit(1);
    },
  );
