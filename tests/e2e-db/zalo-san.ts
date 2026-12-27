// The world of the brokerage's Zalo tests (row ZL-1): a made-up company with one person per role, a stand-in for Zalo,
// the real service as a process of its own, and between the service and the product a line that keeps every body sent
// and can be cut. Used by zalo-cua-san.spec.ts and, with a break applied, by _acceptance/noi-zalo-cua-san/rang.
import { spawn, type ChildProcess } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { join, resolve } from "node:path";

import { expect, type Page } from "@playwright/test";
import type pg from "pg";

import { SERVICE_KEY } from "../../playwright.db.config";
import type { ServiceAnswer, ServiceRequest } from "../../src/modules/messaging/service-protocol";
import { startFakeZalo } from "../support/fake-zalo-server";
import { tempDir } from "../support/temp-dir";
import { signInWithCode } from "./dang-nhap-vai";

export type Role = "ListAgent" | "BuyerAgent" | "TeamLead" | "CompanyAdmin";
export const ROLES: Role[] = ["ListAgent", "BuyerAgent", "TeamLead", "CompanyAdmin"];
export const PAGE = "/settings/zalo";
export const DOOR = "/api/v1/messaging/channel";
const SERVICE_DOOR = "/api/v1/messaging/service";
const FAKE_MAIN = resolve("services/zalo/test/main-fake.ts");

export const sleep = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Waits for `check` to be true, and otherwise fails with `message` alone. */
export async function until(
  check: () => boolean | Promise<boolean>,
  message: string,
  ms = 15_000,
): Promise<void> {
  const end = Date.now() + ms;
  while (!(await check())) {
    if (Date.now() > end) throw new Error(message);
    await sleep(100);
  }
}

/** What happens to an answer on its way back: it is lost, comes this many milliseconds late, or neither. */
export type Meddle = (
  answer: ServiceAnswer,
  request: ServiceRequest,
) => "lost" | number | void | Promise<"lost" | number | void>;

