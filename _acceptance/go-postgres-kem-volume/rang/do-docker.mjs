// E1, E2, E3: the removal commands of the repository, run on real containers of this run only.
// Exit 0 when the volume goes with its container and the red side shows it can stay; 1 on any fault; 2 when the machine
// cannot measure (no docker, no image, no main commit). Volumes are told apart by the name docker inspect gives for our own
// container, never by the machine's total: other lanes make and remove Postgres at any moment.
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { findContainerRemovals, KNOWN_SITES, scanCode } from "../../../tests/support/lenh-go-container.ts";

const ROOT = process.cwd();
const MAIN = "6173efabe"; // main as the branch was cut from it, before the fix
const IMAGE = "postgres:16";
const LANE = `go-vol-${process.pid}`;
const LANE_BOX = `onehub-inventory-db-${LANE}`;
const NAMED = `${LANE}-ten`;
const ANONYMOUS = /^[0-9a-f]{64}$/;
const made = { boxes: new Set(), volumes: new Set(), dirs: new Set() };

class Fault extends Error {}
const fail = (text) => { throw new Fault(text); };
const say = (text) => console.log(`go-vol: ${text}`);
// Each command has a time limit: a signal is only heard between two commands, so none may hang.
const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", timeout: 60_000, ...opts });
  return { code: r.status, out: (r.stdout ?? "").trim(), text: `${r.stdout ?? ""}${r.stderr ?? ""}${r.error ?? ""}`.trim() };
};
const docker = (...args) => {
  const r = run("docker", args);
  return r.code === 0 ? r.out : fail(`docker ${args.join(" ")} thoát ${r.code}: ${r.text}`);
};

// Whatever the outcome, what this run made goes, by exact name, and nothing else. What cannot be removed is named.
function clean() {
  const drop = (name, ...args) => {
    const r = run("docker", args);
    if (r.code === 0 || /no such (container|volume)/i.test(r.text)) return;
    console.error(`go-vol: HONG: còn sót ${name}: ${r.text}`);
    process.exitCode ||= 1;
  };
  for (const box of made.boxes) drop(box, "rm", "-f", "-v", box);
  for (const volume of made.volumes) drop(volume, "volume", "rm", volume);
  for (const dir of made.dirs) rmSync(dir, { recursive: true, force: true });
}
process.once("exit", clean);
for (const [signal, code] of [["SIGINT", 130], ["SIGTERM", 143], ["SIGHUP", 129]]) process.once(signal, () => process.exit(code));

/** True or false, or a fault when docker answers something else than «there is none». */
function exists(kind, name) {
  const r = run("docker", [kind, "inspect", "-f", "{{json .}}", name]);
  if (r.code === 0) return true;
  return /no such (container|volume|object)/i.test(r.text) ? false : fail(`docker ${kind} inspect ${name} thoát ${r.code}: ${r.text}`);
}
const boxGone = (name) => !exists("container", name);
const volumeLeft = (name) => exists("volume", name);

/** The names of the volumes our container holds; the anonymous one is written down for the cleaning. */
function anonymousVolume(box) {
  const all = JSON.parse(docker("container", "inspect", "-f", "{{json .Mounts}}", box)).filter((m) => m.Type === "volume");
  const own = all.map((m) => m.Name).filter((n) => ANONYMOUS.test(n));
  if (own.length !== 1) fail(`${box} có ${own.length} ổ ẩn danh, cần đúng một`);
  made.volumes.add(own[0]);
  return own[0];
}

