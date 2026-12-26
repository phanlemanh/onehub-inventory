// Two people save the fees, or one custom field, from what each of them saw (phi-va-truong-rieng-khong-de-len-nhau, AC-1
// to AC-5 and AC-7), on a real database: the second save never drops what the first one added without a word. Bodies of a
// field come from the screen's own builders, never typed here. A case that could not set its scene up throws DO-HONG,
// which rang/chay.sh turns into exit 2: not measured is never green.
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { createCompanyLayerHandlers } from "@/modules/company-config/company-layer-http";
import { createFeeScheduleHandlers } from "@/modules/company-config/fee-schedule-http";
import { feeVersionSeen, type FeeScheduleView } from "@/modules/company-config/fee-types";
import type { CompanyLayer } from "@/modules/company-config/layer-types";
import { layerCellRequest } from "@/modules/company-config/ui/layer-cell-edit";
import { fieldEditRequest } from "@/modules/company-config/ui/layer-dialogs";
import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany, type DbClient } from "@/modules/identity/with-company";
import { calcStart } from "@/modules/listings/ui/record-parts/call-calc";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";

// The fee store reads the editor's name through identity's server door; outside Next.js its "server-only" guard has
// nothing to guard.
vi.mock("server-only", () => ({}));

const ORIGIN = "http://127.0.0.1:3485";
const FEES = `${ORIGIN}/api/v1/company/fee-schedule`;
const LAYER = `${ORIGIN}/api/v1/company-layer`;

/** An answer of the product. One that fell over wrote nothing either: it must not pass for a door that refused, or lost a part. */
async function answered(res: Promise<Response>): Promise<Response> {
  const r = await res;
  if (r.status >= 500) throw new Error(`the product fell over: ${r.status} ${await r.text()}`);
  return r;
}

const request = (url: string, method: string, body?: unknown, cookie?: string): Request =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

/** Runs `then` once, right after the first statement that `at` names has come back; the statement's answer waits for it. */
type Meanwhile = { at: RegExp; then: () => Promise<void> };
const during = (m: Meanwhile): typeof withCompany => {
  let done = false;
  return (pool, ctx, fn) =>
    withCompany(pool, ctx, (client) => {
      const watched: DbClient = {
        release: () => client.release(),
        query: async (text: string, params?: unknown[]) => {
          const r = await client.query(text, params);
          if (!done && m.at.test(text)) {
            done = true;
            await m.then();
          }
          return r;
        },
      };
      return fn(watched);
    });
};

let w: World;
let first: string;
let second: string;
let other: string;
let doors: ReturnType<typeof handlers>;

function handlers(run: typeof withCompany = withCompany) {
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  return {
    fees: createFeeScheduleHandlers({ door, withCompany: run }),
    layer: createCompanyLayerHandlers({ door, withCompany: run }),
  };
}

