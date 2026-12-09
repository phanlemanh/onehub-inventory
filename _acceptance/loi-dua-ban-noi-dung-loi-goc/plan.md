# Đưa bản lên báo đúng lỗi gốc — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `make deploy` and the runbook name the root cause of login-role failures (row 22a).

**Architecture:** One classifier for login-probe failures in `tools/deploy/len-ban.mjs`, fed by the pg driver and by the
test seam `LOGIN_CHECK_CMD`; the health module exports its reason strings; the runbook table splits by reason and a
new test matches every real red line to exactly one row.

**Tech Stack:** Node 24 ESM (`tools/deploy/*.mjs`), TypeScript + Vitest, `pg`.

**Spec:** `_acceptance/loi-dua-ban-noi-dung-loi-goc/design.md`, `contract.md` (approved 2026-12-08), `evals.yaml`.

## Global Constraints

- Files only under: `_acceptance/loi-dua-ban-noi-dung-loi-goc/**`, `tools/deploy/**`, `docs/van-hanh/**`,
  `src/modules/identity/health.ts`, `src/modules/identity/health.test.ts`.
- `loginRoleSignsIn(env) → Promise<boolean>` keeps its signature (`tests/db/vai-dang-nhap-thu.db.test.ts` calls it).
- Line `deploy <ENV>: DỪNG ở <bước> — tên miền không đổi` unchanged (Hỏi-1).
- Every printed reason goes through `redact(text, env)`; no secret on any command line.
- Test names start with the eval id (`E1 ·` … `E8 ·`).
- Every new measure has a two-way pair (green on the object, red with a pinned message on a broken copy).
- `make test` whole before each commit that touches `src/` or `tools/`.

## Review Focus

1. Thông điệp lỗi chứa mật khẩu ở dạng mã hoá phần trăm (`%2B`…) — phải bị che như dạng thô (Task 2, E6).
2. Lỗi pg không có `code` (hết giờ của trình điều khiển chỉ có thông điệp) — phân «hết giờ», không phải «mã undefined» (Task 1).
3. Sức khoẻ trả `vai` rỗng — dòng đỏ vẫn khớp đúng một hàng sổ tay (Task 4, E2).
4. Lệnh giả in nhiều dòng hay không in gì khi hỏng — lý do lấy dòng cuối không rỗng, rỗng thì `mã <exit>` (Task 1).
5. Các ca E1–E4 của hàng trước (bộ gom từ chối sau khi đặt, mãi không đăng nhập) giữ xanh với dòng stderr mặc định
   «mật khẩu chưa khớp» (Task 2).

---

### Task 1: Classifier and probe in `len-ban.mjs`

**Files:** Modify `tools/deploy/len-ban.mjs:272-300`; Test `tools/deploy/deploy.test.ts` (new block «loi-dua-ban-noi-dung-loi-goc · phân loại»).
**Serves:** E3, E4, E8 (function), E6 (redaction). **independent: false** (Task 2, 5 use it).

**Interfaces — Produces:**
- `export function phanLoaiLoiDangNhap(err: { code?: string, message?: string }, env): { matKhau: boolean, lyDo: string }`
  - `code === "28P01"` → `{ matKhau: true, lyDo: "mật khẩu chưa khớp (28P01)" }`
  - `code === "ECONNREFUSED"` → `lyDo: "từ chối nối (ECONNREFUSED)"`
  - `code === "ETIMEDOUT"` or message matches `/timeout/i` → `lyDo: "hết giờ"`
  - otherwise `lyDo: "<code>: <message>"` (no code → message; neither → `"lỗi không rõ"`), always `redact()`ed, plus
    `encodeURIComponent(LOGIN_DB_PASSWORD)` replaced by `***`.
- `export async function loginProbe(env): Promise<{ ok: boolean, matKhau: boolean, lyDo: string }>`
  - no `LOGIN_DATABASE_URL` → `{ ok: false, matKhau: false, lyDo: "không có chuỗi nối" }`
  - `LOGIN_CHECK_CMD` set: exit 0 → ok; else last non-empty stdout line `"<code> <message>"` → classifier; empty → `{ code: undefined, message: "mã <status>" }`.
  - pg path: same client as today, `connectionTimeoutMillis = Number(env.LOGIN_CHECK_TIMEOUT_MS) || 15_000`; catch → classifier.
