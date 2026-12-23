// Row ZL-1 (noi-zalo-cua-san, evals E1-E8): what the doors of the messaging channel do to the rows of this lane's Postgres.
// The person's handlers and the service's handler are the real ones; only who is calling is given, because the sign-in
// and the refusal of the other roles are measured in bang-quyen-api.db.test.ts.
import { afterEach, describe, expect, it } from "vitest";

import type { ChannelView, CodeView } from "@/modules/messaging/channel";
import { createChannelHandlers } from "@/modules/messaging/channel-http";
import { createServiceHandler } from "@/modules/messaging/service-http";
import type { ServiceAnswer, ServiceRequest } from "@/modules/messaging/service-protocol";
import { withCompany } from "@/modules/identity/with-company";

import { dropWorld, world, type Person, type World } from "./bang-quyen-world";
import { count } from "./helpers";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});

const ONE = "11111111-1111-4111-8111-111111111111";
const IMAGE = "iVBORw0KGgo=";
const KEY = "k".repeat(32);

const post = (body: unknown = {}, headers: Record<string, string> = {}) =>
  new Request("http://127.0.0.1/api/v1/messaging", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });

async function setup(suffix: string) {
  const w = await world(`zalo_api_${suffix}`);
  worlds.push(w);
  /** The four doors as `who`, in company A unless another is named. */
  const as = (who: Person, companyId = w.A) => {
    const h = createChannelHandlers({
      door: async () => ({
        pool: w.pool,
        ctx: { userId: w.id[who], companyId },
        scope: "company" as const,
      }),
      withCompany,
    });
    const json = async <T>(answer: Promise<Response>) => (await (await answer).json()) as T;
    return {
      raw: h,
      read: () => json<ChannelView>(h.read(new Request("http://127.0.0.1"))),
      code: (fresh = false) => json<CodeView>(h.code(post({ fresh }))),
      watch: (attemptId: string) => json<CodeView>(h.watch(post({ attemptId }))),
      disconnect: () => json<ChannelView>(h.disconnect(post())),
    };
  };
  const handler = createServiceHandler({ key: () => KEY, pool: () => w.pool, withCompany });
  const service = async (request: Partial<ServiceRequest> = {}) => {
    const res = await handler(
      post(
        { instance: ONE, holds: [], channels: [], attempts: [], ...request },
        { authorization: `Bearer ${KEY}` },
      ),
    );
    expect(res.status).toBe(200);
    return (await res.json()) as ServiceAnswer;
  };
  /** Connects company A's channel through a scan, as the service would. */
  const connect = async () => {
    const { attemptId } = await as("CA").code();
    await service();
    await service({ attempts: [{ attemptId, step: "connected", name: "[Tên] Zalo" }] });
    return attemptId;
  };
  return { w, as, service, connect };
}

/** Every stored time of the channels and the scans becomes `seconds` older. */
async function pass(w: World, seconds: number) {
  await w.db.owner.query(
    `update messaging_channels set state_at = state_at - make_interval(secs => $1),
       service_seen_at = service_seen_at - make_interval(secs => $1)`,
    [seconds],
  );
  await w.db.owner.query(
    `update messaging_channel_codes set requested_at = requested_at - make_interval(secs => $1),
       watched_at = watched_at - make_interval(secs => $1), expires_at = expires_at - make_interval(secs => $1)`,
    [seconds],
  );
}
const images = (w: World) =>
  count(w.db.owner, "select count(*) as n from messaging_channel_codes where image is not null");

