// Row ZL-1 (noi-zalo-cua-san, evals E3-E8), migration 064: the brokerage's messaging channel on this lane's Postgres. A
// person acts through the door, withCompany; the messaging service acts through it too, with no person and no company, and
// only by its two functions. Time is moved by the owner, who makes every stored time older.
//   «ai lam duoc gi» — role × table × command, against the table written here.
//   «dich vu noi gi» — what a report may change: only the channel it holds, only the connection of now.
//   «ai giu» — which instance is given a channel or a scan, and when another one may take it.
//   «anh ma» — the image and the name of the person who scanned leave with the end of a scan.
//   «vai cua dich vu» — what the role behind the two functions can reach, and that no column can hold a key.
import { afterEach, describe, expect, it } from "vitest";

import type {
  ChannelReport,
  ServiceAnswer,
  ServiceRequest,
} from "@/modules/messaging/service-protocol";
import { withCompany } from "@/modules/identity/with-company";

import { asPerson, dropWorld, world, type Person, type World } from "./bang-quyen-world";

const worlds: World[] = [];
afterEach(async () => {
  for (const w of worlds.splice(0)) await dropWorld(w);
});
async function make(suffix: string): Promise<World> {
  const w = await world(`zalo_${suffix}`);
  worlds.push(w);
  return w;
}

const ONE = "11111111-1111-4111-8111-111111111111";
const TWO = "22222222-2222-4222-8222-222222222222";
const IMAGE = "iVBORw0KGgo=";

const service = <T>(w: World, fn: Parameters<typeof withCompany<T>>[2]) =>
  withCompany(w.pool, { userId: "", companyId: null }, fn);

/** One call of the service: what it reports, then what it is given, in one transaction as the door does. */
async function call(
  w: World,
  instance: string,
  request: Partial<Omit<ServiceRequest, "instance">> = {},
): Promise<ServiceAnswer> {
  const { holds = [], channels = [], attempts = [] } = request;
  return service(w, async (c) => {
    const report = await c.query("select app.messaging_service_report($1, $2::jsonb) as r", [
      instance,
      JSON.stringify({ channels, attempts }),
    ]);
    const work = await c.query("select app.messaging_service_work($1, $2::jsonb) as r", [
      instance,
      JSON.stringify(holds),
    ]);
    return {
      ...(report.rows[0] as { r: Pick<ServiceAnswer, "accepted"> }).r,
      ...(work.rows[0] as { r: Pick<ServiceAnswer, "channels" | "attempts"> }).r,
    };
  });
}

/** Everything stored about the channels and their scans becomes `seconds` older. */
async function pass(w: World, seconds: number): Promise<void> {
  const older = (cols: string[]) =>
    cols.map((c) => `${c} = ${c} - make_interval(secs => ${seconds})`).join(", ");
  await w.db.owner.query(
    `update messaging_channels set ${older(["state_at", "connected_at", "disconnected_at", "last_message_at", "service_seen_at", "lease_until"])}`,
  );
  await w.db.owner.query(
    `update messaging_channel_codes set ${older(["expires_at", "requested_at", "watched_at"])}`,
  );
}

const ADMIN: Record<"A" | "B", Person> = { A: "CA", B: "Y" };

/** The admin of one company asks for a code: the channel on the first time, and a new scan in place of the last. */
async function ask(w: World, company: "A" | "B" = "A"): Promise<string> {
  const userId = w.id[ADMIN[company]];
  return withCompany(w.pool, { userId, companyId: w[company] }, async (c) => {
    await c.query(
      "insert into messaging_channels (company_id) values ($1) on conflict (company_id) do nothing",
      [w[company]],
    );
    const { rows } = await c.query(
      `insert into messaging_channel_codes (company_id, channel_id, requested_by)
       select company_id, id, $1 from messaging_channels
       on conflict (channel_id) do update set id = gen_random_uuid(), step = 'asking', image = null, name = null,
         expires_at = null, requested_by = excluded.requested_by, requested_at = now(), watched_at = now()
       returning id`,
      [userId],
    );
    return (rows[0] as { id: string }).id;
  });
}

