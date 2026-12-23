// The red side of the measures: each test applies one break to the product and asks the scene that guards against it to
// fail with its own message. Runs only in the copy of the tree that pha.mjs makes, because it rewrites files of src/ and
// services/; a break of the database is made in this run's scratch database.
import { readFileSync, writeFileSync } from "node:fs";

import { expect, test } from "@playwright/test";
import pg from "pg";

import { DB_URL } from "../../../playwright.db.config";
import { makeWorld, sleep } from "../../../tests/e2e-db/zalo-san";
import { SCENES, type Scene } from "../../../tests/e2e-db/zalo-san-canh";

const MIGRATION = "db/migrations/064_zalo_cua_san.sql";
const RUNNER = "services/zalo/src/channel-runner.ts";
const LOOP = "services/zalo/src/service-loop.ts";
const FAKE = "services/zalo/test/fake-adapter.ts";
const STORE = "src/modules/messaging/channel-store.ts";
const REPORT = "messaging_service_report";
const WORK = "messaging_service_work";
const CLEAN = "messaging_clean_codes";
const IMAGE_RULE = "messaging_channel_codes_image";

type Break = {
  /** A name of SCENES. */
  scene: string;
  /** Every one must be in the failure. */
  want: string[];
  /** `[file, what stands there, what stands there instead]`. */
  files?: [string, string, string][];
  /** The same, in a function of the migration. */
  functions?: [string, string, string][];
  /** A rule of the table that would stop the break before the scene sees it. */
  without?: string;
};

const KEPT_IMAGE: [string, string, string] = [
  REPORT,
  `image = case when r."step" = 'waiting' then r."image" end,`,
  `image = coalesce(case when r."step" = 'waiting' then r."image" end, k.image),`,
];