/** Runs one removal command read from the code on `box`. Nothing runs unless the box is its one and only target. */
function removeBy(removal, box, program = "docker") {
  const words = removal.command.split(" ").map((w) => (w === removal.target ? box : w));
  const names = words.slice(words.indexOf("rm") + 1).filter((w) => !w.startsWith("-"));
  if (!removal.target || words.some((w) => /[$`]/.test(w)) || names.length !== 1 || names[0] !== box || !box.startsWith(LANE))
    fail(`HONG: đích lạ (${removal.file}:${removal.line}: ${words.join(" ")})`);
  const r = run(program, words);
  if (r.code !== 0) fail(`${removal.file}:${removal.line}: docker ${words.join(" ")} thoát ${r.code}: ${r.text}`);
}

/** One container for each command, one after the other. Gives how many volumes stayed. */
function measure(removals, label) {
  let left = 0;
  removals.forEach((removal, i) => {
    const box = `${LANE}-${label}-${i}`;
    made.boxes.add(box);
    docker("create", "--pull", "never", "--name", box, "-e", "POSTGRES_PASSWORD=local-only", IMAGE);
    const volume = anonymousVolume(box);
    if (!volumeLeft(volume)) fail(`ổ của ${box} không có trước khi gỡ`);
    removeBy(removal, box);
    if (!boxGone(box)) fail(`${removal.file}:${removal.line} container còn`);
    const stays = volumeLeft(volume);
    if (stays) { left += 1; docker("volume", "rm", volume); }
    say(`${label} ${removal.file}:${removal.line} container mất, ổ ${stays ? "còn" : "mất"}`);
  });
  return left;
}

/** The guard on the target, shown red with a fake docker that counts its calls. */
function guardGoesRed() {
  mkdirSync(join(ROOT, ".acceptance-runs"), { recursive: true });
  const dir = mkdtempSync(join(ROOT, ".acceptance-runs/go-vol-"));
  made.dirs.add(dir);
  const fake = join(dir, "docker");
  const log = join(dir, "goi.log");
  writeFileSync(fake, `#!/bin/sh\necho "$*" >> "${log}"\n`);
  chmodSync(fake, 0o755);
  const calls = () => (existsSync(log) ? readFileSync(log, "utf8").trim().split("\n").length : 0);
  const box = `${LANE}-gia`;
  const read = (text) => findContainerRemovals("mau.sh", text)[0];
  removeBy(read('docker rm -f -v "$TEN"'), box, fake);
  if (calls() !== 1) fail(`docker giả được gọi ${calls()} lần ở mẫu lành, cần 1`);
  for (const text of ['docker rm -f -v "$TEN" "$KHAC"', 'docker rm -f -v "$TEN" onehub-inventory-db-main', "xargs docker rm -f -v"]) {
    let said = "";
    try { removeBy(read(text), box, fake); } catch (e) { said = e.message; }
    if (!said.startsWith("HONG: đích lạ")) fail(`chốt đích không đỏ ở «${text}»: «${said}»`);
  }
  let lane = "";
  try { removeBy(read('docker rm -f -v "$TEN"'), "onehub-inventory-db-main", fake); } catch (e) { lane = e.message; }
  if (!lane.startsWith("HONG: đích lạ")) fail("chốt đích không đỏ khi tên không phải của lượt này");
  if (calls() !== 1) fail(`docker giả bị gọi thêm ${calls() - 1} lần ở mẫu đỏ, cần 0`);
  say("chốt đích: 4 mẫu lạ đỏ đúng «HONG: đích lạ», docker giả bị gọi 0 lần");
}

function e1() {
  guardGoesRed();
  const now = scanCode(ROOT);
  for (const { file, count } of KNOWN_SITES) if (now.filter((r) => r.file === file).length < count) fail(`mất chỗ gỡ: ${file}`);
  const left = measure(now, "nay");
  if (left) fail(`${left}/${now.length} chỗ gỡ để lại ổ`);
  const before = KNOWN_SITES.flatMap(({ file }) => {
    const r = run("git", ["show", `${MAIN}:${file}`]);
    if (r.code !== 0) { console.error(`go-vol: không đọc được ${MAIN}:${file}`); process.exit(2); }
    return findContainerRemovals(file, r.out);
  });
  const stayed = measure(before, "main");
  if (before.length !== 6 || stayed !== 6) fail(`chiều đỏ không đỏ: main để lại ${stayed}/${before.length} ổ, cần 6/6`);
  say("main để lại 6/6 ổ");
  say(`${now.length}/${now.length} chỗ gỡ luôn ổ, đủ sáu chỗ của hồ sơ`);
}

const freePort = () => new Promise((done, bad) => {
  const s = createServer().once("error", bad).listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => done(port)); });
});
const short = (volume) => volume.slice(0, 12);

/** Real make on our lane; `file` swaps the Makefile for the red side. */
const make = (target, port, file = "Makefile") => run("make", ["-f", file, target, `DB_LANE=${LANE}`, `DB_PORT=${port}`], { timeout: 90_000 });

function upThenDown(port, file) {
  made.boxes.add(LANE_BOX);
  const up = make("db-up", port, file);
  if (up.code !== 0) fail(`make db-up (${file ?? "Makefile"}) thoát ${up.code}: ${up.text}`);
  const volume = anonymousVolume(LANE_BOX);
  const down = make("db-down", port, file);
  if (down.code !== 0) fail(`make db-down (${file ?? "Makefile"}) thoát ${down.code}: ${down.text}`);
  if (!boxGone(LANE_BOX)) fail(`${LANE_BOX} còn sau make db-down`);
  return { volume, stays: volumeLeft(volume), again: make("db-down", port, file).code };
}