const disconnect = (w: World, company: "A" | "B" = "A") => {
  const userId = w.id[ADMIN[company]];
  return withCompany(w.pool, { userId, companyId: w[company] }, (c) =>
    c.query(
      `update messaging_channels set state = 'disconnected', state_at = now(), expired_reason = null,
              account_name = null, disconnected_by = $1, disconnected_at = now()`,
      [userId],
    ),
  );
};

/** The admin scans and `instance` signs in; returns the generation the product gave. */
async function connect(
  w: World,
  instance = ONE,
  company: "A" | "B" = "A",
): Promise<{ attemptId: string; generation: number }> {
  const attemptId = await ask(w, company);
  const given = await call(w, instance);
  expect(given.attempts.map((a) => a.attemptId)).toContain(attemptId);
  await call(w, instance, { attempts: [{ attemptId, step: "waiting", image: IMAGE }] });
  await call(w, instance, { attempts: [{ attemptId, step: "scanned", name: "[Tên]" }] });
  const { accepted } = await call(w, instance, {
    attempts: [{ attemptId, step: "connected", name: "[Tên] Zalo" }],
  });
  expect(accepted).toHaveLength(1);
  return accepted[0]!;
}

type Row = Record<string, unknown> & { id: string; state: string; generation: number };
const channel = async (w: World, company: "A" | "B" = "A"): Promise<Row> =>
  (
    await w.db.owner.query<Row>("select * from messaging_channels where company_id = $1", [
      w[company],
    ])
  ).rows[0]!;
const scan = async (w: World, company: "A" | "B" = "A") =>
  (
    await w.db.owner.query<{ id: string; step: string; image: string | null; name: string | null }>(
      "select id, step, image, name from messaging_channel_codes where company_id = $1",
      [w[company]],
    )
  ).rows[0]!;

const said = (
  row: Row,
  state: ChannelReport["state"],
  more: Partial<ChannelReport> = {},
): ChannelReport => ({
  channelId: row.id,
  generation: row.generation,
  state,
  sinceMs: 0,
  ...more,
});
const holdsOf = (w: World, generation: number, company: "A" | "B" = "A") => [
  { companyId: w[company], generation },
];

/** How long ago a stored time was, in whole seconds of the database's own clock. */
async function ago(w: World, column: string): Promise<number> {
  const { rows } = await w.db.owner.query<{ s: number }>(
    `select round(extract(epoch from now() - ${column}))::int as s from messaging_channels where company_id = $1`,
    [w.A],
  );
  return rows[0]!.s;
}

const code = (err: unknown) => (err as { code?: string }).code;

