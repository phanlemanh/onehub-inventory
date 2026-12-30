// The red direction of each measure: breaks the rule one way at a time in a COPY of the tree, runs the measure there and
// asks for its named message among the errors thrown (nem.mjs). Never run on the tree itself: the copy is named on the command line.
//   node hai-chieu.mjs <folder of the copy> [name of a break …]
// E7 breaks copies of the text inside its own test, so it is not here.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { misread, reasonOf } from "./nem.mjs";

const RULE = "src/modules/identity/members.ts";
const DOOR = "src/modules/identity/members-http.ts";
const DIALOG = "src/app/(app)/settings/members/member-dialogs.tsx";
const SCREEN = "src/app/(app)/settings/members/members-screen.tsx";

const COMPARE = '    if (!sameRoles(now, change.seen)) return { status: "conflict", roles: now };\n';
const SAME = '    if (sameRoles(now, change.roles)) return { status: "ok" };\n';
const LOCK = "    await client.query(LOCK_MEMBERS_SQL);\n";
const HELD =
  '    const held = await client.query("select roles from app.member_list() where user_id = $1", [\n      userId,\n    ]);\n';

/** name: the measure, what it must print, and the edits [file, from, to]. */
const BREAKS = {
  "bo-phep-so": ["E1", "doi-vai-cu: vai vừa bỏ đã quay lại", [[RULE, COMPARE, ""]]],
  "doc-truoc-khoa": [
    "E3",
    "doi-vai-cung-luc: hai lần đều được nhận",
    [
      [RULE, HELD, ""],
      [RULE, LOCK, HELD + LOCK],
    ],
  ],
  "thieu-la-cho-qua": [
    "E4",
    "doi-vai-thieu-bo-cu: thiếu bộ vai cũ mà vẫn ghi",
    [
      [DOOR, "z.object({ seen: RoleSet, roles", "z.object({ seen: RoleSet.optional(), roles"],
      [RULE, "if (!sameRoles(now, change.seen))", "if (change.seen && !sameRoles(now, change.seen))"],
    ],
  ],
  "so-theo-thu-tu": [
    "E5",
    "cùng bộ vai khác thứ tự bị từ chối",
    [[RULE, "canonicalRoles(a).join() === canonicalRoles(b).join()", "a.join() === b.join()"]],
  ],
  "khong-nhan-bam-lai": ["E5", "bam-lai: bị báo về chính mình", [[RULE, SAME, ""]]],
  "lo-nguoi-san-khac": [
    "E6",
    "người ngoài sàn bị lộ là đã đổi vai",
    [[RULE, 'if (!row) return { status: "not-member" }', 'if (!row) return { status: "conflict", roles: [] }']],
  ],
  "moi-409-la-quan-tri-cuoi": [
    "E2",
    "câu báo sai lý do",
    [[DIALOG, "refuse({ roles: COPY.rolesStale }", "refuse({ roles: COPY.lastAdmin(labels.companyAdmin) }"]],
  ],
  "gui-du-chua-chon-lai": [
    "E2",
    "nói đã đổi vai mà không đổi gì",
    [[DIALOG, "if (stale && sameRoles(roles, seen)) {", "if (stale && !roles) {"]],
  ],
  "thay-theo-danh-sach": [
    "E2",
    "bộ vai đã thấy đổi theo danh sách đọc ngầm",
    [[DIALOG, "JSON.stringify({ seen, roles })", "JSON.stringify({ seen: member.roles, roles })"]],
  ],
  "dong-giu-vai-cu": [
    "E2",
    "hộp mở lại trước khi danh sách đọc xong",
    [[SCREEN, "onRoles={(roles) => setLoad((now) => withRoles(now, m.userId, roles))}", "onRoles={() => {}}"]],
  ],
  "nhan-nham-dai-cua-viec-khac": [
    "dai",
    "gỡ mất lời nhắc chưa lưu",
    [[DIALOG, "if (now !== before) said.current = now;", "said.current = now;"]],
  ],
  "de-loi-nhac-chua-luu": ["dai", "đè mất lời nhắc chưa lưu", [[DIALOG, '["save-failed", "other"]', '["other"]']]],
  "de-loi-cua-nguoi-khac": ["dai", "lời từ chối mất hẳn", [[DIALOG, '["save-failed", "other"]', '["save-failed"]']]],
  "quan-tri-cuoi-noi-vai-cu": ["dai", "hộp nói sai lý do bị từ chối", [[DIALOG, "refuse({ roles: why }", "refuse({ roles: COPY.rolesStale }"]]],
  "mat-quyen-noi-luu-hong": [
    "dai",
    "hộp nói sai lý do bị từ chối",
    [[DIALOG, "refuse({ form: FRAME_COPY.refusedAction }", "refuse({ form: COPY.failed }"]],
  ],
  "mo-khoa-mat-quyen-noi-may-chu-loi": [
    "dai",
    "mất quyền mà nói máy chủ lỗi",
    [[DIALOG, "          refuse(FRAME_COPY.refusedAction);", "          refuse(COPY.failed);"]],
  ],
  "ne-ca-loi-nhac-dung": [
    "dai",
    "lời từ chối không lên dải",
    [[DIALOG, 'before.kind ?? ""', 'before.kind ?? "other"']],
  ],
  "ne-ca-dai-mat-mang": [
    "dai",
    "lời từ chối không lên dải",
    [[DIALOG, '["save-failed", "other"]', '["save-failed", "other", "offline"]']],
  ],
  "dai-theo-sang-man-khac": [
    "dai",
    "dải báo đứng lại ở màn khác",
    [[DIALOG, "if (!onScreen.current || taken)", "if (taken)"]],
  ],
  "roi-man-khi-hop-con-mo": [
    "dai",
    "lời từ chối mất hẳn",
    [[DIALOG, "if (openNow.current && onScreen.current) setErrors(inside);", "if (openNow.current) setErrors(inside);"]],
  ],
  "mo-khoa-mat-mang-noi-may-chu-loi": [
    "dai",
    "mất mạng mà nói máy chủ lỗi",
    [[DIALOG, "tell(COPY.unlockUnknown(member.name, labels.title))", "tell(asNotice(COPY.unlockFailed(member.name)))"]],
  ],
};

