// Roadmap row 16 (gui-link) E4 on this lane's Postgres: who reads which share links, through the real read door
// GET /api/v1/share-links (identity door, withCompany under the API role) and straight at the database under the app
// role. Company A: the buyer agent BA sent two links, the list agent LA one; B holds one link of its own.
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { openDoor } from "@/modules/identity/action-door";
import { createAuthHandlers, tokenFrom } from "@/modules/identity/http";
import type { LoginDeps } from "@/modules/identity/login";
import type { ActionName } from "@/modules/identity/permissions";
import { captureSender } from "@/modules/identity/sender";
import { withCompany } from "@/modules/identity/with-company";
import { createListShareLinksHandler } from "@/modules/sharing/list-share-links";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ORIGIN = "http://127.0.0.1:3487";
const req = (url: string, method: string, body?: unknown, cookie?: string) =>
  new Request(url, {
    method,
    headers: { "content-type": "application/json", ...(cookie ? { cookie } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });

async function readWorld(suffix: string, breakFile?: string) {
  const w = await world(`gui_link_xem_${suffix}`, breakFile);
  worlds.push(w);
  const o = w.db.owner;
  const link = async (company: string, sender: string, n: number) =>
    (
      await o.query<{ id: string }>(
        "insert into share_link (company_id, sender_id, code) values ($1, $2, $3) returning id",
        [company, sender, `XEM${n}`.padEnd(22, "x")],
      )
    ).rows[0]!.id;
  const links = {
    ba: [await link(w.A, w.id.BA, 1), await link(w.A, w.id.BA, 2)],
    la: [await link(w.A, w.id.LA, 3)],
    b: [await link(w.B, w.id.Y, 4)],
  };
  const sent = captureSender();
  const deps: LoginDeps = { pool: w.pool, secret: "test-secret-gui-link-xem", sender: sent.sender };
  const auth = createAuthHandlers(() => deps);
  const signIn = async (who: Person, company: string): Promise<string> => {
    const email = w.email[who];
    await auth.requestCode(req(`${ORIGIN}/api/v1/auth/code`, "POST", { email }));
    const mail = [...sent.sent].reverse().find((m) => m.email === email);
    const otp = mail?.text.match(/\b\d{6}\b/)?.[0];
    const res = await auth.verifyCode(
      req(`${ORIGIN}/api/v1/auth/session`, "POST", { email, code: otp }),
    );
    if (!res.ok) throw new Error(`đăng nhập ${who} trả ${res.status}`);
    const cookie = (res.headers.get("set-cookie") ?? "").split(";")[0]!;
    const json = (await res.json()) as { company: { id: string } | null };
    if (json.company?.id !== company) {
      const chosen = await auth.chooseCompany(
        req(`${ORIGIN}/api/v1/auth/session/company`, "PUT", { companyId: company }, cookie),
      );
      if (!chosen.ok) throw new Error(`chọn sàn của ${who} trả ${chosen.status}`);
    }
    return cookie;
  };
  const door = (r: Request, action: ActionName) => openDoor(() => w.pool, tokenFrom(r), action);
  const list = createListShareLinksHandler({ door, withCompany });
  return { w, links, signIn, list };
}

/**
 * E4's table, written before the code: the ids each person reads through the door, and what the buyer agent reads at
 * the database. Returns what differs; nothing when the rules hold AC-4.
 */
async function e4Problems(s: Awaited<ReturnType<typeof readWorld>>): Promise<string[]> {
  const { w, links } = s;
  const problems: string[] = [];
  const ids = async (who: Person) => {
    const res = await s.list(
      req(`${ORIGIN}/api/v1/share-links`, "GET", undefined, await s.signIn(who, w.A)),
    );
    if (res.status !== 200) return res.status;
    return ((await res.json()) as { links: { id: string }[] }).links.map((l) => l.id).sort();
  };
  const ba = await ids("BA");
  if (Array.isArray(ba) && ba.some((x) => !links.ba.includes(x)))
    problems.push("BuyerAgent read another person's share link");
  else if (JSON.stringify(ba) !== JSON.stringify([...links.ba].sort()))
    problems.push(`BA: ${JSON.stringify(ba)}`);
  const la = await ids("LA");
  if (JSON.stringify(la) !== JSON.stringify(links.la)) problems.push(`LA: ${JSON.stringify(la)}`);
  const tl = await ids("TL");
  if (JSON.stringify(tl) !== JSON.stringify([...links.ba, ...links.la].sort()))
    problems.push(`TL: ${JSON.stringify(tl)}`);
  const ca = await ids("CA");
  if (ca !== 403) problems.push(`CA: ${JSON.stringify(ca)}`);
  const raw = await asPerson(
    w,
    "BA",
    w.A,
    async (c) => (await c.query("select * from share_link")).rows.length,
  );
  if (raw === 3) problems.push("own scope saw 3 rows at the database");
  else if (raw !== 2) problems.push(`BA at the database: ${raw}`);
  return problems;
}

describe("gui-link-quyen-xem", () => {
  it("E4: a buyer agent reads its two links, a list agent its one, a team lead three, the company admin none", async () => {
    expect(await e4Problems(await readWorld("e4"))).toEqual([]);
  });

  it("E4 break: listShareLinks for the whole company given to the buyer agent is named", async () => {
    expect(await e4Problems(await readWorld("e4_ca_san", "gui-link-xem-ca-san"))).toContain(
      "BuyerAgent read another person's share link",
    );
  });

  it("E4 break: a read rule without the sender is named at the database", async () => {
    expect(
      await e4Problems(await readWorld("e4_nguoi_gui", "gui-link-bo-dieu-kien-nguoi-gui")),
    ).toContain("own scope saw 3 rows at the database");
  });
});