describe("ai lam duoc gi", () => {
  // Rows a person of A gets, or "refused"; null: the statement runs and touches no row.
  const COMMANDS: Record<string, (w: World, who: Person) => [string, unknown[]]> = {
    "channel read": () => ["select id from messaging_channels", []],
    "channel disconnect": (w, who) => [
      `update messaging_channels set state = 'disconnected', state_at = now(), expired_reason = null,
              account_name = null, disconnected_by = $1, disconnected_at = now()`,
      [w.id[who]],
    ],
    "channel mark connected": () => ["update messaging_channels set state = 'connected'", []],
    "channel disconnect as someone else": (w) => [
      `update messaging_channels set state = 'disconnected', account_name = null, disconnected_by = $1,
              disconnected_at = now()`,
      [w.id.X],
    ],
    "channel change what the service writes": () => [
      "update messaging_channels set generation = generation + 1",
      [],
    ],
    "channel delete": () => ["delete from messaging_channels", []],
    "scan read": () => ["select id from messaging_channel_codes", []],
    "scan watch": () => ["update messaging_channel_codes set watched_at = now()", []],
    "scan ask as someone else": (w) => [
      `insert into messaging_channel_codes (company_id, channel_id, requested_by)
       select company_id, id, $1 from messaging_channels`,
      [w.id.X],
    ],
    "scan delete": () => ["delete from messaging_channel_codes", []],
  };
  const ADMIN_GETS: Record<keyof typeof COMMANDS, number | "refused"> = {
    "channel read": 1,
    "channel disconnect": 1,
    "channel mark connected": "refused",
    "channel disconnect as someone else": "refused",
    "channel change what the service writes": "refused",
    "channel delete": "refused",
    "scan read": 1,
    "scan watch": 1,
    "scan ask as someone else": "refused",
    "scan delete": "refused",
  };
  const NO_GRANT = ["channel change what the service writes", "channel delete", "scan delete"];
  /** Everyone else: no row; a statement with no grant at all is refused for them as for the admin. */
  const othersGet = (command: string): number | "refused" =>
    NO_GRANT.includes(command) ? "refused" : 0;

  it("only the company admin of A reads, watches and disconnects; nobody writes what the service reports", async () => {
    const w = await make("vai");
    await connect(w, ONE, "A");
    await connect(w, ONE, "B");
    const seen: Record<string, unknown> = {};
    const want: Record<string, unknown> = {};
    for (const who of ["LA", "BA", "TL", "CA", "X"] as const)
      for (const [command, statement] of Object.entries(COMMANDS)) {
        const [sql, values] = statement(w, who);
        want[`${who} ${command}`] = who === "CA" ? ADMIN_GETS[command] : othersGet(command);
        seen[`${who} ${command}`] = await asPerson(w, who, w.A, async (c) => {
          try {
            return (await c.query(sql, values)).rowCount;
          } catch (err) {
            if (code(err) === "42501") return "refused";
            throw err;
          }
        });
      }
    expect(seen).toEqual(want);
  });

  it("only the company admin adds the channel and a scan of it", async () => {
    const w = await make("them");
    for (const who of ["LA", "BA", "TL", "X"] as const)
      await expect(
        asPerson(w, who, w.A, (c) =>
          c.query("insert into messaging_channels (company_id) values ($1)", [w.A]),
        ),
        who,
      ).rejects.toMatchObject({ code: "42501" });
    await ask(w);
    const { id } = await channel(w);
    for (const who of ["LA", "BA", "TL", "X"] as const)
      await expect(
        asPerson(w, who, w.A, (c) =>
          c.query(
            "insert into messaging_channel_codes (company_id, channel_id, requested_by) values ($1, $2, $3)",
            [w.A, id, w.id[who]],
          ),
        ),
        who,
      ).rejects.toMatchObject({ code: "42501" });
  });

  it("the admin of B reads and changes no row of A, and adds none in A's name", async () => {
    const w = await make("san_khac");
    await connect(w);
    const before = [await channel(w), await scan(w)];
    await withCompany(w.pool, { userId: w.id.Y, companyId: w.B }, async (c) => {
      for (const table of ["messaging_channels", "messaging_channel_codes"])
        expect((await c.query(`select 1 from ${table}`)).rowCount, table).toBe(0);
    });
    expect((await disconnect(w, "B")).rowCount).toBe(0);
    for (const [sql, values] of [
      ["insert into messaging_channels (company_id) values ($1)", [w.A]],
      [
        "insert into messaging_channel_codes (company_id, channel_id, requested_by) values ($1, $2, $3)",
        [w.A, before[0]!.id, w.id.Y],
      ],
    ] as const)
      await expect(asPerson(w, "Y", w.B, (c) => c.query(sql, [...values]))).rejects.toMatchObject({
        code: "42501",
      });
    expect([await channel(w), await scan(w)]).toEqual(before);
  });

  it("an admin who was locked loses the channel at once", async () => {
    const w = await make("khoa");
    await connect(w);
    await w.db.owner.query(
      "update company_members set locked_at = now(), locked_by = $1 where user_id = $2",
      [w.id.X, w.id.CA],
    );
    const seen = await asPerson(w, "CA", w.A, (c) => c.query("select 1 from messaging_channels"));
    expect(seen.rowCount).toBe(0);
  });

  it("both functions of the service refuse anyone signed in, the company admin too", async () => {
    const w = await make("ham");
    for (const sql of [
      "select app.messaging_service_report($1, '{}')",
      "select app.messaging_service_work($1, '[]')",
    ]) {
      await expect(
        asPerson(w, "CA", w.A, (c) => c.query(sql, [ONE])),
        sql,
      ).rejects.toMatchObject({ code: "42501" });
      await expect(
        withCompany(w.pool, { userId: w.id.CA, companyId: null }, (c) => c.query(sql, [ONE])),
        sql,
      ).rejects.toMatchObject({ code: "42501" });
      await expect(
        withCompany(w.pool, { userId: "", companyId: w.A }, (c) => c.query(sql, [ONE])),
        sql,
      ).rejects.toMatchObject({ code: "42501" });
    }
  });
});