describe("noi", () => {
  it("a company with no channel reads «new», and reading writes nothing", async () => {
    const { w, as } = await setup("moi");
    expect(await as("CA").read()).toEqual({ state: "new", notice: null });
    expect(await count(w.db.owner, "select count(*) as n from messaging_channels")).toBe(0);
  });

  it("goes from the code to the connection, and says who connected and which account", async () => {
    const { as, service } = await setup("noi");
    const ca = as("CA");
    const asked = await ca.code();
    expect(asked.step).toBe("asking");
    const { attemptId } = asked;
    expect((await service()).attempts).toEqual([expect.objectContaining({ attemptId })]);

    await service({ attempts: [{ attemptId, step: "waiting", image: IMAGE }] });
    expect(await ca.watch(attemptId)).toMatchObject({ attemptId, step: "waiting", image: IMAGE });
    await service({ attempts: [{ attemptId, step: "scanned", name: "[Tên] Zalo" }] });
    expect(await ca.watch(attemptId)).toEqual({ attemptId, step: "scanned", name: "[Tên] Zalo" });
    await service({ attempts: [{ attemptId, step: "connected", name: "[Tên] Zalo" }] });
    expect(await ca.watch(attemptId)).toEqual({ attemptId, step: "connected" });

    const view = await ca.read();
    expect(view).toMatchObject({ state: "connected", accountName: "[Tên] Zalo", notice: null });
    expect(view.connectedBy).toBeTruthy();
    expect(view.connectedAt).toBeTruthy();
  });

  it("while connected, a new code is refused with 409 and nothing changes", async () => {
    const { as, connect } = await setup("trung");
    await connect();
    const before = await as("CA").read();
    expect((await as("CA").raw.code(post({ fresh: true }))).status).toBe(409);
    expect(await as("CA").read()).toEqual(before);
  });
});

describe("lan quet", () => {
  it("joins the scan in progress, and only «new code» replaces it", async () => {
    const { w, as } = await setup("chung");
    const first = await as("CA").code();
    expect((await as("CA").code()).attemptId).toBe(first.attemptId);
    const second = await as("CA").code(true);
    expect(second.attemptId).not.toBe(first.attemptId);
    // Someone still looking at the first is shown the scan of now.
    expect((await as("CA").watch(first.attemptId)).attemptId).toBe(second.attemptId);
    expect(await count(w.db.owner, "select count(*) as n from messaging_channel_codes")).toBe(1);
  });

  it("a late report of the replaced scan changes nothing", async () => {
    const { as, service } = await setup("muon");
    const first = await as("CA").code();
    await service();
    const second = await as("CA").code(true);
    await service({ attempts: [{ attemptId: first.attemptId, step: "connected", name: "[Tên]" }] });
    expect((await as("CA").read()).state).toBe("new");
    expect((await as("CA").watch(second.attemptId)).step).toBe("asking");
  });

  it("the service dies with a code open: the next look at the page leaves no image behind", async () => {
    const { w, as, service } = await setup("chet");
    const { attemptId } = await as("CA").code();
    await service();
    await service({ attempts: [{ attemptId, step: "waiting", image: IMAGE }] });
    expect(await images(w)).toBe(1);
    await pass(w, 600);
    await as("CA").read();
    expect(await images(w)).toBe(0);
  });

  it("a scan of a company that has none is not found", async () => {
    const { as } = await setup("khong");
    expect((await as("CA").raw.watch(post({ attemptId: ONE }))).status).toBe(404);
  });
});

describe("ngat", () => {
  it("says who disconnected, forgets the account and orders the key deleted", async () => {
    const { w, as, service, connect } = await setup("ngat");
    await connect();
    const view = await as("CA").disconnect();
    expect(view.state).toBe("disconnected");
    expect(view.disconnectedBy).toBeTruthy();
    expect(view).not.toHaveProperty("accountName");
    const answer = await service({ holds: [{ companyId: w.A, generation: 1 }] });
    expect(answer.channels).toEqual([expect.objectContaining({ companyId: w.A, want: "closed" })]);
  });

  it("a second press keeps the first person and the first time", async () => {
    const { as, connect } = await setup("hai");
    await connect();
    const first = await as("CA").disconnect();
    expect(await as("CA").disconnect()).toEqual(first);
  });

  it("with nothing to disconnect, nothing is written", async () => {
    const { w, as } = await setup("rong");
    expect(await as("CA").disconnect()).toEqual({ state: "new", notice: null });
    expect(await count(w.db.owner, "select count(*) as n from messaging_channels")).toBe(0);
  });
});

it("the other company sees nothing of it and cannot end it", async () => {
  const { as, connect, w } = await setup("san_khac");
  const attemptId = await connect();
  const other = as("Y", w.B);
  expect(await other.read()).toEqual({ state: "new", notice: null });
  expect((await other.raw.watch(post({ attemptId }))).status).toBe(404);
  await other.disconnect();
  expect((await as("CA").read()).state).toBe("connected");
});
