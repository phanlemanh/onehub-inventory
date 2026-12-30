// Break cases of row 18a (_acceptance/khoa-nguoi-ban-giao/evals.yaml): each of the seven tests/db/pha-thu/pha-thu-*.sql
// files of the row takes one piece of migration 038 away on its own scratch database; the check that measures it in
// tests/db/khoa-ban-giao.db.test.ts goes red with its pinned message.
import { afterEach, describe, expect, it } from "vitest";

import {
  doorsOfLA,
  handOver,
  held,
  lock,
  scene,
  sessionOf,
  signIn,
  snapshot,
  undo,
  dropWorlds,
} from "./khoa-ban-giao-scene";

afterEach(dropWorlds);

// Each break file takes one piece of migration 038 away; the case that measures it goes red with its pinned message.
describe("khoa-nguoi-ban-giao: break cases", () => {
  const redOf = async (run: () => Promise<unknown>): Promise<string> => {
    try {
      await run();
      return "";
    } catch (err) {
      return (err as Error).message;
    }
  };

  it("break pha-thu-allowed-bo-khoa: the locked person is still allowed an action", async () => {
    const s = await scene("khoa_pha_allowed", "pha-thu-allowed-bo-khoa");
    expect(await lock(s.w, "CA", s.w.id.LA)).toBe("ok");
    const r = await doorsOfLA(s, false);
    expect(r.failures.join("\n")).toMatch(/nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn được \w+/);
  });

  it("break pha-thu-luat-doc-bo-khoa: the locked person still reads listings", async () => {
    const s = await scene("khoa_pha_doc", "pha-thu-luat-doc-bo-khoa");
    expect(await lock(s.w, "CA", s.w.id.LA)).toBe("ok");
    const r = await doorsOfLA(s, false);
    expect(r.failures).toContain("nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn đọc được listings");
  });

  // Row ZL-7: the two doors that write beside a line of a conversation, each opened alone, with the unit still in the name of LA.
  it.each([
    ["attachUnitCard", "pha-thu-the-can-bo-luat-ghi"],
    ["addPhotoFromConversation", "pha-thu-anh-tu-tin-bo-luat-ghi"],
  ])(
    "break %s: the locked person still gets through that door, and that one alone",
    async (action, file) => {
      const s = await scene(`khoa_pha_${action.toLowerCase()}`, file);
      expect(await lock(s.w, "CA", s.w.id.LA)).toBe("ok");
      expect((await doorsOfLA(s, false)).failures).toEqual([
        `nguoi-khoa-bi-chan-moi-cua: người bị khoá vẫn qua cửa của ${action}`,
      ]);
    },
  );

  it("break pha-thu-phien-bo-khoa: the session stays on the locked company", async () => {
    const { w } = await scene("khoa_pha_phien", "pha-thu-phien-bo-khoa");
    await signIn(w, w.email.X, "tok-x-1");
    await w.db.owner.query("select app.session_set_company($1, $2)", ["tok-x-1", w.A]);
    expect(await lock(w, "CA", w.id.X)).toBe("ok");
    const red = await redOf(async () =>
      expect(
        (await sessionOf(w, "tok-x-1")).company_id,
        "khoa-day-khoi-phien: phiên vẫn ở sàn đã khoá",
      ).toBeNull(),
    );
    expect(red).toContain("khoa-day-khoi-phien: phiên vẫn ở sàn đã khoá");
  });

  it("break pha-thu-quan-tri-cuoi: the company is left with no working company admin", async () => {
    const { w } = await scene("khoa_pha_qt", "pha-thu-quan-tri-cuoi");
    await lock(w, "CA", w.id.CA);
    const n = (
      await w.db.owner.query<{ n: number }>(
        "select count(*)::int as n from company_members where company_id = $1 and locked_at is null and 'CompanyAdmin' = any (roles)",
        [w.A],
      )
    ).rows[0]!.n;
    const red = await redOf(async () =>
      expect(n, "bien-khoa: sàn không còn Quản trị sàn đang làm").toBeGreaterThan(0),
    );
    expect(red).toContain("bien-khoa: sàn không còn Quản trị sàn đang làm");
  });

  it("break pha-thu-ban-giao-thieu-khach: the four contacts stay with the locked person", async () => {
    const s = await scene("khoa_pha_khach", "pha-thu-ban-giao-thieu-khach");
    expect(await lock(s.w, "CA", s.w.id.LA)).toBe("ok");
    await handOver(s, "TL", s.w.A, s.w.id.LA, s.w.id.X, s.w.id.BA);
    const left = await held(s.w, s.w.id.LA);
    const red = await redOf(async () =>
      expect(left.c, "ban-giao-tron: còn 4 khách đứng tên người đã khoá").toBe(0),
    );
    expect(red).toContain("ban-giao-tron: còn 4 khách đứng tên người đã khoá");
  });

  it("break pha-thu-hoan-tac-de-dong-da-doi: undo overwrites a row changed after the handover", async () => {
    const s = await scene("khoa_pha_hoan", "pha-thu-hoan-tac-de-dong-da-doi");
    const { w } = s;
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const r = await handOver(s, "TL", w.A, w.id.LA, w.id.X, w.id.BA);
    await w.db.owner.query(
      "update listings set list_agent_user_id = $1, list_agent_full_name = '[Tên] TL' where id = $2",
      [w.id.TL, s.listings[0]],
    );
    await undo(s, "TL", w.A, r.handover_id!);
    const k = (
      await w.db.owner.query<{ k: string }>(
        "select list_agent_user_id as k from listings where id = $1",
        [s.listings[0]],
      )
    ).rows[0]!.k;
    const red = await redOf(async () =>
      expect(k, "hoan-tac-chi-dong-chua-doi: hoàn tác ghi đè dòng đã đổi sau bàn giao").toBe(
        w.id.TL,
      ),
    );
    expect(red).toContain("hoan-tac-chi-dong-chua-doi: hoàn tác ghi đè dòng đã đổi sau bàn giao");
  });

  it("break pha-thu-ban-giao-moi-san: a person of another company is handed over", async () => {
    const s = await scene("khoa_pha_san", "pha-thu-ban-giao-moi-san");
    const { w } = s;
    await w.db.owner.query(
      "update company_members set roles = '{CompanyAdmin,TeamLead}' where company_id = $1 and user_id = $2",
      [w.B, w.id.Y],
    );
    expect(await lock(w, "CA", w.id.LA)).toBe("ok");
    const before = await snapshot(w);
    await handOver(s, "Y", w.B, w.id.LA, w.id.X, w.id.X).catch(() => undefined);
    const after = await snapshot(w);
    const red = await redOf(async () =>
      expect(after, "cach-ly-ban-giao: bàn giao được người của sàn khác").toBe(before),
    );
    expect(red).toContain("cach-ly-ban-giao: bàn giao được người của sàn khác");
  });
});