describe("dich vu noi gi", () => {
  it("a scan becomes a connection: who asked for it, the name and the first generation", async () => {
    const w = await make("noi");
    const { generation } = await connect(w);
    expect(generation).toBe(1);
    expect(await channel(w)).toMatchObject({
      state: "connected",
      generation: 1,
      account_name: "[Tên] Zalo",
      connected_by: w.id.CA,
      owner_instance: ONE,
      last_message_at: null,
    });
    expect(await scan(w)).toMatchObject({ step: "connected", image: null, name: null });
  });

  it("the same «connected» said twice gives the same generation, and not after a disconnection", async () => {
    const w = await make("hai_lan");
    const first = await connect(w);
    const again = () =>
      call(w, ONE, {
        attempts: [{ attemptId: first.attemptId, step: "connected", name: "[Tên]" }],
      });
    expect((await again()).accepted).toEqual([first]);
    expect((await channel(w)).generation).toBe(1);
    await disconnect(w);
    expect((await again()).accepted).toEqual([]);
    expect((await channel(w)).state).toBe("disconnected");
  });

  it("the company comes from the row: a report that names another company leaves its row byte for byte", async () => {
    const w = await make("ten_san_khac");
    await connect(w, ONE, "A");
    await connect(w, TWO, "B");
    const before = [await channel(w, "B"), await scan(w, "B")];
    const a = await channel(w, "A");
    const lie = { companyId: w.B, company_id: w.B };
    await call(w, ONE, {
      channels: [{ ...said(a, "dropped", { sinceMs: 1000 }), ...lie } as ChannelReport],
    });
    // The channel of B itself, reported by the instance that does not hold it.
    await call(w, ONE, {
      channels: [said(before[0] as Row, "expired", { reason: "kicked" })],
      attempts: [{ attemptId: before[1]!.id, step: "connected", name: "[Tên] khác" }],
    });
    expect([await channel(w, "B"), await scan(w, "B")]).toEqual(before);
    expect((await channel(w, "A")).state).toBe("dropped");
  });

  it("nothing that arrives after a disconnection brings the channel back, also with a second connection open", async () => {
    const w = await make("den_muon");
    await connect(w);
    const old = await channel(w);
    await disconnect(w);
    const off = await channel(w);
    expect(off).toMatchObject({ state: "disconnected", account_name: null });
    for (const state of ["open", "dropped", "expired"] as const)
      await call(w, ONE, { channels: [said(old, state, { lastMessageAgoMs: 0 })] });
    expect(await channel(w)).toEqual(off);

    // Connected again: the report of the first connection says nothing about the second.
    const { generation } = await connect(w);
    expect(generation).toBe(2);
    const now = await channel(w);
    await call(w, ONE, { channels: [said(old, "expired", { reason: "refused" })] });
    expect(await channel(w)).toMatchObject({ state: "connected", state_at: now["state_at"] });
  });

  it("a scan in progress is not accepted once the person asked for another", async () => {
    const w = await make("ma_moi");
    const first = await ask(w);
    await call(w, ONE);
    await ask(w);
    const { accepted } = await call(w, ONE, {
      attempts: [{ attemptId: first, step: "connected", name: "[Tên]" }],
    });
    expect(accepted).toEqual([]);
    expect((await channel(w)).state).toBe("new");
  });

  it("the time of a state is the age the service gives; it moves only when the state changes", async () => {
    const w = await make("tuoi");
    await connect(w);
    await pass(w, 300);
    const row = await channel(w);
    // Alive all along: the service was heard a moment ago.
    await call(w, ONE, { channels: [said(row, "open", { sinceMs: 200_000 })] });
    expect(await ago(w, "state_at")).toBe(300);
    await call(w, ONE, { channels: [said(row, "dropped", { sinceMs: 40_000 })] });
    expect(await ago(w, "state_at")).toBe(40);
    await call(w, ONE, { channels: [said(row, "dropped", { sinceMs: 10_000 })] });
    expect(await ago(w, "state_at")).toBe(40);
    await call(w, ONE, { channels: [said(row, "open", { sinceMs: 5_000 })] });
    expect(await channel(w)).toMatchObject({ state: "connected" });
    expect(await ago(w, "state_at")).toBe(5);
  });

  it("a service that was silent cannot say the connection was lost later than it was last heard", async () => {
    const w = await make("im_lang");
    await connect(w);
    const row = await channel(w);
    await call(w, ONE, { channels: [said(row, "open")] });
    await pass(w, 600);
    await call(w, ONE, { holds: holdsOf(w, 1) });
    await call(w, ONE, { channels: [said(row, "dropped", { sinceMs: 1_000 })] });
    expect(await ago(w, "state_at")).toBe(600);
  });

  it("no age, however large, stores a time before the connection or fails the report", async () => {
    const w = await make("tuoi_lon");
    await connect(w);
    const row = await channel(w);
    await call(w, ONE, {
      channels: [
        said(row, "dropped", {
          sinceMs: Number.MAX_SAFE_INTEGER,
          lastMessageAgoMs: Number.MAX_SAFE_INTEGER,
        }),
      ],
    });
    const after = await channel(w);
    expect(after["state_at"]).toEqual(row["connected_at"]);
    expect(after["last_message_at"]).toEqual(row["connected_at"]);
  });

  it("the newest message keeps its time: an older one never replaces it", async () => {
    const w = await make("tin");
    await connect(w);
    await pass(w, 600);
    const row = await channel(w);
    await call(w, ONE, { channels: [said(row, "open", { lastMessageAgoMs: 60_000 })] });
    expect(await ago(w, "last_message_at")).toBe(60);
    await call(w, ONE, { channels: [said(row, "open", { lastMessageAgoMs: 120_000 })] });
    expect(await ago(w, "last_message_at")).toBe(60);
    await call(w, ONE, { channels: [said(row, "open")] });
    expect(await ago(w, "last_message_at")).toBe(60);
  });

  it("asking for work alone leaves the time the service was last heard about a channel", async () => {
    const w = await make("chi_hoi");
    await connect(w);
    await pass(w, 100);
    const before = (await channel(w))["service_seen_at"];
    await call(w, ONE, { holds: holdsOf(w, 1) });
    expect((await channel(w))["service_seen_at"]).toEqual(before);
    await call(w, ONE, { channels: [said(await channel(w), "open")] });
    expect(await ago(w, "service_seen_at")).toBe(0);
  });

  it("an expired session keeps its reason, and a new scan brings the channel back", async () => {
    const w = await make("het_phien");
    await connect(w);
    await call(w, ONE, {
      channels: [said(await channel(w), "expired", { reason: "opened-elsewhere" })],
    });
    expect(await channel(w)).toMatchObject({
      state: "expired",
      expired_reason: "opened-elsewhere",
      account_name: "[Tên] Zalo",
    });
    // Expired is the end of that connection: the same instance saying «open» later does not undo it.
    await call(w, ONE, { channels: [said(await channel(w), "open")] });
    expect((await channel(w)).state).toBe("expired");
    expect((await connect(w)).generation).toBe(2);
    expect(await channel(w)).toMatchObject({ state: "connected", expired_reason: null });
  });
});