const BREAKS: Record<string, Break> = {
  "E1 bỏ qua sự kiện đăng nhập xong": {
    scene: "nối bằng quét mã",
    want: ["still connecting"],
    files: [
      [
        RUNNER,
        "if (!going()) return;\n        attempt.deadline",
        "if (going()) return;\n        attempt.deadline",
      ],
    ],
  },
  "E1 không xoá ảnh mã khi nối xong": {
    scene: "nối bằng quét mã",
    want: ["code image left"],
    functions: [
      KEPT_IMAGE,
      [
        REPORT,
        "set step = 'connected', image = null, name = null",
        "set step = 'connected', name = null",
      ],
    ],
    without: IMAGE_RULE,
  },
  "E2 không xoá ảnh khi hết hạn": {
    scene: "mã hết hạn",
    want: ["code image left"],
    functions: [KEPT_IMAGE],
    without: IMAGE_RULE,
  },
  "E2 không dọn ảnh khi dịch vụ đã chết": {
    scene: "dịch vụ chết lúc mã đang mở",
    want: ["code image left"],
    functions: [[CLEAN, "image = null, name = null", "name = null"]],
    without: IMAGE_RULE,
  },
  "E2 trả lại lần cũ khi lấy mã mới": {
    scene: "dịch vụ tắt",
    want: ["late code of the first press shown"],
    files: [[STORE, "const joined = fresh\n", "const joined = !fresh && fresh\n"]],
  },
  "E2 nhận lần đã huỷ": {
    scene: "đóng hộp",
    want: ["closed attempt connected"],
    functions: [
      [
        REPORT,
        "elsif v_code.step not in ('asking', 'waiting', 'scanned') then",
        "elsif false then",
      ],
    ],
  },
  "E2 ghi tệp trước khi sản phẩm nhận": {
    scene: "đăng nhập xong mà lần quét đã bỏ",
    want: ["key written for a dropped attempt"],
    files: [
      [
        RUNNER,
        "attempt.login = { key: login.key, connection };",
        `attempt.login = { key: login.key, connection };
        await writeKey(
          this.#deps.dir,
          this.#deps.secret,
          { companyId: this.#companyId, generation: 1 },
          login.key,
        );`,
      ],
    ],
  },
  "E2 huỷ khi một trong hai người đóng": {
    scene: "hai quản trị sàn",
    want: ["cancelled while someone watches"],
    files: [
      [
        STORE,
        "set watched_at = now() where id = $1 and",
        "set watched_at = now() where id = $1 and requested_by::text = current_setting('app.user_id', true) and",
      ],
    ],
  },
  "E3 đưa nội dung vào lời gọi": {
    scene: "tin tới",
    want: ["content seen in", '"calls"'],
    files: [
      [
        FAKE,
        'if (event.type === "message" && !event.group)',
        'if (event.type === "message") Object.assign(globalThis, { said: (event as { text?: string }).text });\n          if (event.type === "message" && !event.group)',
      ],
      [
        "services/zalo/src/product-client.ts",
        "    const response = await fetch(",
        `    const { said } = globalThis as { said?: string };
    if (said)
      void fetch(new URL("/api/v1/messaging/service", config.productUrl), {
        method: "POST",
        headers,
        body: JSON.stringify({ said }),
      }).catch(() => undefined);
    const response = await fetch(`,
      ],
    ],
  },
  "E3 đếm cả tin của nhóm": {
    scene: "tin tới",
    want: ["group message counted"],
    files: [[FAKE, 'event.type === "message" && !event.group', 'event.type === "message"']],
  },
  "E4 bỏ lần thuê": {
    scene: "bản dịch vụ thứ hai",
    want: ["two connections at once"],
    functions: [
      [
        WORK,
        "v_free := v_channel.lease_instance is null or v_channel.lease_instance = v_instance or v_channel.lease_until <= now();",
        "v_free := true;",
      ],
    ],
  },
  "E4 bỏ lệnh tự đóng": {
    scene: "bản đang giữ mất đường tới sản phẩm",
    want: ["two connections at once"],
    files: [[LOOP, "time - heardAt >= TIMES.selfCloseMs", "time - heardAt >= Infinity"]],
  },
  "E4 đổi tên bản ở mỗi lần khởi động": {
    scene: "dừng 5 giây rồi chạy lại",
    want: ["not connected within 60 seconds of the restart"],
    files: [["services/zalo/src/data-folder.ts", "if (known) return known;", ""]],
  },
  "E4 coi lỗi mạng là bị từ chối": {
    scene: "rớt mạng rồi có lại",
    want: ["session dropped on network error"],
    files: [[RUNNER, "if (error instanceof SessionRefused) {", "if (error instanceof Error) {"]],
  },
  "E4 bỏ hạn chờ của một lần đăng nhập": {
    scene: "lần nối lại bị treo",
    want: ["reconnect never retried"],
    files: [
      [RUNNER, "this.#opening.since >= TIMES.loginTimeoutMs", "this.#opening.since >= Infinity"],
    ],
  },
  // The product orders the key deleted too, so the file alone would not bring the connection back: both guards go.
  "E5 giữ tệp chìa khi hết phiên": {
    scene: "hết phiên · mở ở nơi khác",
    want: ["reconnected after expiry"],
    files: [
      [
        RUNNER,
        "this.#remove();\n    if (generation === undefined) return;",
        "if (generation === undefined) return;",
      ],
    ],
    functions: [
      [
        WORK,
        "if v_channel.state in ('connected', 'dropped') then",
        "if v_channel.state in ('connected', 'dropped', 'expired') then",
      ],
    ],
  },
  // Every try is refused here, so only a count of the tries can see it.
  "E5 thử lại chìa đã bị từ chối": {
    scene: "hết phiên · chìa bị từ chối",
    want: ["reconnected after expiry"],
    files: [
      [
        RUNNER,
        "this.#remove();\n    if (generation === undefined) return;",
        "if (generation === undefined) return;",
      ],
    ],
    functions: [
      [
        WORK,
        "if v_channel.state in ('connected', 'dropped') then",
        "if v_channel.state in ('connected', 'dropped', 'expired') then",
      ],
    ],
  },
  "E5 bỏ phép kiểm vai ở App Shell": {
    scene: "lời báo chỉ cho quản trị sàn",
    want: ["ListAgent is told"],
    files: [
      [
        "src/app/(app)/layout.tsx",
        "session?.company && !entryRefused(NAV, ZALO_HREF, roles) ?",
        "session?.company ?",
      ],
    ],
  },
  "E6 bỏ phép so số lần nối": {
    scene: "ngắt lúc dịch vụ dừng",
    want: ["late report revived channel"],
    functions: [
      [
        REPORT,
        `where c.id = r."channelId" and c.generation = r."generation" and c.lease_instance = v_instance
       and c.state in ('connected', 'dropped');`,
        `where c.id = r."channelId" and c.lease_instance = v_instance;`,
      ],
      [
        REPORT,
        `set state = case r."state" when`,
        `set disconnected_by = null, disconnected_at = null, state = case r."state" when`,
      ],
    ],
  },
  // Only the late sign-in gets through: with the whole guard gone the scan itself comes back to life, which is another fault.
  "E6 nhận đăng nhập tới sau khi ngắt": {
    scene: "ngắt lúc đang quét lại",
    want: ["late sign-in revived channel"],
    functions: [
      [
        REPORT,
        "elsif v_code.step not in ('asking', 'waiting', 'scanned') then",
        "elsif v_code.step not in ('asking', 'waiting', 'scanned') and r.\"step\" <> 'connected' then",
      ],
    ],
  },
  "E6 nối trước khi hỏi sản phẩm": {
    scene: "ngắt lúc dịch vụ dừng",
    want: ["connected before asking"],
    files: [
      [LOOP, "import { listKeys } from", "import { listKeys, readKey } from"],
      [
        LOOP,
        "  const timer = setInterval(check, CHECK_MS);",
        `  void (async () => {
    for (const { companyId } of await listKeys(dir, secret))
      await adapter.open((await readKey(dir, secret, companyId))!.key, new AbortController().signal);
  })();
  const timer = setInterval(check, CHECK_MS);`,
      ],
    ],
  },
  "E6 bỏ lệnh xoá tệp": {
    scene: "giữ kết nối rồi ngắt",
    want: ["key file left"],
    files: [
      [RUNNER, "this.#unsaved = false;\n    this.#remove();\n  }", "this.#unsaved = false;\n  }"],
    ],
  },
  "E8 ghi tệp không mã hoá": {
    scene: "chìa phiên không lộ",
    want: ["session seen (connected) in", '"files"'],
    files: [
      [
        "services/zalo/src/key-file.ts",
        "return Buffer.concat([iv, cipher.getAuthTag(), body]);",
        "return Buffer.concat([iv, cipher.getAuthTag(), Buffer.from(text), body.subarray(0, 0)]);",
      ],
    ],
  },
  "E8 để tên người giữ số trong tệp": {
    scene: "chìa phiên không lộ",
    want: ["code or name seen (connected)"],
    files: [
      [RUNNER, "import { log } from", 'import { writeFileSync } from "node:fs";\nimport { log } from'],
      [
        RUNNER,
        "    this.#held = { generation: accepted.generation, key: attempt.login.key };",
        `    this.#held = { generation: accepted.generation, key: attempt.login.key };
    writeFileSync(\`${"$"}{this.#deps.dir}/ten.txt\`, attempt.name ?? "");`,
      ],
    ],
  },
  "E8 in lỗi thô của thư viện": {
    scene: "chìa phiên không lộ",
    want: ["session seen (after a crash) in", '"log"'],
    files: [
      [
        "services/zalo/src/start.ts",
        "const giveUp = () => {",
        "const giveUp = (error: unknown) => {\n    console.error(error);",
      ],
    ],
  },
};

