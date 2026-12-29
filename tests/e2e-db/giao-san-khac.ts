// Nobody of another brokerage reads or changes anything here, at any door, with the real ids (row ZL-3, E3, SP-1). The tables
// themselves are measured under the API role in db/tests/cach-ly.sql.
import { randomUUID } from "node:crypto";

import { expect } from "@playwright/test";

import { assignmentOf, hidden, into, pagesOf, type Scenes, writes, written } from "./giao-san";
import { door } from "./hop-thu-san";
import { bytesAt, photosIn, puts, sendsPhotos } from "./the-can-anh-san";

export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E3 · sàn khác không đọc, không đổi được gì", 240_000, async (page, w, browser) => {
  const { G } = w;
  const next = await w.neighbour();
  const G2 = await w.person("TeamLead", "TruongBenCanh", next.companyId);
  const Q2 = await w.person("CompanyAdmin", "QuanTri2BenCanh", next.companyId);
  w.startService();
  await w.connect();
  const a = await w.known("A", 1, "SA5 12.08");
  const known = await writes(w, a.user, "chuoi-cua-chu-nha");
  sendsPhotos(w, a.user, [{}]);
  const [picture] = await photosIn(w, a, 1);
  const stranger = await writes(w, hidden(w, "zalo-la", "0900000005").user, "chuoi-nguoi-la");
  const pages = await pagesOf(browser, page, { G, G2, Q2 });
  // The one who may read it has it open, so that there is a viewer to leak.
  for (const id of [known, stranger])
    expect((await door(page, "POST", `/conversations/${id}/here`, {})).status).toBe(200);

  const before = await written(w);
  let ran = 0;
  for (const who of ["G2", "Q2"] as const)
    for (const id of [known, stranger]) {
      const at = `/conversations/${id}`;
      const press = () => ({ requestId: randomUUID() });
      const doors = [
        ["GET", at],
        ["GET", `/inbox/${a.contactId}`],
        ["GET", `/contacts/${a.contactId}/photos`],
        ["PATCH", at, { status: "done", seenSeq: 1 }],
        ["POST", `${at}/messages`, { ...press(), text: "chào" }],
        // Row ZL-7: a card to look at, a message with one.
        ["GET", `${at}/cards/${a.listing}`],
        [
          "POST",
          `${at}/messages`,
          { ...press(), text: "", card: { listingId: a.listing, digest: "0".repeat(64) } },
        ],
        ["POST", `${at}/notes`, { ...press(), text: "ghi" }],
        ["POST", `${at}/assignment`, { ...press(), to: G2.id, seen: null }],
        [
          "POST",
          `${at}/contact`,
          { ...press(), name: "[Tên]", phone: "0900000009", contactType: "Seller" },
        ],
        ["PATCH", `${at}/contact`, { phone: "0900000009" }],
        ["GET", `${at}/unlock`],
        ["POST", `${at}/unlock`, { ...press(), number: randomUUID() }],
        ["POST", `${at}/here`, {}],
        // Row ZL-6: what an owner wrote, read, set aside and recorded on a unit.
        ["POST", `${at}/reply`, { about: a.listing }],
        ["POST", `${at}/reply/dismiss`, { suggestionId: randomUUID() }],
        [
          "POST",
          `${at}/reply/record`,
          {
            ...{ ...press(), suggestionId: randomUUID(), listingId: a.listing, version: 1 },
            ...{ as: "offered", outcome: "PriceKept", price: null },
          },
        ],
        ["POST", "/find", { ...press(), contactId: a.contactId, phone: 0 }],
      ] as const;
      for (const [method, path, data] of doors) {
        const said = await door(pages[who], method, path, data);
        const cell = `${who} ${method} ${path}`;
        expect([403, 404], `${cell}: ${said.text}`).toContain(said.status);
        for (const secret of ["chuoi-", "[Tên] A", G.name])
          expect(said.text, cell).not.toContain(secret);
        ran += 1;
      }
    }
  for (const who of ["G2", "Q2"] as const) {
    const [list, people] = [
      await door(pages[who], "GET", "/inbox"),
      await door(pages[who], "GET", "/conversations/assignees"),
    ];
    expect(list.body["conversations"]).toEqual([]);
    expect(people.status).toBe(200);
    expect(list.text).not.toContain(G.id);
    expect(people.text, "assignee of another company").not.toContain(G.id);
  }
  expect(ran).toBe(2 * 2 * 18);
  // Its photo is not told either, and goes into no unit (row ZL-7).
  for (const who of ["G2", "Q2"] as const) {
    for (const size of ["small", "large"] as const)
      expect([403, 404], `${who} ${size}`).toContain(
        (await bytesAt(pages[who], picture!, size)).status,
      );
    expect([403, 404], who).toContain((await puts(pages[who], picture!, a.listing)).status);
  }
  expect(await written(w), "another company wrote something").toEqual(before);

  const outside = {
    requestId: randomUUID(),
    to: next.agent.id,
    seen: await assignmentOf(w, known),
  };
  expect(
    await door(page, "POST", `/conversations/${known}/assignment`, outside),
    "assignee of another company",
  ).toMatchObject({
    status: 409,
    body: { why: "not-a-member" },
  });
  expect(await written(w), "assignee of another company").toEqual(before);
});