async function e2() {
  const port = await freePort();
  const now = upThenDown(port);
  if (now.stays) fail(`db-down: ổ ${short(now.volume)} còn`);
  say(`db-down: ổ ${short(now.volume)} mất`);

  // The red side: today's mk/db.mk, only without the flag at db-down, in place of the real one.
  const source = readFileSync(join(ROOT, "mk/db.mk"), "utf8");
  const site = findContainerRemovals("mk/db.mk", source);
  if (site.length !== 1) fail(`mk/db.mk có ${site.length} lệnh gỡ, cần 1`);
  const lines = source.split("\n");
  const old = lines[site[0].line - 1].replace(" -v", "");
  if (old === lines[site[0].line - 1]) fail("không bỏ được -v ở mk/db.mk");
  const dir = mkdtempSync(join(ROOT, ".acceptance-runs/go-vol-"));
  made.dirs.add(dir);
  const file = join(dir, "db.mk");
  writeFileSync(file, lines.map((l, i) => (i === site[0].line - 1 ? old : l)).join("\n"));
  const red = upThenDown(port, file);
  if (!red.stays) fail(`chiều đỏ không đỏ: bỏ -v mà ổ ${short(red.volume)} vẫn mất`);
  docker("volume", "rm", red.volume);
  say(`bỏ -v: ổ ${short(red.volume)} còn`);
  if (now.again !== red.again) fail(`db-down khi không có container: thoát ${now.again}, bản bỏ -v thoát ${red.again}`);
  say(`db-down khi không có container: cả hai thoát ${now.again}`);
}

/** The marker inside a named volume, read through another container; the fault when the volume is gone. */
function readMarker(named) {
  if (!volumeLeft(named)) fail("HONG: ổ có tên không còn");
  const reader = `${LANE}-doc`;
  made.boxes.add(reader);
  return docker("run", "--rm", "--pull", "never", "--name", reader, "-v", `${named}:/dau:ro`, "--entrypoint", "cat", IMAGE, "/dau/dau.txt");
}

/** One lane container with an anonymous volume and the named one, removed by make db-down. Gives the marker. */
function downWithNamed(named) {
  const mark = `dau-${LANE}`;
  made.boxes.add(LANE_BOX);
  made.volumes.add(named);
  docker("volume", "create", named);
  docker("run", "-d", "--pull", "never", "--name", LANE_BOX, "-v", `${named}:/dau`, "--entrypoint", "sh", IMAGE, "-c", `echo ${mark} > /dau/dau.txt; exec sleep 300`);
  const volume = anonymousVolume(LANE_BOX);
  for (let i = 0; run("docker", ["exec", LANE_BOX, "test", "-s", "/dau/dau.txt"]).code !== 0; i++) {
    if (i === 50) fail("tệp dấu không ghi được");
    execFileSync("sleep", ["0.1"]);
  }
  const down = make("db-down", 1);
  if (down.code !== 0) fail(`make db-down thoát ${down.code}: ${down.text}`);
  if (!boxGone(LANE_BOX)) fail(`${LANE_BOX} còn sau make db-down`);
  if (volumeLeft(volume)) fail(`ổ ẩn danh ${short(volume)} còn`);
  return mark;
}

function e3() {
  const mark = downWithNamed(NAMED);
  say("ổ ẩn danh mất");
  const read = readMarker(NAMED);
  if (read !== mark) fail(`dấu lệch: «${read}», cần «${mark}»`);
  say("ổ có tên còn, dấu khớp");

  // The red side: the same check on a run of its own, whose named volume is gone.
  const gone = `${NAMED}-rieng`;
  downWithNamed(gone);
  docker("volume", "rm", gone);
  let said = "";
  try { readMarker(gone); } catch (e) { said = e.message; }
  if (said !== "HONG: ổ có tên không còn") fail(`chiều đỏ không đỏ: «${said}»`);
  say("chiều đỏ: xoá ổ có tên thì báo «HONG: ổ có tên không còn»");
}

if (resolve(ROOT) !== ROOT || !existsSync(join(ROOT, "mk/db.mk"))) { console.error("go-vol: chạy ở gốc kho"); process.exit(2); }
mkdirSync(join(ROOT, ".acceptance-runs"), { recursive: true });
if (run("docker", ["image", "inspect", IMAGE]).code !== 0) { console.error(`go-vol: thiếu Docker hoặc ảnh ${IMAGE}`); process.exit(2); }
try {
  await { E1: e1, E2: e2, E3: e3 }[process.argv[2]]();
} catch (e) {
  console.error(e instanceof Fault ? `go-vol: ${e.message}` : e);
  process.exit(1);
}
