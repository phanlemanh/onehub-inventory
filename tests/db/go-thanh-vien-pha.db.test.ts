// Break cases of row 18c (_acceptance/go-thanh-vien/evals.yaml E3, E5, E6, E8, E10, E13): each of the nine
// tests/db/pha-thu/pha-thu-*.sql files of the row takes one piece of migration 050 away on its own scratch database;
// the case of tests/db/go-thanh-vien.db.test.ts that measures it, run unchanged, goes red with its pinned message.
import { afterEach, describe, expect, it } from "vitest";

import {
  bienGo,
  cachLyGo,
  dropWorlds,
  goDongBanGiao,
  goDongMoiCua,
  goKhiConGiu,
  moiLai,
} from "./go-thanh-vien-scene";

afterEach(dropWorlds);

describe("go-thanh-vien: break cases", () => {
  it("pha-thu-mo-khoa-nguoi-da-go: unlock brings a removed person back", async () => {
    await expect(goDongMoiCua("go_pha_mo_khoa", "pha-thu-mo-khoa-nguoi-da-go")).rejects.toThrow(
      "go-dong-moi-cua: mở khoá đưa người đã gỡ về",
    );
  });

  it("pha-thu-go-bo-dem-khach: removal counts units only", async () => {
    await expect(goKhiConGiu("go_pha_khach", "pha-thu-go-bo-dem-khach")).rejects.toThrow(
      "go-khi-con-giu: gỡ được người còn khách đứng tên",
    );
  });

  it("pha-thu-go-dem-can-da-xoa: removal counts removed units", async () => {
    await expect(goKhiConGiu("go_pha_can_xoa", "pha-thu-go-dem-can-da-xoa")).rejects.toThrow(
      "go-khi-con-giu: căn đã xoá chặn gỡ",
    );
  });

  it("pha-thu-go-dem-lien-he-da-go: removal counts removed contacts", async () => {
    await expect(goKhiConGiu("go_pha_lh_go", "pha-thu-go-dem-lien-he-da-go")).rejects.toThrow(
      "go-khi-con-giu: liên hệ đã gỡ chặn gỡ",
    );
  });

  it("pha-thu-go-nguoi-chua-khoa: removal does not ask for the lock", async () => {
    await expect(bienGo("go_pha_chua_khoa", "pha-thu-go-nguoi-chua-khoa")).rejects.toThrow(
      "bien-go: gỡ được người chưa khoá",
    );
  });

  it("pha-thu-hoan-tac-sau-go: undo does not ask whether the giver was removed", async () => {
    await expect(goDongBanGiao("go_pha_hoan_tac", "pha-thu-hoan-tac-sau-go")).rejects.toThrow(
      "go-dong-ban-giao: hoàn tác đưa căn về người đã gỡ",
    );
  });

  it("pha-thu-gan-cho-nguoi-da-go: no guard on the keeper and the owner", async () => {
    await expect(goDongBanGiao("go_pha_gan", "pha-thu-gan-cho-nguoi-da-go")).rejects.toThrow(
      "go-dong-ban-giao: gán được căn cho người đã gỡ",
    );
  });

  it("pha-thu-moi-lai-con-khoa: the invitation revives the row but keeps the lock", async () => {
    await expect(moiLai("go_pha_moi_lai", "pha-thu-moi-lai-con-khoa")).rejects.toThrow(
      "moi-lai-nguoi-da-go: người được mời lại vẫn bị khoá",
    );
  });

  it("pha-thu-go-moi-san: removal does not filter by the session's company", async () => {
    await expect(cachLyGo("go_pha_moi_san", "pha-thu-go-moi-san")).rejects.toThrow(
      "cach-ly-go: gỡ được người của sàn khác",
    );
  });
});
