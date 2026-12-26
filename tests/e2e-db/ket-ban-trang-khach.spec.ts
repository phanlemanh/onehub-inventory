// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8, eval E8), signed in and signed out, on the lane's Postgres, with the real service in
// front of the fake Zalo: nothing of an owner who was looked up and invited is on a page or behind a door that somebody
// without an account can open. The pages and the doors are read from src/app, so a new one is opened here by itself; one that
// answers a stranger and is not on the list below is red until somebody has looked at it and put it there.
import { expect, request, test } from "@playwright/test";

import { UNASKED } from "../support/fake-zalo-server";
import { signInWithCode } from "./dang-nhap-vai";
import {
  greet,
  look,
  MARK,
  openUnit,
  peopleWorld,
  result,
  SOON,
  ways,
  type Way,
} from "./ket-ban-san";

const NAME = "[Tên] chuoi-ten-tren-zalo";
const PICTURE = "https://chuoi-anh.zdn.vn/a.png";
const GREETING = "Chào chị, chuoi-loi-chao ạ.";
/** What answers a stranger today, and why it may. No customer page exists yet. */
const OPEN = [
  // The title of the home page and nothing under it.
  "/(app) 200",
  // Prototypes on made-up units; src/proxy.ts answers 404 for them in production.
  "/(app)/proto/[slug] 200",
  "/(app)/proto/permitted-actions 200",
  // The sign-in itself, and the health of the deploy.
  "POST /api/v1/auth/code 400",
  "POST /api/v1/auth/session 400",
  "DELETE /api/v1/auth/session 200",
  "GET /api/v1/health 200",
  // Old addresses that only say where the page is now.
  "GET /company-layer 308",
  "/login 200",
  "GET /members 308",
];
/** A door that reads what was sent before it asks who sent it gets something it can read: it must refuse the person. */
const BODIES: Record<string, object> = {
  "PATCH /api/v1/listings/[id]": { version: 1, change: { field: "ownerConfirmed" } },
};
const at = peopleWorld();

test("a stranger opens every page and every door: only the known ones answer, and none says a word of the owner", async ({
  page,
  baseURL,
}) => {
  test.setTimeout(300_000);
  await page.route("https://*.zdn.vn/**", (route) => route.abort());
  const who = await at.person(93);
  at.w.zalo.addPerson({
    ...{ user: "chuoi-ma-nguoi-93", phone: who.phone, name: NAME },
    ...{ avatarUrl: PICTURE, relation: "none" },
  });
  const stranger = await request.newContext({ baseURL: baseURL! });
  const nobody = "00000000-0000-4000-8000-000000000000";
  const ids: Record<string, string> = {
    ...{ contacts: who.contact, listings: who.listing, owners: who.contact },
    ...{ relations: who.contact, inbox: who.contact },
  };
  const visit = async ({ name, method, path }: Way, by = stranger) => {
    const answer = await by.fetch(path, {
      method,
      maxRedirects: 0,
      ...(method === "GET" ? {} : { data: BODIES[name] ?? {} }),
    });
    const body = `${JSON.stringify(answer.headers())}\n${await answer.text()}`;
    return { status: answer.status(), to: answer.headers()["location"] ?? "", body };
  };
  const all = () =>
    ways((before, part) => (part === "[variant]" ? "full" : (ids[before] ?? nobody)));

  // Before there is anything to find: which of them answer, and every one of them is built by then.
  const answers: string[] = [];
  for (const way of all()) {
    const { status, to, body } = await visit(way);
    const away =
      status === 401 || /^\/login/.test(to) || /url=\/login|NEXT_REDIRECT;[^"]*\/login/.test(body);
    if (!away) answers.push(`${way.name} ${status}`);
  }
  expect(answers).toEqual(OPEN);
  // The door of the service has a key of its own, not a session: without it, refused.
  const service = await stranger.post("/api/v1/messaging/service", { data: {} });
  expect(service.status(), "the door of the service without its key").toBe(401);

  await signInWithCode(page, at.w.D.email);
  await openUnit(page, who.listing);
  await look(page);
  await expect(result(page)).toContainText(NAME, SOON);
  await greet(page, GREETING);
  await expect(result(page)).toContainText(MARK, SOON);
  const [looked] = await at.w.rows<{ id: string; conversation: string }>(
    `select t.id, v.id as conversation from messaging_tasks t join conversations v on v.contact_id = $2
      where t.company_id = $1 and t.kind = 'find-user'`,
    [at.w.companyId, who.contact],
  );
  ids["lookups"] = ids["tasks"] = looked!.id;
  ids["conversations"] = looked!.conversation;

  const marks = [
    NAME,
    PICTURE,
    GREETING,
    who.phone,
    who.phone.slice(1),
    "chuoi-",
    who.name,
    "Đã mời",
  ];
  // Without this the rest would pass on a name that is nowhere, or that this walk cannot read.
  const own = all().find(({ name }) => name === "GET /api/v1/messaging/lookups/[task]")!;
  expect((await visit(own, page.request)).body, "the name is nowhere to be read").toContain(NAME);
  const told: string[] = [];
  for (const way of all()) {
    const { body } = await visit(way);
    for (const mark of [...marks, ...Object.values(UNASKED)])
      if (body.includes(mark)) told.push(`${way.name}: ${mark}`);
  }
  expect(told, "a stranger reads of the owner").toEqual([]);
  await stranger.dispose();
});
