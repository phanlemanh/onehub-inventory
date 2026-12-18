// Remove a member from the company, on this lane's Postgres (row 18c, _acceptance/go-thanh-vien/evals.yaml E1, E3, E5,
// E6, E8, E10, E12, E13; migration 050). Each `it` carries the name of its case; the cases themselves live in
// go-thanh-vien-scene.ts, so the nine break cases of go-thanh-vien-pha.db.test.ts run exactly these checks on a
// database where one piece of 050 is taken away. People, units and contacts are written through the real doors under
// the API role (see the scene's header for what the owner writes).
import { afterEach, describe, it } from "vitest";

import {
  bienGo,
  cachLyGo,
  doorListClosed,
  dropWorlds,
  goDongBanGiao,
  goDongMoiCua,
  goGhiDong,
  goKhiConGiu,
  moiLai,
  nhatKyGo,
} from "./go-thanh-vien-scene";

afterEach(dropWorlds);

describe("go-thanh-vien (row 18c, migration 050)", () => {
  it("go-ghi-dong", () => goGhiDong("go_ghi"));

  it("go-dong-moi-cua", () => goDongMoiCua("go_cua"));

  it("the door list: after removal every door of the removed person is closed — sign-in, session, member list, pickers, allowed", () =>
    doorListClosed("go_cua_ds"));

  it("go-khi-con-giu", () => goKhiConGiu("go_giu"));

  it("bien-go", () => bienGo("go_bien"));

  it("go-dong-ban-giao", () => goDongBanGiao("go_ban_giao"));

  it("moi-lai-nguoi-da-go", () => moiLai("go_moi_lai"));

  it("nhat-ky-go", () => nhatKyGo("go_nhat_ky"));

  it("cach-ly-go", () => cachLyGo("go_cach_ly"));
});