async function signIn(who: Person, company: string): Promise<string> {
  const code = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-khong-de", sender: code.sender };
  const auth = createAuthHandlers(() => deps);
  const email = w.email[who];
  await auth.requestCode(request(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
  const otp = code.sent.find((m) => m.email === email)?.text.match(/\b\d{6}\b/)?.[0];
  const res = await auth.verifyCode(
    request(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
  );
  if (!res.ok) throw new Error(`DO-HONG: sign-in of ${who} answered ${res.status}`);
  const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
  const json = (await res.json()) as { company: { id: string } | null };
  if (json.company?.id !== company) {
    const chosen = await auth.chooseCompany(
      request(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
    );
    if (!chosen.ok) throw new Error(`DO-HONG: choosing the company of ${who}: ${chosen.status}`);
  }
  return cookie;
}

beforeAll(async () => {
  w = await world("khong_de");
  await w.db.owner.query(
    "update company_members set roles = '{CompanyAdmin}' where company_id = $1 and user_id = $2",
    [w.A, w.id.TL],
  );
  first = await signIn("CA", w.A);
  second = await signIn("TL", w.A);
  other = await signIn("Y", w.B);
  doors = handlers();
}, 120_000);
afterAll(async () => {
  if (w) await dropWorld(w);
});

/** Waits until a connection of this database is seen waiting for a lock. */
async function someoneWaits(what: string): Promise<void> {
  for (let i = 0; i < 100; i += 1) {
    const { rows } = await w.db.owner.query<{ n: number }>(
      `select count(*)::int as n from pg_locks l join pg_stat_activity a on a.pid = l.pid
        where a.datname = current_database() and not l.granted`,
    );
    if (rows[0]!.n > 0) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  throw new Error(`DO-HONG: ${what}: the second connection was never seen waiting`);
}

/** Starts `one`, holds it after the statement `at` names, starts `two`, sees it wait, then lets both finish. */
async function together(
  what: string,
  at: RegExp,
  one: (d: ReturnType<typeof handlers>) => Promise<Response>,
  two: () => Promise<Response>,
): Promise<[Response, Response]> {
  let later: Promise<Response> | undefined;
  const held = handlers(
    during({
      at,
      then: async () => {
        later = two();
        await someoneWaits(what);
      },
    }),
  );
  const a = await one(held);
  if (!later) throw new Error(`DO-HONG: ${what}: the first save never reached the held statement`);
  return [a, await later];
}

const audits = async () =>
  (await w.db.owner.query<{ n: number }>("select count(*)::int as n from admin_events")).rows[0]!.n;

describe("fees", () => {
  const NAME = "Phí hồ sơ";
  const read = async (cookie: string, d = doors) =>
    (await (await d.fees.read(request(FEES, "GET", undefined, cookie))).json()) as FeeScheduleView;
  /** The body the screen sends for a schedule it holds: every own item with the name it shows. */
  const draft = (view: FeeScheduleView, rate?: number) =>
    view.items.map((i) => ({
      code: i.code,
      ...(i.kind === "Own" ? { name: i.name } : {}),
      rateBasisPoints: i.code === "brokerage" && rate !== undefined ? rate : i.rateBasisPoints,
      included: i.included,
    }));
  const extra = (name = NAME) => ({ name, rateBasisPoints: 30, included: true });
  const save = (cookie: string, items: unknown, seen: FeeScheduleView, d = doors) =>
    answered(
      d.fees.save(request(FEES, "PUT", { items, seenVersion: feeVersionSeen(seen) }, cookie)),
    );
  const names = (v: FeeScheduleView) => v.items.map((i) => i.name);
  const brokerage = (v: FeeScheduleView) =>
    v.items.find((i) => i.code === "brokerage")?.rateBasisPoints;
  const versions = async () => (await read(first)).versions!.length;

  beforeEach(async () => {
    await w.db.owner.query("delete from company_fee_schedule_versions");
    await w.db.owner.query("delete from company_fee_items");
  });

  it.each([
    ["a company that has a schedule", true, 1],
    ["a company that never saved one", false, 2],
  ])("phi-ban-cu: %s", async (_name, saved, added) => {
    if (saved)
      expect(
        (await save(first, [...draft(await read(first)), extra("Phí khác")], await read(first)))
          .status,
      ).toBe(200);
    const opened = await read(second);
    const before = await versions();
    expect(
      (await save(first, [...draft(await read(first)), extra()], await read(first))).status,
    ).toBe(200);
    expect(await versions()).toBe(before + added);
    const res = await save(second, draft(opened, 150), opened);
    const now = await read(first);
    expect(names(now), "phi-ban-cu: khoản người trước thêm đã mất").toContain(NAME);
    expect(res.status).toBe(409);
    expect(brokerage(now)).toBe(100);
    expect(await versions()).toBe(before + added);
    const body = (await res.json()) as { error: string; schedule: FeeScheduleView };
    expect(body).toEqual({ error: "changed", schedule: now });
  });

  it("phi-ban-cu: an item the first person took out while the second still holds it is a change, not a wrong item", async () => {
    const start = await read(first);
    expect((await save(first, [...draft(start), extra()], start)).status).toBe(200);
    const opened = await read(second);
    expect(
      (
        await save(
          first,
          draft(opened).filter((i) => i.name !== NAME),
          opened,
        )
      ).status,
    ).toBe(200);
    const res = await save(second, draft(opened, 150), opened);
    expect(res.status).toBe(409);
    expect(names(await read(first))).not.toContain(NAME);
  });

  it("phi-doc-mot-ban: the schedule and its version a read hands out belong to one save", async () => {
    const start = await read(first);
    let came: number | null = null;
    const slow = handlers(
      during({
        at: /company_fee/,
        then: async () => {
          came = (await save(first, [...draft(start), extra()], start)).status;
        },
      }),
    );
    const opened = await read(second, slow);
    if (came !== 200)
      throw new Error(`DO-HONG: phi-doc-mot-ban: the save in between answered ${came}`);
    await save(second, draft(opened, 150), opened);
    expect(
      names(await read(first)),
      "phi-doc-mot-ban: dấu bản không cùng lần lưu với mức",
    ).toContain(NAME);
  });

  it("phi-thieu-dau: a save that does not say what it saw, or says something that is not in force, writes nothing", async () => {
    const start = await read(first);
    expect((await save(first, [...draft(start), extra()], start)).status).toBe(200);
    const theirs = await read(other);
    expect((await save(other, draft(theirs, 200), theirs)).status).toBe(200);
    const foreign = feeVersionSeen(await read(other));
    const now = await read(first);
    const log = await audits();
    const put = (seen: Record<string, unknown>) =>
      answered(doors.fees.save(request(FEES, "PUT", { items: draft(now, 150), ...seen }, second)));
    for (const seen of [
      {},
      { seenVersion: "" },
      { seenVersion: "abc" },
      { seenVersion: 1.5 },
      { seenVersion: 0 },
    ]) {
      const res = await put(seen);
      expect(await read(first), "phi-thieu-dau: vẫn ghi").toEqual(now);
      expect(res.status).toBe(400);
    }
    const answers: unknown[] = [];
    for (const seenVersion of [foreign, 999_999, null]) {
      const res = await put({ seenVersion });
      expect(await read(first), "phi-thieu-dau: vẫn ghi").toEqual(now);
      expect(res.status).toBe(409);
      answers.push(await res.json());
    }
    expect(answers[0]).toEqual(answers[1]);
    expect(answers[2]).toEqual(answers[1]);
    expect(await audits()).toBe(log);
  });

  it("cung-luc: two different schedules from one version, at the same time: one goes in", async () => {
    const start = await read(first);
    const [a, b] = await together(
      "fees",
      /pg_advisory_xact_lock/,
      (d) => save(first, [...draft(start), extra()], start, d),
      () => save(second, draft(start, 150), start),
    );
    const now = await read(first);
    expect([names(now).includes(NAME), brokerage(now)], "cung-luc: mất một phần").toEqual([
      true,
      100,
    ]);
    expect([a.status, b.status]).toEqual([200, 409]);
  });

  it("bam-lai: the same request sent twice is saved once and refused never", async () => {
    const start = await read(first);
    const items = [...draft(start, 150), extra()];
    expect((await save(first, items, start)).status).toBe(200);
    const once = [await read(first), await audits()];
    const again = await save(first, items, start);
    expect(again.status, "bam-lai: bị báo về chính mình").toBe(200);
    expect([await read(first), await audits()]).toEqual(once);
  });

  it("giu-ban: an item the other person took out goes in again as a new one, under a code of its own", async () => {
    const start = await read(first);
    expect((await save(first, [...draft(start), extra()], start)).status).toBe(200);
    const opened = await read(second);
    const isExtra = (i: { name?: string }) => i.name === NAME;
    expect(
      (
        await save(
          first,
          draft(opened).filter((i) => !isExtra(i)),
          opened,
        )
      ).status,
    ).toBe(200);
    const now = await read(second);
    const mine = draft(opened).map((i) => (isExtra(i) ? { ...extra(), rateBasisPoints: 40 } : i));
    expect((await save(second, mine, now)).status).toBe(200);
    const kept = (await read(first)).items.find(isExtra)!;
    expect(kept.rateBasisPoints).toBe(40);
    expect(kept.code).not.toBe(opened.items.find(isExtra)!.code);
  });

  it("giu-ban: the broker fee goes in again as the broker fee, and the call calculator reads its rate", async () => {
    const start = await read(first);
    expect(
      (
        await save(
          first,
          draft(start).filter((i) => i.code !== "brokerage"),
          start,
        )
      ).status,
    ).toBe(200);
    // Not even a removed broker fee comes back on its own: a draft made before the removal is refused.
    expect((await save(second, draft(start, 200), start)).status).toBe(409);
    const now = await read(second);
    expect(
      (await save(second, draft(start, 200), now)).status,
      "giu-ban: phí môi giới không vào lại được",
    ).toBe(200);
    const { items } = await read(first);
    expect(items.map((i) => [i.code, i.rateBasisPoints])).toEqual(
      draft(start, 200).map((i) => [i.code, i.rateBasisPoints]),
    );
    expect(calcStart("Included", items).broker, "máy tính lúc gọi đọc mức khác").toBe("2");
    // It alone is let in by its code: no other code the company does not hold is.
    const last = await read(second);
    const strange = await save(second, [...draft(last), { code: "k9", ...extra() }], last);
    expect(strange.status).toBe(400);
    expect(await strange.json()).toMatchObject({ problems: [{ problem: "unknown-item" }] });
  });
});

describe("custom field", () => {
  let id: string;
  let turn = 0;
  const edit = (cookie: string, body: unknown, d = doors) =>
    answered(d.layer.edit(request(`${LAYER}/fields/${id}`, "PATCH", body, cookie), "fields", id));
  const read = async (cookie: string) =>
    (await (
      await doors.layer.read(request(LAYER, "GET", undefined, cookie))
    ).json()) as CompanyLayer;
  const held = async (cookie: string) => (await read(cookie)).fields.find((f) => f.code === id)!;
  const stored = async () =>
    (
      await w.db.owner.query<{ name: string; options: string[] }>(
        "select name, options from company_fields where company_id = $1 and code = $2",
        [w.A, id],
      )
    ).rows[0]!;
  const LIST = ["Hồ", "Phố"];
  const MORE = [...LIST, "Biển"];
  let NAME: string;

  beforeEach(async () => {
    turn += 1;
    NAME = `Tầm nhìn ${turn}`;
    const made = await doors.layer.add(
      request(
        `${LAYER}/fields`,
        "POST",
        { name: NAME, kind: "single_select", options: LIST },
        first,
      ),
      "fields",
    );
    if (made.status !== 201) throw new Error(`DO-HONG: adding the field answered ${made.status}`);
    id = ((await made.json()) as { id: string }).id;
  });

  it("doi-ten-giu-lua-chon: a new name from a screen opened before keeps the option added meanwhile, in the grid and in the dialog", async () => {
    const seen = await held(second);
    expect((await edit(first, { options: MORE, seenOptions: LIST })).status).toBe(200);
    const cell = layerCellRequest("fields", { id }, `${NAME} a`)!;
    const inGrid = await edit(second, cell.body);
    const afterGrid = await stored();
    expect(afterGrid.options, "doi-ten-giu-lua-chon: mất lựa chọn").toEqual(MORE);
    expect(afterGrid.name).toBe(`${NAME} a`);
    expect(inGrid.status).toBe(200);
    const dialog = fieldEditRequest(seen, { name: `${NAME} b`, options: seen.options });
    expect((await edit(second, dialog)).status).toBe(200);
    const afterDialog = await stored();
    expect(afterDialog.options, "doi-ten-giu-lua-chon: mất lựa chọn").toEqual(MORE);
    expect(afterDialog.name).toBe(`${NAME} b`);
  });

  it("lua-chon-ban-cu: a new list made from an old one is refused whole; one that does not say what it saw too", async () => {
    const seen = await held(second);
    expect((await edit(first, { options: MORE, seenOptions: LIST })).status).toBe(200);
    const mine = [...LIST, "Vườn"];
    const res = await edit(second, fieldEditRequest(seen, { name: `${NAME} a`, options: mine }));
    expect(await stored(), "lua-chon-ban-cu: mất lựa chọn người trước thêm").toEqual({
      name: NAME,
      options: MORE,
    });
    expect(res.status).toBe(409);
    expect(await res.json()).toEqual({
      error: "options-changed",
      field: { name: NAME, options: MORE },
    });
    expect((await edit(second, { options: mine })).status).toBe(400);
    expect(await stored()).toEqual({ name: NAME, options: MORE });
    expect((await edit(second, { options: mine, seenOptions: MORE })).status).toBe(200);
    expect(await stored()).toEqual({ name: NAME, options: mine });
  });

  it("cung-luc: two lists at once, one goes in; a name and a list at once, both stay, whichever came first", async () => {
    const at = /update company_fields/;
    const [a, b] = await together(
      "two lists",
      at,
      (d) => edit(first, { options: MORE, seenOptions: LIST }, d),
      () => edit(second, { options: [...LIST, "Vườn"], seenOptions: LIST }),
    );
    expect((await stored()).options, "cung-luc: mất một phần").toEqual(MORE);
    expect([a.status, b.status]).toEqual([200, 409]);

    const five = [...MORE, "Núi"];
    const [c, e] = await together(
      "list then name",
      at,
      (d) => edit(first, { options: five, seenOptions: MORE }, d),
      () => edit(second, { name: `${NAME} a` }),
    );
    expect(await stored(), "cung-luc: mất một phần").toEqual({ name: `${NAME} a`, options: five });
    expect([c.status, e.status]).toEqual([200, 200]);

    const [f, g] = await together(
      "name then list",
      at,
      (d) => edit(first, { name: `${NAME} b` }, d),
      () => edit(second, { options: LIST, seenOptions: five }),
    );
    expect(await stored(), "cung-luc: mất một phần").toEqual({ name: `${NAME} b`, options: LIST });
    expect([f.status, g.status]).toEqual([200, 200]);
  });

  it("bam-lai: the same list sent twice is saved once and refused never", async () => {
    const body = { options: MORE, seenOptions: LIST };
    expect((await edit(first, body)).status).toBe(200);
    const once = [await stored(), await audits()];
    expect((await edit(first, body)).status, "bam-lai: bị báo về chính mình").toBe(200);
    expect([await stored(), await audits()]).toEqual(once);
  });
});