/** The line between a service and the product. It leads to the service's one door only, wherever a request asks to go. */
export async function startLine(product: string) {
  const bodies: string[] = [];
  const answers: string[] = [];
  let meddle: Meddle | null = null;
  let cut = false;
  /** What the product is being told: it goes on writing after the service, or this line, has gone. */
  const telling = new Set<Promise<unknown>>();
  async function tell(authorization: string, body: string) {
    const answer = await fetch(new URL(SERVICE_DOOR, product), {
      method: "POST",
      headers: { "content-type": "application/json", authorization },
      body,
    });
    return { ok: answer.ok, status: answer.status, text: await answer.text() };
  }
  const server = createServer(async (request, response) => {
    if (cut) return void request.socket.destroy();
    if (request.url !== SERVICE_DOOR) return void response.writeHead(404).end();
    let body = "";
    for await (const chunk of request) body += String(chunk);
    bodies.push(body);
    try {
      const told = tell(request.headers.authorization ?? "", body);
      telling.add(told);
      const answer = await told.finally(() => telling.delete(told));
      const { text } = answer;
      answers.push(text);
      const fate =
        answer.ok &&
        (await meddle?.(JSON.parse(text) as ServiceAnswer, JSON.parse(body) as ServiceRequest));
      if (cut || fate === "lost") return void request.socket.destroy();
      if (fate) await sleep(fate);
      response.writeHead(answer.status, { "content-type": "application/json" }).end(text);
    } catch {
      request.socket.destroy();
    }
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    bodies,
    /** What the product answered, whether it arrived or not. */
    answers,
    /** The product did its part each time; `how` says what becomes of its answer. */
    meddle: (how: Meddle | null) => void (meddle = how),
    /** Loses the next answers that `of` names, this many. */
    lose(times: number, of: (answer: ServiceAnswer) => unknown = () => true) {
      let left = times;
      meddle = (answer) => (left > 0 && of(answer) ? ((left -= 1), "lost") : undefined);
    },
    cut: () => void (cut = true),
    restore: () => void (cut = false),
    last: () => JSON.parse(bodies.at(-1)!) as ServiceRequest,
    /** Nothing the product was told is still being written when this ends. */
    async stop() {
      server.closeAllConnections();
      await new Promise((done) => server.close(done));
      await Promise.allSettled(telling);
    },
  };
}

export type Line = Awaited<ReturnType<typeof startLine>>;
export type Service = { child: ChildProcess; output: string; ended: Promise<number | null> };
export type World = Awaited<ReturnType<typeof makeWorld>>;

export async function makeWorld(
  owner: pg.Client,
  product: string,
  options: { picture?: string } = {},
) {
  const tag = randomBytes(5).toString("hex");
  const companyId = (
    await owner.query<{ id: string }>("insert into companies (name) values ($1) returning id", [
      `[Sàn ZL ${tag}]`,
    ])
  ).rows[0]!.id;

  async function person(role: Role, name: string, company = companyId) {
    const email = `zl-${name.replace(/\W/g, "")}-${tag}@example.test`.toLowerCase();
    const id = (
      await owner.query<{ id: string }>(
        "insert into identity.users (email, name) values ($1, $2) returning id",
        [email, `[Tên] ${name}`],
      )
    ).rows[0]!.id;
    await owner.query(
      "insert into company_members (company_id, user_id, name, roles) values ($1, $2, $3, $4)",
      [company, id, `[Tên] ${name}`, [role]],
    );
    return { id, email, name: `[Tên] ${name}` };
  }
  const people = {} as Record<Role, Awaited<ReturnType<typeof person>>>;
  for (const role of ROLES) people[role] = await person(role, role);

  const zalo = await startFakeZalo({ picture: options.picture });
  const line = await startLine(product);
  const dir = tempDir("zalo-e2e-");
  const services: Service[] = [];
  const secret = randomBytes(32).toString("base64");

  function startService(changes: Record<string, string> = {}, main = FAKE_MAIN): Service {
    const child = spawn(process.execPath, [main], {
      env: {
        PATH: process.env["PATH"],
        MESSAGING_PRODUCT_URL: line.url,
        MESSAGING_SERVICE_KEY: SERVICE_KEY,
        ZALO_SESSION_KEY: secret,
        ZALO_DATA_DIR: dir,
        FAKE_ZALO_URL: zalo.url,
        ...changes,
      } as unknown as NodeJS.ProcessEnv,
    });
    const service: Service = {
      child,
      output: "",
      ended: new Promise((done) => child.on("close", done)),
    };
    for (const stream of [child.stdout!, child.stderr!])
      stream.on("data", (chunk) => (service.output += String(chunk)));
    services.push(service);
    return service;
  }

  const row = async () =>
    (
      await owner.query<
        Record<string, unknown> & { state: string; generation: number; id: string }
      >("select * from messaging_channels where company_id = $1", [companyId])
    ).rows[0];
  const code = async () =>
    (
      await owner.query<{ id: string; step: string; image: string | null }>(
        "select id, step, image from messaging_channel_codes where company_id = $1",
        [companyId],
      )
    ).rows[0];
  const keyFile = join(dir, `${companyId}.key`);

  return {
    owner,
    companyId,
    people,
    person,
    zalo,
    line,
    dir,
    keyFile,
    secret,
    services,
    startService,
    row,
    code,
    async kill(service: Service) {
      service.child.kill("SIGKILL");
      await service.ended;
    },
    output: () => services.map((s) => s.output).join("\n"),
    keyHash: () =>
      existsSync(keyFile) ? createHash("sha256").update(readFileSync(keyFile)).digest("hex") : null,
    /** Waits for a state of the channel in the database. */
    reaches: (state: string, message: string, ms = 15_000) =>
      until(async () => (await row())?.state === state, message, ms),
    /** Says something to the service's door in the service's own name. */
    async say(report: Partial<ServiceRequest> & { instance: string }) {
      const answer = await fetch(new URL(SERVICE_DOOR, product), {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${SERVICE_KEY}`,
        },
        body: JSON.stringify({ holds: [], channels: [], attempts: [], ...report }),
      });
      return { status: answer.status, body: (await answer.json()) as ServiceAnswer };
    },
    /** The channel as a service left it, without running one. */
    async put(state: "connected" | "dropped" | "expired" | "disconnected", ageMs = 0, more = {}) {
      const values: Record<string, unknown> = {
        company_id: companyId,
        state,
        account_name: state === "disconnected" ? null : "[Tên] Số của sàn",
        connected_by: people.CompanyAdmin.id,
        connected_at: new Date(Date.now() - ageMs - 3_600_000),
        state_at: new Date(Date.now() - ageMs),
        service_seen_at: new Date(),
        generation: 1,
        expired_reason: state === "expired" ? "refused" : null,
        disconnected_by: state === "disconnected" ? people.CompanyAdmin.id : null,
        disconnected_at: state === "disconnected" ? new Date(Date.now() - ageMs) : null,
        ...more,
      };
      const names = Object.keys(values);
      await owner.query("delete from messaging_channel_codes where company_id = $1", [companyId]);
      await owner.query("delete from messaging_channels where company_id = $1", [companyId]);
      await owner.query(
        `insert into messaging_channels (${names.join(", ")}) values (${names.map((_, i) => `$${i + 1}`).join(", ")})`,
        Object.values(values),
      );
    },
    async stop() {
      for (const { child } of services) child.kill("SIGKILL");
      await Promise.all(services.map((s) => s.ended));
      await line.stop();
      await zalo.stop();
      // Every service asks about every channel: the next test must not meet this one's.
      await owner.query("delete from messaging_tasks where company_id = $1", [companyId]);
      await owner.query("delete from conversations where company_id = $1", [companyId]);
      await owner.query("delete from messaging_channel_codes where company_id = $1", [companyId]);
      await owner.query("delete from messaging_channels where company_id = $1", [companyId]);
    },
  };
}

// The page

/** While the page streams in, React keeps a hidden copy of it at the end of the body: only the one people see counts. */
export const settings = (page: Page) =>
  page.locator('[data-slot="channel-settings"]').filter({ visible: true });
export const dialogOf = (page: Page) => page.locator('[data-slot="code-dialog"]');
export const picture = (page: Page) => dialogOf(page).locator("img");
export const rowOf = (page: Page, name: string) => settings(page).locator(`[data-row="${name}"]`);
export const banner = (page: Page) => page.locator('[data-slot="screen-banner"]');
export const button = (page: Page, name: string) => page.getByRole("button", { name, exact: true });

export async function openPage(page: Page): Promise<void> {
  await page.goto(PAGE);
  await expect(settings(page)).toBeVisible();
  await expect(page.locator("html[data-hydrated]")).toBeAttached();
}

export async function enter(page: Page, w: World): Promise<void> {
  await signInWithCode(page, w.people.CompanyAdmin.email);
  await openPage(page);
}

/** Opens the dialog from the state the page is in and waits for the code. */
export async function askForCode(page: Page, label: "Nối Zalo" | "Quét lại mã"): Promise<string> {
  await button(page, label).click();
  await expect(picture(page), "no code within 10 seconds").toBeVisible({ timeout: 10_000 });
  return (await picture(page).getAttribute("src"))!;
}

/** Connects through the doors, without looking at the page; gives the session the stand-in handed out. */
export async function connect(page: Page, w: World, name = "[Tên] Số của sàn"): Promise<string> {
  const answer = await page.request.post(`${DOOR}/code`, { data: { fresh: false } });
  expect(answer.status()).toBe(200);
  const { attemptId } = (await answer.json()) as { attemptId: string };
  await until(async () => {
    // What the open dialog does: a scan nobody watches is given up.
    await page.request.post(`${DOOR}/code/watch`, { data: { attemptId } });
    return (await w.code())?.step === "waiting";
  }, "the code never came");
  w.zalo.scan(name);
  const session = w.zalo.confirm();
  await w.reaches("connected", "still connecting", 8_000);
  await until(() => w.keyHash() !== null, "no key file after connecting");
  return session;
}

// Looking for a text where it must not be

/** Every row of every table of the product, as text. */
async function dump(owner: pg.Client): Promise<string> {
  const { rows } = await owner.query<{ name: string }>(
    `select format('%I.%I', schemaname, tablename) as name from pg_tables
      where schemaname not in ('pg_catalog', 'information_schema')`,
  );
  const parts: string[] = [];
  for (const { name } of rows)
    parts.push(
      ...(await owner.query<{ line: string }>(`select t::text as line from ${name} t`)).rows.map(
        (r) => r.line,
      ),
    );
  return parts.join("\n");
}

export type Place = "database" | "calls" | "log" | "files";

/** The places where `marker` can be read, in the order database, calls, log, files. */
export async function seenIn(w: World, marker: string): Promise<Place[]> {
  // The files are partly raw bytes: one character a byte, and the marker written the same way, or a name with an accent
  // would never be found.
  const files = readdirSync(w.dir).map((name) => readFileSync(join(w.dir, name), "latin1"));
  const places: Record<Place, string> = {
    database: await dump(w.owner),
    calls: w.line.bodies.join("\n"),
    log: w.output(),
    files: files.join("\n"),
  };
  const bytes = Buffer.from(marker, "utf8").toString("latin1");
  return (Object.keys(places) as Place[]).filter((place) =>
    places[place].includes(place === "files" ? bytes : marker),
  );
}

export const modeOf = (path: string) => (statSync(path).mode & 0o777).toString(8);