describe("ai giu", () => {
  const wants = (a: ServiceAnswer) => a.channels.map((c) => c.want);

  it("the instance that signed in keeps the channel, also when it lost its answer or its file", async () => {
    const w = await make("chinh_no");
    await connect(w);
    const { id } = await channel(w);
    const open = { channelId: id, companyId: w.A, generation: 1, want: "open" };
    expect((await call(w, ONE, { holds: holdsOf(w, 1) })).channels).toEqual([open]);
    expect((await call(w, ONE)).channels).toEqual([open]);
    await pass(w, 3600);
    expect((await call(w, ONE, { holds: holdsOf(w, 1) })).channels).toEqual([open]);
  });

  it("a second instance with an empty folder never gets the channel and never ends its session", async () => {
    const w = await make("thu_muc_trong");
    await connect(w);
    for (const silent of [0, 91, 3600]) {
      await pass(w, silent);
      const answer = await call(w, TWO);
      expect(answer.channels, `sau ${silent} giây`).toEqual([]);
      await call(w, TWO, {
        channels: [said(await channel(w), "expired", { reason: "key-missing" })],
      });
      expect((await channel(w)).state, `sau ${silent} giây`).toBe("connected");
    }
    expect((await channel(w))["owner_instance"]).toBe(ONE);
  });

  it("an instance that holds the key file takes the channel only 90 seconds after the first was last heard", async () => {
    const w = await make("thue");
    await connect(w);
    const holds = holdsOf(w, 1);
    await call(w, ONE, { holds });
    await pass(w, 88);
    expect(wants(await call(w, TWO, { holds }))).toEqual([]);
    await pass(w, 3);
    expect(wants(await call(w, TWO, { holds }))).toEqual(["open"]);
    // It reports now, and the first one, back again, waits and is not told to delete its file.
    await call(w, TWO, { channels: [said(await channel(w), "dropped")] });
    expect((await channel(w)).state).toBe("dropped");
    expect(wants(await call(w, ONE, { holds }))).toEqual([]);
    await call(w, ONE, { channels: [said(await channel(w), "open")] });
    expect((await channel(w)).state).toBe("dropped");
  });

  it("it cannot end the session for a missing key either: only the instance that signed in can", async () => {
    const w = await make("mat_chia");
    await connect(w);
    await pass(w, 91);
    await call(w, TWO, { holds: holdsOf(w, 1) });
    const missing = async (instance: string) =>
      call(w, instance, {
        channels: [said(await channel(w), "expired", { reason: "key-missing" })],
      });
    await missing(TWO);
    expect((await channel(w)).state).toBe("connected");
    await pass(w, 91);
    await call(w, ONE);
    await missing(ONE);
    expect(await channel(w)).toMatchObject({ state: "expired", expired_reason: "key-missing" });
  });

  it("whoever still has the file of a connection that ended, or of an earlier one, is told to close it", async () => {
    const w = await make("dong");
    await connect(w);
    await disconnect(w);
    // Also an instance that never held the channel.
    for (const instance of [ONE, TWO])
      expect(wants(await call(w, instance, { holds: holdsOf(w, 1) })), instance).toEqual([
        "closed",
      ]);
    expect((await call(w, ONE)).channels).toEqual([]);
    await connect(w);
    expect(wants(await call(w, TWO, { holds: holdsOf(w, 1) }))).toEqual(["closed"]);
    expect(wants(await call(w, ONE, { holds: holdsOf(w, 2) }))).toEqual(["open"]);
  });

  it("a scan is given to one instance; the one that held the channel comes first", async () => {
    const w = await make("lan_quet");
    const attemptId = await ask(w);
    expect((await call(w, ONE)).attempts.map((a) => a.attemptId)).toEqual([attemptId]);
    expect((await call(w, TWO)).attempts).toEqual([]);
    // One that was not given the scan cannot answer for it.
    const { accepted } = await call(w, TWO, {
      attempts: [{ attemptId, step: "connected", name: "[Tên]" }],
    });
    expect(accepted).toEqual([]);
    expect((await scan(w)).step).toBe("asking");
  });

  it("the work of two companies stays apart: each channel and scan carries its own company", async () => {
    const w = await make("hai_san");
    await connect(w, ONE, "A");
    const attemptId = await ask(w, "B");
    const answer = await call(w, ONE, { holds: holdsOf(w, 1) });
    expect(answer.channels).toEqual([
      { channelId: (await channel(w)).id, companyId: w.A, generation: 1, want: "open" },
    ]);
    expect(answer.attempts).toEqual([
      { attemptId, channelId: (await channel(w, "B")).id, companyId: w.B },
    ]);
  });
});

