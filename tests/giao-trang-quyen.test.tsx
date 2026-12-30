// @vitest-environment jsdom
// Row ZL-3 (hop-thu-giao-va-quyen, E2): the page «Vai và quyền» as it is drawn, with the rows this row turned on or widened. The words
// are written by hand from the table of the contract, never read from the permission table.
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";

import RolesPage from "../src/app/(app)/settings/roles/page";

const session = vi.hoisted(() => ({ roles: ["CompanyAdmin"] }));
vi.mock("server-only", () => ({}));
vi.mock("../src/modules/identity/server", () => ({
  currentSession: async () => ({ userId: "q", company: { id: "s" }, roles: session.roles }),
}));

afterEach(cleanup);

// Row ZL-8a (ket-ban-va-nhan-tin-khach): a buyer's agent has the first six for the buyers they look after.
const WANTED: Record<string, string> = {
  viewConversations:
    "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn · Quản trị sàn: Toàn sàn",
  sendMessage:
    "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn · Quản trị sàn: Toàn sàn",
  addInternalNote:
    "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn · Quản trị sàn: Toàn sàn",
  changeConversationStatus:
    "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn · Quản trị sàn: Toàn sàn",
  findOwnerOnZalo: "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn",
  sendFriendInvitation: "Đầu chủ: Của tôi · Đầu khách: Của tôi · Trưởng nhóm: Toàn sàn",
  assignConversation: "Trưởng nhóm: Toàn sàn · Quản trị sàn: Toàn sàn",
  saveSenderAsContact: "Đầu chủ: Của tôi · Trưởng nhóm: Toàn sàn",
  unlockConversation: "Trưởng nhóm: Toàn sàn",
  // Row ZL-6 (tra-loi-thanh-ket-qua-goi, AC-8): who keeps the unit, and nobody by their role alone.
  readOwnerReply: "Đầu chủ: Của tôi",
  recordOwnerReply: "Đầu chủ: Của tôi",
  setReplyReading: "Quản trị sàn: Toàn sàn",
};

it("the page says who may do each work of the inbox, as the contract has it", async () => {
  const { container } = render(await RolesPage());
  const said = Object.fromEntries(
    Object.keys(WANTED).map((action) => [
      action,
      container.querySelector(`[data-row="${action}"] [data-slot="settings-value"]`)?.textContent,
    ]),
  );
  expect(said, "a work of the inbox is missing or wrong on the page").toEqual(WANTED);
});