const wrongly = misread();
if (wrongly.length > 0) {
  console.error(`nem.mjs no longer reads what was thrown:\n${wrongly.join("\n")}`);
  process.exit(2);
}
const [copy, ...only] = process.argv.slice(2);
const own = realpathSync(fileURLToPath(new URL("../../..", import.meta.url)));
if (!copy || realpathSync(copy) === own) {
  console.error("name the folder of a copy of the tree, never the tree itself");
  process.exit(2);
}
// The browser setup asks git what changed under _acceptance/: in a bare copy it stops before any case runs.
if (!existsSync(join(copy, ".git"))) {
  console.error("the copy is no git tree: make it with git worktree add");
  process.exit(2);
}
const unknown = only.filter((name) => !Object.hasOwn(BREAKS, name));
if (unknown.length > 0) {
  console.error(`no such break: ${unknown.join(", ")}`);
  process.exit(2);
}

let wrong = 0;
for (const name of only.length > 0 ? only : Object.keys(BREAKS)) {
  const [measure, says, edits] = BREAKS[name];
  const files = [...new Set(edits.map(([file]) => file))];
  const before = Object.fromEntries(files.map((f) => [f, readFileSync(join(copy, f), "utf8")]));
  const after = { ...before };
  for (const [file, from, to] of edits) {
    if (after[file].split(from).length !== 2) {
      console.error(`${name}: the text to break is not there exactly once in ${file}`);
      process.exit(2);
    }
    after[file] = after[file].replace(from, () => to);
  }
  let run;
  try {
    for (const f of files) writeFileSync(join(copy, f), after[f]);
    run = spawnSync("bash", ["_acceptance/doi-vai-khong-de-len-nhau/rang/chay.sh", measure], {
      cwd: copy,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024,
    });
  } finally {
    for (const f of files) writeFileSync(join(copy, f), before[f]);
  }
  // Nothing measured is not a red direction, whatever the exit code.
  if (/0 passed, \d+ declared/.test(run.stderr)) console.log(run.stderr.slice(-600));
  const why = reasonOf(run.stdout, says);
  const red = run.status === 1 && why === "red";
  if (!red) console.log(run.stdout.split("\n").filter((l) => l.startsWith("THROWN")).join("\n") || "nothing thrown");
  if (!red) wrong += 1;
  console.log(`${red ? "red as asked" : why === "fell" ? "BROKEN CODE" : "NOT RED"} · ${name} · ${measure} exit ${run.status} · «${says}»`);
}
if (only.length === 0) {
  const same = execFileSync("diff", ["-rq", join(own, "src"), join(copy, "src")], { encoding: "utf8" });
  if (same) console.log(same);
}
process.exit(wrong > 0 ? 1 : 0);