describe("anh ma", () => {
  const waiting = async (w: World) => {
    const attemptId = await ask(w);
    await call(w, ONE);
    await call(w, ONE, { attempts: [{ attemptId, step: "waiting", image: IMAGE }] });
    expect(await scan(w)).toMatchObject({ step: "waiting", image: IMAGE });
    return attemptId;
  };

  it.each(["scanned", "expired", "declined", "failed", "connected"] as const)(
    "the image is gone once the scan is «%s»",
    async (step) => {
      const w = await make(`anh_${step}`);
      const attemptId = await waiting(w);
      await call(w, ONE, { attempts: [{ attemptId, step, name: "[Tên]" }] });
      expect(await scan(w)).toMatchObject({
        step,
        image: null,
        name: step === "scanned" ? "[Tên]" : null,
      });
    },
  );

  it("a scan nobody has watched for 10 seconds is cancelled, and is no longer given out", async () => {
    const w = await make("khong_ai_xem");
    await waiting(w);
    await pass(w, 9);
    expect((await call(w, ONE)).attempts).toHaveLength(1);
    await pass(w, 2);
    expect((await call(w, ONE)).attempts).toEqual([]);
    expect(await scan(w)).toMatchObject({ step: "cancelled", image: null });
  });

  it("a code past its 100 seconds ends by itself for the person who watches, with the service gone", async () => {
    const w = await make("qua_han");
    await waiting(w);
    await pass(w, 101);
    await w.db.owner.query("update messaging_channel_codes set watched_at = now()");
    const ended = await withCompany(w.pool, { userId: w.id.CA, companyId: w.A }, (c) =>
      c.query("select app.messaging_clean_codes() as n"),
    );
    expect(ended.rows).toEqual([{ n: 1 }]);
    expect(await scan(w)).toMatchObject({ step: "expired", image: null });
  });

  it("the cleaning of one company never touches the scan of another", async () => {
    const w = await make("don_san_khac");
    await waiting(w);
    await pass(w, 30);
    const { rows } = await withCompany(w.pool, { userId: w.id.Y, companyId: w.B }, (c) =>
      c.query("select app.messaging_clean_codes() as n"),
    );
    expect(rows).toEqual([{ n: 0 }]);
    expect((await scan(w)).step).toBe("waiting");
  });

  it("the database itself refuses an image outside «waiting» and a name outside «scanned»", async () => {
    const w = await make("rang_buoc");
    await ask(w);
    for (const set of ["image = 'x'", "name = 'x'"])
      await expect(
        w.db.owner.query(`update messaging_channel_codes set ${set}`),
        set,
      ).rejects.toMatchObject({ code: "23514" });
  });
});