scene(
  "E3 · người hai sàn đổi sàn thì chỉ thấy sàn đang chọn",
  240_000,
  async (page, w, browser) => {
    const { G } = w;
    const next = await w.neighbour();
    const G2 = await w.person("TeamLead", "TruongBenCanh", next.companyId);
    w.startService();
    await w.connect();
    await w.connect("own-2", next.admin);
    const theirs = (await w.rows(
      `insert into contacts (company_id, full_name, contact_types, phones, phone_key, created_by, lead_source)
     values ($1, $2, $3, $4, $4, $5, 'Referral') returning id`,
      [next.companyId, "[Tên] B", ["Seller"], "0900000002", next.admin.id],
    )) as { id: string }[];
    const theirId = theirs[0]!.id;
    await w.unit(next.agent, "S2 03.11", [theirId], { companyId: next.companyId });
    w.zalo.addPerson({ user: "zalo-b", phone: "0900000002", shows: "0900000002" });
    const a = await w.known("A", 1, "SA5 12.08");
    // Without a receiver the fake Zalo gives a message to every account that is connected, this one's neighbour too.
    w.zalo.message({ from: a.user, text: "chuoi-san-nay", to: "own-1" });
    w.zalo.message({ from: "zalo-b", text: "chuoi-san-kia", to: "own-2" });

    const pages = await pagesOf(browser, page, { G2, G });
    // After signing in: choosing a brokerage first is not what this scene measures.
    await w.owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, '{TeamLead}')",
      [next.companyId, G.id, G.name],
    );
    await expect(async () => {
      expect((await door(page, "GET", "/inbox")).text).toContain("chuoi-san-kia");
    }).toPass();
    const [there] = await w.rows<{ id: string }>(
      "select id from conversations where company_id = $1",
      [next.companyId],
    );
    expect((await door(page, "POST", `/conversations/${there!.id}/here`, {})).status).toBe(200);
    for (const [companyId, has, hasNot] of [
      [w.companyId, "chuoi-san-nay", "chuoi-san-kia"],
      [next.companyId, "chuoi-san-kia", "chuoi-san-nay"],
      [w.companyId, "chuoi-san-nay", "chuoi-san-kia"],
    ] as const) {
      const switched = await pages.G.request.put("/api/v1/auth/session/company", {
        data: { companyId },
      });
      expect(switched.status(), await switched.text()).toBe(200);
      const { text } = await door(pages.G, "GET", "/inbox");
      expect(text).toContain(has);
      expect(text, "a conversation of the other company").not.toContain(hasNot);
    }
    const here = await door(pages.G, "POST", `/conversations/${there!.id}/here`, {});
    expect(here.status).toBe(404);
    expect(here.text, "who has it open at the other company").not.toContain(G2.name);
  },
);