function replaceOnce(text: string, from: string, to: string, where: string): string {
  const parts = text.split(from);
  if (parts.length !== 2)
    throw new Error(`the break fits ${parts.length - 1} places of ${where}: ${from}`);
  return parts.join(to);
}

function functionOf(name: string): string {
  const text = readFileSync(MIGRATION, "utf8");
  const from = text.indexOf(`create function app.${name}(`);
  const to = text.indexOf("$f$;", from);
  if (from < 0 || to < 0) throw new Error(`no function ${name} in ${MIGRATION}`);
  return text.slice(from, to + 4).replace("create function", "create or replace function");
}

/** A page of the copy that says what this file last wrote into it (pha.mjs puts it there before the server starts). */
const PROBE = "src/app/api/pha-do/route.ts";
let probes = 0;

/**
 * Waits until the dev server serves what is on the disk. The system tells of file changes in the order they were made, and
 * late when it is busy, so a page written after the break and served means the break is served too. A fixed wait of two
 * seconds let the old code answer, and the break looked harmless.
 */
async function served(baseURL: string): Promise<void> {
  const mark = `pha-${process.pid}-${++probes}`;
  writeFileSync(PROBE, readFileSync(PROBE, "utf8").replace(/"[^"]*"\);$/m, `"${mark}");`));
  const end = Date.now() + 90_000;
  while (Date.now() < end) {
    const answer = await fetch(new URL("/api/pha-do", baseURL)).catch(() => null);
    if (answer?.ok && (await answer.text()) === mark) return;
    await sleep(250);
  }
  throw new Error("the dev server never served the change");
}

let owner: pg.Client;
test.beforeAll(async () => {
  if (process.env["ZALO_BAN_SAO"] !== process.cwd())
    throw new Error("pha.pw.ts rewrites product files: run it through pha.mjs, in its copy");
  owner = new pg.Client({ connectionString: DB_URL });
  await owner.connect();
});
test.afterAll(async () => {
  await owner?.end();
});

for (const [name, { scene, want, files = [], functions = [], without }] of Object.entries(BREAKS))
  test(name, async ({ page, browser, baseURL }) => {
    const { run, ms = 90_000 }: Scene = (SCENES as Record<string, Scene>)[scene]!;
    test.setTimeout(ms + 240_000);
    const inProduct = files.some(([file]) => file.startsWith("src/"));
    const before = new Map(files.map(([file]) => [file, readFileSync(file, "utf8")]));
    const rule =
      without &&
      (
        await owner.query<{ def: string }>(
          "select pg_get_constraintdef(oid) as def from pg_constraint where conname = $1",
          [without],
        )
      ).rows[0]!.def;
    const w = await makeWorld(owner, baseURL!);
    let failure = "";
    try {
      for (const [file, from, to] of files)
        writeFileSync(file, replaceOnce(readFileSync(file, "utf8"), from, to, file));
      const changed = new Map<string, string>();
      for (const [fn, from, to] of functions)
        changed.set(fn, replaceOnce(changed.get(fn) ?? functionOf(fn), from, to, fn));
      if (without)
        await owner.query(`alter table messaging_channel_codes drop constraint ${without}`);
      for (const text of changed.values()) await owner.query(text);
      if (inProduct) await served(baseURL!);
      await run(page, w, browser);
    } catch (error) {
      failure = String((error as Error).message);
    } finally {
      await w.stop();
      for (const [file, text] of before) writeFileSync(file, text);
      if (inProduct) await served(baseURL!); // the next break starts from the whole product
      for (const [fn] of functions) await owner.query(functionOf(fn));
      if (without)
        await owner.query(
          `alter table messaging_channel_codes add constraint ${without} ${rule as string}`,
        );
    }
    expect(failure, "the break stayed green").not.toBe("");
    for (const text of want) expect(failure).toContain(text);
  });