describe("vai cua dich vu", () => {
  it("the role behind the two functions reaches the two tables of the connection, the three of the inbox (072), what is known of a person (073), the two of who looks after it (074), and nothing else", async () => {
    const w = await make("vai_dich_vu");
    const { rows } = await w.db.owner.query<{ door: string }>(`
      select c.relname || ' ' || lower(q) as door
        from pg_class c join pg_namespace n on n.oid = c.relnamespace
        cross join unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE']) q
       where n.nspname in ('public', 'app', 'identity') and c.relkind in ('r', 'p', 'v', 'm', 'f')
         and has_table_privilege('quy_hang_messaging', c.oid, q)
       order by 1`);
    expect(rows.map((r) => r.door)).toEqual([
      // A stored entry changes by columns only: how a message left, never its words (hop-thu.db.test.ts).
      // Read by columns as well since row ZL-8a: not which side of a deal an entry belongs to (khach-quyen.db.test.ts).
      "conversation_entries delete",
      "conversation_entries insert",
      "conversation_viewers delete",
      "conversation_viewers insert",
      "conversation_viewers select",
      "conversation_viewers update",
      "conversations delete",
      "conversations insert",
      "conversations select",
      "conversations update",
      "messaging_channel_codes select",
      "messaging_channel_codes update",
      "messaging_channels select",
      "messaging_channels update",
      "messaging_relations delete",
      "messaging_relations insert",
      "messaging_relations select",
      "messaging_relations update",
      "messaging_tasks delete",
      "messaging_tasks insert",
      "messaging_tasks select",
      "messaging_tasks update",
      "number_lookups delete",
      "number_lookups insert",
      "number_lookups select",
      "number_lookups update",
    ]);
    for (const table of ["companies", "contacts", "company_members", "app.permissions"]) {
      await w.db.owner.query("begin");
      await w.db.owner.query("set local role quy_hang_messaging");
      await expect(w.db.owner.query(`select 1 from ${table}`), table).rejects.toMatchObject({
        code: "42501",
      });
      await w.db.owner.query("rollback");
    }
    const role = await w.db.owner.query(
      `select rolcanlogin, rolsuper, rolcreaterole, pg_has_role('quy_hang_login', oid, 'MEMBER') as login_is_member
         from pg_roles where rolname = 'quy_hang_messaging'`,
    );
    expect(role.rows).toEqual([
      { rolcanlogin: false, rolsuper: false, rolcreaterole: false, login_is_member: false },
    ]);
  });

  it("no column holds a key, a message or a sender: every column of the connection is on this list, and what a task holds for a while", async () => {
    const w = await make("cot");
    const { rows } = await w.db.owner.query<{ t: string; cols: string[] }>(`
      select table_name::text as t, array_agg(column_name::text order by column_name::text) as cols
        from information_schema.columns where table_name like 'messaging%' group by 1 order by 1`);
    expect(Object.fromEntries(rows.map((r) => [r.t, r.cols]))).toEqual({
      // Row ZL-8a: which tasks were for a buyer, for the count of the day. No name, no number, nobody's words.
      messaging_buyer_tasks: ["company_id", "handed_over", "task_id"],
      messaging_channel_codes: [
        "channel_id",
        "company_id",
        "expires_at",
        "id",
        "image",
        "name",
        "requested_at",
        "requested_by",
        "step",
        "watched_at",
      ],
      messaging_channels: [
        "account",
        "account_changed_at",
        "account_generation",
        "account_name",
        "account_since",
        "asked_at",
        "can",
        "company_id",
        "connected_at",
        "connected_by",
        "disconnected_at",
        "disconnected_by",
        "erased_at",
        "expired_reason",
        "first_connected_at",
        "gap_from",
        "gap_to",
        "generation",
        "held_until",
        "id",
        "kind",
        "last_message_at",
        "lease_instance",
        "lease_until",
        "out_since",
        "owner_instance",
        "service_seen_at",
        "state",
        "state_at",
      ],
      // Row ZL-4: no name, no number, no Zalo id, no greeting.
      messaging_relations: [
        "account",
        "company_id",
        "confirmed_at",
        "contact_id",
        "conversation_id",
        "found_at",
        "id",
        "invite_task",
        "invited_at",
        "invited_by",
        "looked_at",
        "looked_by",
        "relation",
        "result",
      ],
      // No key, no words: a task points at its message, and what it holds of a person is emptied within 15 minutes.
      messaging_tasks: [
        "account",
        "card",
        "channel_id",
        "code",
        "company_id",
        "contact_id",
        "ended_at",
        "entry_id",
        "entry_kind",
        "found",
        "found_avatar",
        "found_name",
        "granted_at",
        "greeting",
        "id",
        "kind",
        "now_state",
        "phone",
        "placed_at",
        "relation",
        "request_id",
        "requested_by",
        "run",
        "state",
        "why",
        "zalo_user",
      ],
    });
  });
});
