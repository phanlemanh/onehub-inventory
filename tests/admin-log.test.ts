// Row 19a (_acceptance/bang-quyen-va-nhat-ky/evals.yaml E7): the sentence of each kind of line, written out before the
// code, and the GET handler's answers on a fake database: 400 for an unknown filter or cursor, the door's 403, pages of
// LOG_PAGE with the next page's cursor, two lines of the same moment at a page's edge neither repeated nor lost.
import { describe, expect, it } from "vitest";

import {
  decodeCursor,
  encodeCursor,
  LOG_PAGE,
  logSentence,
  logView,
  parseLogFilter,
  type AdminLogEntry,
} from "../src/modules/identity/admin-log";
import { createAdminLogHandlers, type AdminLogBody } from "../src/modules/identity/admin-log-http";
import type { DbClient, DbPool } from "../src/modules/identity/with-company";

const P1 = "00000000-0000-4000-8000-000000000001";
const P2 = "00000000-0000-4000-8000-000000000002";
const GONE = "00000000-0000-4000-8000-000000000003";
const NAMES = new Map([
  [P1, "[Tên] Quản trị"],
  [P2, "[Tên] Mới 01"],
  [GONE, "[Tên] Đã nghỉ"],
]);

const line = (over: Partial<AdminLogEntry>): AdminLogEntry => ({
  id: 1,
  at: "2026-12-09T03:15:00.000Z",
  actor: P1,
  actorRoles: ["CompanyAdmin"],
  kind: "config",
  subjectUser: null,
  rolesBefore: null,
  rolesAfter: null,
  part: null,
  change: null,
  item: null,
  revealFrom: null,
  unitCode: null,
  ...over,
});

describe("đọc nhật ký", () => {
  it("each kind of line reads as the sentence written before the code", () => {
    const cases: [Partial<AdminLogEntry>, string][] = [
      [
        {
          kind: "member-roles",
          subjectUser: P2,
          rolesBefore: ["BuyerAgent"],
          rolesAfter: ["BuyerAgent", "TeamLead"],
        },
        "Đổi vai [Tên] Mới 01: Đầu khách → Đầu khách, Trưởng nhóm",
      ],
      [
        { kind: "member-invited", subjectUser: P2, rolesAfter: ["BuyerAgent"] },
        "Mời người [Tên] Mới 01 · Đầu khách",
      ],
      [{ kind: "config", part: "labels", change: "add", item: "Unit" }, "Thêm nhãn riêng · Căn"],
      [
        { kind: "config", part: "labels", change: "retire", item: "Unit" },
        "Ngừng dùng · Nhãn riêng · Căn",
      ],
      [
        { kind: "config", part: "fields", change: "edit", item: "huong_gio" },
        "Sửa · Trường riêng · huong_gio",
      ],
      [
        { kind: "config", part: "fees", change: "set", item: "2026-12-15" },
        "Đặt thuế phí · 15/12/2026",
      ],
      [
        { kind: "phone-reveal", revealFrom: "unit-record", unitCode: "A-12-03" },
        "Xem số chủ nhà · Căn A-12-03",
      ],
      [{ kind: "phone-reveal", revealFrom: "contacts" }, "Xem liên hệ · Hiện số"],
      // A person who left the company keeps the name of their own profile (Hỏi-6).
      [
        {
          kind: "member-roles",
          subjectUser: GONE,
          rolesBefore: ["ListAgent"],
          rolesAfter: ["TeamLead"],
        },
        "Đổi vai [Tên] Đã nghỉ: Đầu chủ → Trưởng nhóm",
      ],
    ];
    for (const [over, want] of cases) expect(logSentence(line(over), NAMES)).toBe(want);
  });

  it("a line with no person reads «Hệ thống»; the view carries no e-mail, number or id of a person", () => {
    const v = logView(
      line({
        actor: null,
        actorRoles: null,
        kind: "member-invited",
        subjectUser: P2,
        rolesAfter: ["CompanyAdmin"],
      }),
      NAMES,
    );
    expect(v).toEqual({
      id: 1,
      at: "2026-12-09T03:15:00.000Z",
      actorName: "Hệ thống",
      actorRoles: null,
      sentence: "Mời người [Tên] Mới 01 · Quản trị sàn",
    });
    expect(JSON.stringify(v)).not.toMatch(/@|\d{10}|0000-4000/);
  });

  it("the filter of ?kind=: absent is everything, the four names are kept, anything else is refused", () => {
    expect(
      [undefined, null, "", "roles", "config", "phone-reveal", "all", "x", 3].map(parseLogFilter),
    ).toEqual(["all", "all", "all", "roles", "config", "phone-reveal", "all", null, null]);
    // The Vietnamese values of the branch's first round are not filters any more.
    expect(["vai", "cau-hinh", "mo-so", "tat-ca"].map(parseLogFilter)).toEqual([
      null,
      null,
      null,
      null,
    ]);
  });

  it("a cursor reads back the moment to the microsecond and the id; a forged one is refused", () => {
    const c = { at: "2026-12-09T03:15:00.123456Z", id: 51 };
    expect(decodeCursor(encodeCursor(c))).toEqual(c);
    for (const bad of [
      "",
      "abc",
      encodeCursor({ at: "2026-12-09", id: 1 }),
      btoa("2026-12-09T03:15:00.123456Z|x"),
    ])
      expect(decodeCursor(bad)).toBeNull();
  });
});

