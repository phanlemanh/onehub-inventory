// Break cases of row 18d (_acceptance/nhan-can-va-doi-nguoi-giu/evals.yaml): each of the five
// tests/db/pha-thu/pha-thu-*.sql files of the row takes one piece of migration 054 away on its own scratch database; the
// check that measures it in tests/db/nhan-can-doi-nguoi-giu.db.test.ts goes red with its pinned message. Each test is
// named after its break file, so the row's runner picks it out by that name.
import { afterEach, describe, expect, it, vi } from "vitest";

import { dropWorlds } from "./khoa-ban-giao-scene";
import {
  checkChanSuaThang,
  checkDoiTuBanCu,
  checkHaiNguoi,
  checkNhanCan,
  checkRecipients,
  keeperScene,
} from "./nhan-can-doi-nguoi-giu-scene";

// The handlers import server doors; outside Next.js their "server-only" guard has nothing to guard.
vi.mock("server-only", () => ({}));

afterEach(dropWorlds);

/** The message a check fails with, or "" when it passes. */
const redOf = async (run: () => Promise<unknown>): Promise<string> => {
  try {
    await run();
    return "";
  } catch (err) {
    return (err as Error).message;
  }
};

describe("row 18d: break cases of migration 054", () => {
  it("break pha-thu-nhan-de-nguoi-giu: a claim takes a unit somebody keeps", async () => {
    const s = await keeperScene("giu_pha_nhan_de", "pha-thu-nhan-de-nguoi-giu");
    expect(await redOf(() => checkNhanCan(s))).toContain("nhan-can: nhận đè căn đã có người giữ");
  });

  it("break pha-thu-khong-khoa-dong: two people both become the keeper", async () => {
    const s = await keeperScene("giu_pha_khoa_dong", "pha-thu-khong-khoa-dong");
    expect(await redOf(() => checkHaiNguoi(s, 3))).toContain(
      "hai-nguoi-cung-nhan: hai người cùng thành người giữ",
    );
  });

  it("break pha-thu-doi-bo-from: a stale box overwrites the new keeper", async () => {
    const s = await keeperScene("giu_pha_bo_from", "pha-thu-doi-bo-from");
    expect(await redOf(() => checkDoiTuBanCu(s))).toContain(
      "doi-tu-ban-cu: bản cũ ghi đè người giữ mới",
    );
  });

  it("break pha-thu-bo-trigger: the API role writes the keeper columns directly", async () => {
    const s = await keeperScene("giu_pha_bo_trigger", "pha-thu-bo-trigger");
    expect(await redOf(() => checkChanSuaThang(s))).toContain(
      "chan-sua-thang: vai API đổi thẳng được người giữ",
    );
  });

  it("break pha-thu-nguoi-nhan-da-khoa: the keeper changes to a locked person", async () => {
    const s = await keeperScene("giu_pha_da_khoa", "pha-thu-nguoi-nhan-da-khoa");
    expect(await redOf(() => checkRecipients(s))).toContain(
      "ai-lam-duoc: đổi được cho người đã khoá",
    );
  });
});
