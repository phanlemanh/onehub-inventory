// loi-dua-ban-noi-dung-loi-goc E8 (AC-8): the deploy step's sign-in probe (loginProbe of tools/deploy/len-ban.mjs) on a
// real Postgres, through the pg driver the app uses. Three cases:
//   wrong password on this lane's Postgres (127.0.0.1:$DB_PORT)  → matKhau true, reason «mật khẩu chưa khớp (28P01)»
//   a closed port                                                 → matKhau false, reason «từ chối nối (ECONNREFUSED)»
//   a server that accepts and never answers (timeout 500 ms)      → matKhau false, reason «hết giờ»
// Two-way: the same cases on a copy of the deploy tools whose classifier reads every error as the password must
// mismatch on the two «not the password» cases. Hiding secrets is measured by E6, not here.
//
//   DB_PORT=5593 node _acceptance/loi-dua-ban-noi-dung-loi-goc/rang/thu-that.mjs
// (start the lane's Postgres first: make db-up DB_LANE=<lane> DB_PORT=<port>)
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = spawnSync("git", ["rev-parse", "--show-toplevel"], { encoding: "utf8" }).stdout.trim();
const DEPLOY = join(ROOT, "tools", "deploy");
const port = Number(process.env.DB_PORT);
if (!port) {
  console.log("thu-that: thiếu DB_PORT (cổng Postgres của dãy)");
  process.exit(2);
}

const listen = (server) =>
  new Promise((done) => server.listen(0, "127.0.0.1", () => done(server.address().port)));

/** A port nothing listens on: taken from the system, then released. */
async function closedPort() {
  const s = createServer();
  const p = await listen(s);
  await new Promise((done) => s.close(done));
  return p;
}

const PW = "SaiMatKhauThuThat22a0123456789";
const urlTo = (p) => `postgresql://postgres:${PW}@127.0.0.1:${p}/postgres`;
const env = (p) => ({ LOGIN_DATABASE_URL: urlTo(p), LOGIN_DB_PASSWORD: PW, LOGIN_CHECK_TIMEOUT_MS: "500" });

async function measure(loginProbe) {
  const silent = createServer((socket) => socket.on("error", () => {}));
  const silentPort = await listen(silent);
  try {
    const cases = [
      { name: "mật khẩu sai", port, want: { matKhau: true, lyDo: "mật khẩu chưa khớp (28P01)" } },
      { name: "cổng đóng", port: await closedPort(), want: { matKhau: false, lyDo: "từ chối nối (ECONNREFUSED)" } },
      { name: "máy nghe không trả lời", port: silentPort, want: { matKhau: false, lyDo: "hết giờ" } },
    ];
    const lines = [];
    for (const c of cases) {
      const got = await loginProbe(env(c.port));
      const ok = got.ok === false && got.matKhau === c.want.matKhau && got.lyDo === c.want.lyDo;
      lines.push({ ok, text: `${c.name}: matKhau ${got.matKhau}, lý do «${got.lyDo}»` });
    }
    return lines;
  } finally {
    silent.close();
  }
}

/** The deploy tools copied out of the tree, with a classifier that reads every error as the password. */
async function brokenProbe() {
  const dir = mkdtempSync(join(tmpdir(), "thu-that-22a-"));
  for (const f of readdirSync(DEPLOY).filter((n) => n.endsWith(".mjs"))) cpSync(join(DEPLOY, f), join(dir, f));
  symlinkSync(join(ROOT, "node_modules"), join(dir, "node_modules"));
  const file = join(dir, "len-ban.mjs");
  const text = readFileSync(file, "utf8");
  const broken = text.replace('if (code === "28P01") {', "if (true) {");
  if (broken === text) throw new Error("thu-that: không tìm thấy chỗ phá trong len-ban.mjs");
  writeFileSync(file, broken);
  const mod = await import(pathToFileURL(file).href);
  return { loginProbe: mod.loginProbe, dir };
}

const { loginProbe } = await import(pathToFileURL(join(DEPLOY, "len-ban.mjs")).href);
const real = await measure(loginProbe);
for (const l of real) console.log(`${l.ok ? "đạt" : "ĐỎ"} · ${l.text}`);

const { loginProbe: broken, dir } = await brokenProbe();
let twoWay;
try {
  const red = await measure(broken);
  twoWay = red.filter((l) => !l.ok).length === 2;
  console.log(
    `bản sao phân mọi lỗi là mật khẩu: ${red.filter((l) => !l.ok).length} ca lệch (cần 2)${twoWay ? "" : " — phép đo không bắt"}`,
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}

if (real.some((l) => !l.ok) || !twoWay) process.exit(1);
console.log("E8: Postgres thật phân đúng mật khẩu sai, cổng đóng và hết giờ; bản sao phá bị bắt");