// ---- The handler on a fake database: lines ordered newest first by (at, id), the query's own filter and cursor.

interface FakeRow {
  id: number;
  at_exact: string;
  kind: AdminLogEntry["kind"];
}

/** 120 lines; lines 70 and 71 share one moment: the last line of page 1 and the first of page 2. */
function fakeRows(): FakeRow[] {
  const rows: FakeRow[] = [];
  for (let id = 1; id <= 120; id++) {
    const second = id === 71 ? 70 : id;
    rows.push({
      id,
      at_exact: `2026-12-09T03:${String(Math.floor(second / 60)).padStart(2, "0")}:${String(second % 60).padStart(2, "0")}.000000Z`,
      kind: id % 3 === 0 ? "phone-reveal" : id % 3 === 1 ? "member-roles" : "config",
    });
  }
  return rows;
}

function fakeClient(rows: FakeRow[]): DbClient {
  return {
    async query(text: string, values: unknown[] = []) {
      if (text.includes("from admin_events")) {
        const [kinds, at, id, limit] = values as [string[], string | null, number, number];
        const page = rows
          .filter((r) => kinds.includes(r.kind))
          .filter((r) => at === null || r.at_exact < at || (r.at_exact === at && r.id < id))
          .sort((a, b) =>
            a.at_exact === b.at_exact ? b.id - a.id : a.at_exact < b.at_exact ? 1 : -1,
          )
          .slice(0, limit)
          .map((r) => ({
            ...r,
            at: r.at_exact,
            actor: P1,
            actor_roles: ["CompanyAdmin"],
            subject_user: P2,
            roles_before: ["BuyerAgent"],
            roles_after: ["TeamLead"],
            part: "labels",
            change: "add",
            item: "Unit",
            reveal_from: "unit-record",
            listing_id: null,
          }));
        return { rows: page, rowCount: page.length };
      }
      if (text.includes("app.admin_log_people")) {
        const r = [...NAMES].map(([user_id, name]) => ({ user_id, name }));
        return { rows: r, rowCount: r.length };
      }
      throw new Error(`unexpected query: ${text}`);
    },
  } as DbClient;
}

function handlers(rows: FakeRow[], refuse?: "forbidden" | "unauthenticated") {
  return createAdminLogHandlers({
    door: async () =>
      refuse
        ? refuse
        : ({ pool: {} as DbPool, ctx: { userId: P1, companyId: P2 }, roles: [] } as never),
    withCompany: async (_p, _c, fn) => fn(fakeClient(rows)),
    unitCodes: async () => [],
  });
}

const get = (q = "") => new Request(`http://127.0.0.1/api/v1/admin-log${q}`);

describe("đọc nhật ký — cửa API", () => {
  it("answers 400 for an unknown filter or cursor, and the door's 403 or 401", async () => {
    const h = handlers(fakeRows());
    expect((await h.read(get("?kind=x"))).status).toBe(400);
    expect((await h.read(get("?after=khong-phai-con-tro"))).status).toBe(400);
    const refused = await handlers(fakeRows(), "forbidden").read(get());
    expect([refused.status, await refused.text()]).toEqual([403, '{"error":"forbidden"}']);
    expect((await handlers(fakeRows(), "unauthenticated").read(get())).status).toBe(401);
  });

  it("pages of 50 newest first, then 50, then 20 and no cursor; lines of one moment at an edge neither repeat nor go missing", async () => {
    const h = handlers(fakeRows());
    const seen: number[] = [];
    const sizes: number[] = [];
    let q = "";
    for (;;) {
      const body = (await (await h.read(get(q))).json()) as AdminLogBody;
      sizes.push(body.entries.length);
      seen.push(...body.entries.map((e) => e.id));
      if (!body.next) break;
      q = `?after=${body.next}`;
    }
    expect(sizes).toEqual([LOG_PAGE, LOG_PAGE, 20]);
    const want = fakeRows()
      .sort((a, b) => (a.at_exact === b.at_exact ? b.id - a.id : a.at_exact < b.at_exact ? 1 : -1))
      .map((r) => r.id);
    expect(seen, "oldest first").toEqual(want);
  });

  it("the old Vietnamese words ?loai= and ?sau= are refused, not ignored", async () => {
    const h = handlers(fakeRows());
    for (const q of ["?loai=mo-so", "?loai=", "?sau=x", "?kind=roles&loai=mo-so"])
      expect((await h.read(get(q))).status, q).toBe(400);
  });

  it("?kind=phone-reveal keeps exactly the reveal lines", async () => {
    const body = (await (
      await handlers(fakeRows()).read(get("?kind=phone-reveal"))
    ).json()) as AdminLogBody;
    expect(body.entries.map((e) => e.id)).toEqual(
      fakeRows()
        .filter((r) => r.kind === "phone-reveal")
        .map((r) => r.id)
        .reverse(),
    );
    expect(body.next).toBeNull();
  });
});
