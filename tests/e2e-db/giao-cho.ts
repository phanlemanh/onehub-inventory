// Whoever gives conversations has three places, each role exactly the conversations of its own (row ZL-3, E1). The sets are
// written here by hand from the criterion.
import { expect } from "@playwright/test";

import { another, door, inboxReady, openInbox } from "./hop-thu-san";
import { hidden, into, letGo, listOf, pagesOf, rowOfTalk, type Scenes, writes } from "./giao-san";

const PLACES = {
  "Của tôi": "/inbox?place=mine",
  "Chưa giao": "/inbox",
  "Tất cả": "/inbox?place=all",
};
export const SCENES: Scenes = {};
const scene = into(SCENES);

scene("E1 · mỗi vai đúng những chỗ của mình", 300_000, async (page, w, browser) => {
  const { D, G, Q, K } = w;
  const L = await w.person("ListAgent", "L");
  const M = await w.person("ListAgent", "M");
  const B = await w.person("ListAgent", "B");
  await w.leads(B, true);

  w.startService();
  await w.connect();
  const talks: Record<string, string> = {};
  const owners = {
    kept: await w.known("Giu", 1, "SA5 12.08"),
    left: await w.known("Het", 2, "S2 03.11"),
    locked: await w.known("Khoa", 3, "S3 05.05", L),
    led: await w.known("Truong", 4, "T1 01.01", M),
  };
  for (const [name, { user }] of Object.entries(owners))
    talks[name] = await writes(w, user, `chuoi-cua-${name}`);
  talks["stranger"] = await writes(
    w,
    hidden(w, "zalo-la", "0900000005").user,
    "chuoi-cua-stranger",
  );
  await letGo(w, owners.left.listing);
  await w.owner.query(
    "update company_members set roles = '{TeamLead}' where company_id = $1 and user_id = $2",
    [w.companyId, M.id],
  );

  const pages = await pagesOf(browser, page, { D, Q, G, B, M });
  const lock = await pages.Q.request.post(`/api/v1/members/${L.id}/lock`);
  expect(lock.status(), await lock.text()).toBe(200);

  const every = Object.keys(talks);
  const nobody = ["left", "locked", "stranger"];
  const mine: Record<"G" | "Q" | "B" | "M", string[]> = { G: [], Q: [], B: [], M: ["led"] };
  for (const who of ["G", "Q", "B", "M"] as const) {
    const theirs = pages[who];
    const wants = { "Của tôi": mine[who], "Chưa giao": nobody, "Tất cả": every };
    await openInbox(theirs);
    await expect(rowOfTalk(theirs, talks["left"]!), `${who} starts at «Chưa giao»`).toBeVisible();
    await expect(rowOfTalk(theirs, talks["kept"]!), `${who} starts at «Chưa giao»`).toHaveCount(0);
    for (const [name, address] of Object.entries(PLACES)) {
      // The name of the link and nothing more: a number beside it is another name.
      const link = theirs
        .getByRole("navigation", { name: "Hộp thư" })
        .getByRole("link", { name, exact: true });
      await expect(link, `${who} ${name}`).toHaveAttribute("href", address);
      // Nor is there one that only the eye sees.
      expect((await link.textContent())!.trim(), `${who} ${name}: a count`).toBe(name);
      await theirs.goto(address);
      await inboxReady(theirs);
      const stands = wants[name as keyof typeof wants];
      for (const talk of every)
        await expect(
          rowOfTalk(theirs, talks[talk]!),
          stands.includes(talk)
            ? `conversation in no place: ${talk}, ${who} ${name}`
            : `${talk} is not for ${who} ${name}`,
        ).toHaveCount(stands.includes(talk) ? 1 : 0);
    }
  }
  await pages.G.goto("/inbox?place=all");
  for (const [talk, says] of [
    ["kept", D.name],
    ["led", M.name],
    ...nobody.map((talk) => [talk, "Chưa giao"] as const),
  ] as const)
    await expect(rowOfTalk(pages.G, talks[talk]!), "who looks after it").toContainText(says);

  await openInbox(page);
  for (const name of Object.keys(PLACES))
    await expect(page.getByRole("link", { name, exact: true }), "D has no places").toHaveCount(0);
  expect(await listOf(page)).toEqual([talks["kept"]]);

  const buyers = await another(browser, page, K.email);
  // Row ZL-8a (AC-1): a buyer's agent has the inbox, for their own buyers. Nobody here is one of them, and they have no places.
  await openInbox(buyers);
  for (const name of Object.keys(PLACES))
    await expect(buyers.getByRole("link", { name, exact: true }), "K has no places").toHaveCount(0);
  expect(
    await listOf(buyers),
    "a buyer's agent has a conversation of an owner or a stranger",
  ).toEqual([]);
  const said = await door(buyers, "GET", "/inbox");
  expect(said.status).toBe(200);
  for (const talk of every) expect(said.text, `${talk} is told to K`).not.toContain(talks[talk]!);
});