- `loginRoleSignsIn(env)` = `(await loginProbe(env)).ok`.

- [ ] Step 1: tests `E3 · phân loại 28P01 là mật khẩu`, `E4 · phân loại ECONNREFUSED · hết giờ · XX000`, `E6 · lý do che mật khẩu thô và mã hoá phần trăm` (positive control: the raw message contains the values; the `lyDo` does not).
- [ ] Step 2: `npx vitest run tools/deploy/deploy.test.ts -t "phân loại" --coverage.enabled=false` → FAIL (not exported).
- [ ] Step 3: implement.
- [ ] Step 4: same command → PASS; `npx vitest run tools/deploy` → PASS.
- [ ] Step 5: commit `fix(deploy): classify login-probe failures and keep the reason`.

### Task 2: Step `vai-dang-nhap` prints the reason

**Files:** Modify `tools/deploy/len-ban.mjs:494-501,573-592`; `tools/deploy/deploy.test.ts` (fake `FAKE_THU_DANG_NHAP` + new cases; old E4 line updated).
**Serves:** E3, E4, E5, E6. **independent: false.**

**Interfaces — Consumes:** `loginProbe`. **Produces:** `waitLoginSignsIn(env) → Promise<{ ok: boolean, lyDo: string }>` (was boolean; only caller is the step).

- Fake: on refusal print one stdout line — content of `$FAKE_DIR/thu-loi` with `{PW}`, `{PW_ENC}`, `{URL}`, `{MIG}`
  replaced from env; no file → `28P01 password authentication failed for user "quy_hang_login"`.
- stderr: `matKhau` → `deploy <ENV>: vai-dang-nhap đặt mật khẩu — vai chưa đăng nhập được bằng mật khẩu này` (unchanged);
  else `deploy <ENV>: vai-dang-nhap đặt mật khẩu — đăng nhập thử lỗi khác mật khẩu: <lyDo>`.
- Red: `đã đặt mật khẩu mà vai đăng nhập vẫn chưa đăng nhập được sau <giây> giây — lỗi cuối: <lyDo>`.

- [ ] Step 1: cases `E3 · <ENV>: đăng nhập thử lỗi 28P01 …`, `E4 · <ENV>: đăng nhập thử lỗi <ECONNREFUSED|hết giờ|XX000> …` (×2 env), `E5 · <ENV>: mãi không đăng nhập được, lỗi cuối …` (lỗi khác and 28P01), `E6 · <ENV>: không khoá nào lên đầu ra hay nhật ký cuộc gọi` (scan stdout+stderr+calls.log for the 4 values). Update the old E4 «mãi không đăng nhập» expectation to the new suffix `— lỗi cuối: mật khẩu chưa khớp (28P01)`.
- [ ] Step 2: run `-t "E3 ·|E4 ·|E5 ·|E6 ·"` → new cases FAIL.
- [ ] Step 3: implement. Step 4: `npx vitest run tools/deploy` → PASS.
- [ ] Step 5: commit `fix(deploy): name the last login failure on the vai-dang-nhap red line`.

### Task 3: Health module exports its reasons

**Files:** Modify `src/modules/identity/health.ts`, `src/modules/identity/health.test.ts`.
**Serves:** E2, E7. **independent: true.**

**Produces:** `export const VAI_KHONG_NOI = "không nối được cơ sở dữ liệu"`, `export const VAI_CHUA_CAU_HINH = "chưa cấu hình cơ sở dữ liệu"`, `export const VAI_KHONG_DOC_CAU_HINH = "không đọc được cấu hình"`, `export const VAI_LY_DO: readonly string[]` (the three), `export const VAI_CUA_TU_CHOI = "cửa từ chối vai nối "` (prefix of `LoginRoleError.message`). Re-export from `src/modules/identity/server.ts` only if the test imports need it (it is in-module; import `./health` directly).

- [ ] Step 1: test `E2 · mọi lý do healthOf trả khi ok khác true thuộc tập xuất` — four fake pools (refused role, connect throws, `null`, throws) → `vai` ∈ `VAI_LY_DO` or starts with `VAI_CUA_TU_CHOI`.
- [ ] Step 2–4: run `npx vitest run src/modules/identity/health.test.ts` FAIL → implement (use the constants in `vaiOf`) → PASS.
- [ ] Step 5: commit `refactor(identity): export the health reasons`.

### Task 4: Runbook rows and the row-matching test

**Files:** Modify `docs/van-hanh/dua-ban-len.md:110,120`; Create `tools/deploy/so-tay-loi-goc.test.ts`.
**Serves:** E1, E2, E5. **independent: false** (needs Task 2 red line, Task 3 constants).

**Produces (test helpers, exported for `rang/`):** `hangSoTay(md): { buoc, mau: RegExp, viec }[]` (rows of «Đỏ thì làm gì»; in column 2 each backticked pattern, `…` and `<x>` → `.*`, alternatives split on ` · `); `cauDan(viec, dongTu): string[]` (clauses split on `.`, `;`, `,` that start, case-insensitive, with `đợi|chạy lại|xoay` not preceded by `không`).

- Rows (`kiem-nhanh`): `sức khoẻ ok khác true (vai: không nối được cơ sở dữ liệu)` → present advice; `sức khoẻ ok khác true (vai: cửa từ chối vai nối …)` → SP-1, không đưa bản lên, không tự sửa trên cơ sở dữ liệu, báo người giữ kho mã; `sức khoẻ ok khác true (vai: <lý do khác>)` · `vai nối chưa đạt: …` → cấu hình, đỏ ở lần đọc đầu, kiểm `DATABASE_URL` qua bước `bien`, báo. Row matching must be most-specific-first so «lý do khác» does not also match the first two: give that row's pattern as the negative of the two (test treats a row with `<lý do khác>` as "matches only when no other row of the step matches").
- Row (`vai-dang-nhap`, line 110): pattern gains `— lỗi cuối: <lý do>`; two cases as in design.
- [ ] Step 1: tests `E1 · <ENV>: cửa từ chối vai …`, `E2 · mỗi lý do sức khoẻ khớp đúng một hàng` (one fake deploy per reason via the shared helpers of `deploy.test.ts` — export `fresh`/`deploy` or copy minimal harness into `tools/deploy/deploy-harness.ts` if export is impractical), `E5 · hàng sổ tay vai-dang-nhap có hai ca`.
- [ ] Step 2–4: FAIL → edit runbook → PASS; `npx vitest run tools/deploy` PASS.
- [ ] Step 5: commit `docs(van-hanh): split the deploy red-line rows by root cause`.

### Task 5: Health text drives the retry (E7) and real Postgres (E8)

**Files:** `tools/deploy/deploy.test.ts` (case `E7 · …`); Create `_acceptance/loi-dua-ban-noi-dung-loi-goc/rang/hai-chieu.mjs`, `rang/thu-that.mjs`.
**Serves:** E7, E8, two-way of E1–E6. **independent: false.**

- `E7 · healthOf với kết nối hỏng hai lần rồi đạt → kiem-nhanh đạt ở lần đọc thứ ba`: `ctx.newSeq` built from `await healthOf({ env, pool: () => brokenPool })`.
- `rang/hai-chieu.mjs <E1|…|E8|all>`: makes a temp copy of the repo tree (`git worktree add --detach` into `$TMPDIR`, `node_modules` symlinked), applies one named breakage per eval (table in `evals.yaml` header), runs the eval's vitest filter there, expects non-zero exit AND the pinned case name in output; also runs on the real tree expecting 0. Prints `<E> hai chiều: xanh trên vật, đỏ trên bản sao`. Removes the worktree on exit.
- `rang/thu-that.mjs`: on `127.0.0.1:$DB_PORT` (user `postgres`, wrong password) expect `{ matKhau: true }`, `28P01`; on a closed port expect «từ chối nối»; on a `net.createServer` that accepts and never answers with `connectionTimeoutMillis` override `LOGIN_CHECK_TIMEOUT_MS=500` expect «hết giờ»; then the same three with a broken classifier (all → mật khẩu) expect two mismatches. Needs `loginProbe` to read `LOGIN_CHECK_TIMEOUT_MS` (default 15000) — add in Task 1.
- [ ] Steps: write, run `make db-up DB_LANE=v DB_PORT=5593`, run both scripts → exit 0; commit `test(acceptance): two-way and real-Postgres measures of row 22a`.

### Task 6: Close S3

- [ ] `make check` (machine turn from G), `make test` whole; contract `status: implemented`; push; S4.
