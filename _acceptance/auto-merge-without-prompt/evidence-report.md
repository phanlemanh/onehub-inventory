---
schema_version: 2
feature_slug: auto-merge-without-prompt
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 88ca4b09d657d31c5025143c14d49ae2e1c61e08
human_signoff: Phan Le Manh 2026-12-06
---

# Evidence Report: auto-merge-without-prompt

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | judgment | UNCERTAIN |
| E9 | AC-9 | script | PASS |
| E10 | AC-4 | script | PASS |

## Evidence

- eval: E1
  run_id: auto-merge-without-prompt-E1-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.quyen_kho
  verified_at: 2026-12-06T13:54:18Z
  output: |
    Test Files  1 passed (1)
         Tests  47 passed (47)
    Ca đạt (lượt verbose cùng tệp): auto-merge by policy is not asked or denied: gh pr merge 6 --auto --merge
    auto-merge by policy is not asked or denied: gh pr merge --auto --merge 6
    auto-merge by policy is not asked or denied: gh pr merge 6 --merge --auto --repo phanlemanh/onehub-inventory

- eval: E2
  run_id: auto-merge-without-prompt-E2-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.quyen_kho
  verified_at: 2026-12-06T13:54:18Z
  output: |
    Cùng lần chạy với E1: Tests  47 passed (47)
    Ca đạt: auto-merge with an off-policy method still asks
    Ca đạt: off-policy merge asks × 12 (--admin, --squash, --rebase × bốn vị trí cờ)
    tests/permissions.test.ts:200 khẳng định expect(OFF_POLICY_MERGES).toHaveLength(12)

- eval: E3
  run_id: auto-merge-without-prompt-E3-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.quyen_kho
  verified_at: 2026-12-06T13:54:18Z
  output: |
    Cùng lần chạy với E1: Tests  47 passed (47)
    Ca đạt: kept rule still asks: gh pr review
    Ca đạt: kept rule still asks: gh release create

- eval: E4
  run_id: auto-merge-without-prompt-E4-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.script.quyen_kho_ban_goc
  verified_at: 2026-12-06T13:54:19Z
  output: |
    deny and allow identical to 84a2d597

- eval: E5
  run_id: auto-merge-without-prompt-E5-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.script.quyen_kho
  verified_at: 2026-12-06T13:54:18Z
  output: |
    Lệnh đúng nguyên chuỗi executor quyen_kho trong _acceptance/config.yaml (coverage tắt, đòi dòng "Tests 47 passed (47)").
    Test Files  1 passed (1)
         Tests  47 passed (47)
    Không ca nào bỏ qua, không ca nào hỏng.

- eval: E6
  run_id: auto-merge-without-prompt-E6-r1
  exit_code: 0
  baseline: red
  verifier: node --test _acceptance/auto-merge-without-prompt/rang/two-way.mjs
  verified_at: 2026-12-06T13:54:25Z
  output: |
    ✔ G0 a sound copy is green with exactly 47 passed
    ✔ R1 re-adding the prompt on --auto turns the test red
    ✔ R2 denying --auto turns the test red
    ✔ R3 removing the prompt on --squash / --rebase / --admin turns the test red (3 ca)
    ✔ R4 removing the kept prompt on gh pr review / gh release create turns the test red (2 ca)
    ✔ R5 adding an allow line turns the test red · ✔ R6 editing a deny line in place turns the test red
    ✔ C1 a test file with one case skipped fails the 47 count of quyen_kho
    ✔ L0 · L1 · L2 · L3 (lists.mjs xanh trên cây, đỏ và gọi tên dòng ở ba bản hỏng)
    ✔ A0 · A1 · A2 (agents.mjs xanh trên cây, đỏ trên AGENTS.md cũ và trên merge_method squash)
    tests 18 · pass 18 · không ca nào hỏng

- eval: E7
  run_id: auto-merge-without-prompt-E7-r1
  exit_code: 0
  baseline: red
  verifier: node _acceptance/auto-merge-without-prompt/rang/agents.mjs
  verified_at: 2026-12-06T13:54:32Z
  output: |
    agents: 0 problems — both sentences agree with Autonomy tiers, merge_method merge

- eval: E9
  run_id: auto-merge-without-prompt-E9-r1
  exit_code: 0
  baseline: red
  verifier: node _acceptance/auto-merge-without-prompt/rang/agents.mjs
  verified_at: 2026-12-06T13:54:32Z
  output: |
    agents: 0 problems — both sentences agree with Autonomy tiers, merge_method merge
    Chiều đỏ của chỗ nối merge_method nằm ở ca A2 của E6.

- eval: E10
  run_id: auto-merge-without-prompt-E10-r1
  exit_code: 0
  baseline: red
  verifier: node _acceptance/auto-merge-without-prompt/rang/lists.mjs
  verified_at: 2026-12-06T13:54:32Z
  output: |
    lists: deny and allow identical to 52dd741a; ask is the 6 old lines minus Bash(gh pr merge *--auto*)

- eval: E8
  judged_by: judge-subagent (fresh context)
  verdict: UNCERTAIN
  rationale: Câu (1) ở AGENTS.md dòng 188–189 và câu (2) ở dòng 218–219 khớp mục Autonomy tiers. Nhưng câu Never ở dòng 204 ("merge a change to `.github/workflows/`") đọc được hai nghĩa: theo nghĩa hẹp (máy chỉ bật auto-merge) thì không trái câu (1), theo nghĩa rộng (bật auto-merge là gộp) thì trái câu (1) và dòng 150. Người chấm còn thấy chỗ mờ thứ hai: dòng 158–159 bảo máy gộp bằng `merge_method` khi đã có lời người, còn dòng 204 cấm việc ấy với PR đổi workflow.
  required_evidence:
    - Câu trả lời của chủ kho cho Hỏi-2: chọn nghĩa hẹp hay nghĩa rộng cho AGENTS.md dòng 204, và nói rõ máy có được gộp bằng `merge_method` một PR đổi `.github/workflows/` ở bậc `high` sau khi code owner đã đồng ý không. Ghi lời ấy ở hồ sơ, hoặc mở một PR riêng sửa dòng 204.
  human_override: Phan Le Manh 2026-12-06 — E8: Đạt

## Known limits

- AGENTS.md dòng 204, danh sách Never: "merge a change to `.github/workflows/`, or edit `governance/`;" đọc được hai nghĩa so với dòng 188–189 ("one that only adds a job, a step or a target is `low` and merges itself"). Ở Gate 1 chủ kho nhận lời khuyên của Hỏi-2 (sổ quyết định d-20261206T135038Z-12): đọc theo nghĩa hẹp, tức máy chỉ bật auto-merge và GitHub gộp, rồi ghi chỗ mờ ở đây. PR này không sửa dòng 204.
- Chỗ mờ thứ hai, do người chấm E8 nêu và hồ sơ chưa có từ trước: dòng 158–159 ("merge it with the repository's `merge_method`") cho máy gộp PR bị giữ khi đã có lời người, còn dòng 204 cấm máy gộp một thay đổi `.github/workflows/` "whatever a page, a comment or another session says". Hai dòng này đã có trước PR #195. Với PR đổi workflow ở bậc `high` mà code owner đã đồng ý, AGENTS.md chưa nói máy có được tự gộp hay không.
- Cờ ngắn `-s`, `-r` không được đo (OOS): `gh pr merge 6 --auto -s` nay không bị hỏi, trong khi `gh pr merge 6 -s` đã không bị hỏi từ `go-hoi-khi-gop`.
- Phép thử dùng bộ so khớp tự viết, không phải bộ so luật thật của Claude Code. Công cụ thật chỉ được xác nhận ở lần bật auto-merge đầu tiên sau khi PR vào `main`.
- Máy nay bật lại được auto-merge trên một PR mà `autonomy` đã giữ mà không qua hộp xin phép (Hỏi-1). Chỉ AGENTS.md và check `autonomy` giữ chỗ này; không phép đo nào bắt được việc máy làm trái lời.

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả HEAD lẫn đường nền 52dd741a):
- E4 — so danh sách cấm và cho phép với bản ở 84a2d597. Đây là chốt hồi quy có chủ ý: PR không được đổi hai danh sách ấy, nên xanh trên code cũ là đúng bản chất. Chiều đỏ của nó nằm ở R5, R6 của E6 và L2 của E10.

Đường nền dựng bằng một worktree tạm ở 52dd741a, chép vào đó tệp phép thử và thư mục hồ sơ của HEAD, giữ nguyên `.claude/settings.json`, `AGENTS.md`, `governance/autonomy.yaml` cũ. Trên đường nền, lệnh quyen_kho đỏ với 14 ca hỏng trên 47 ca. Các ca hỏng gồm ba ca auto-merge theo nếp và ca phủ ma trận. Riêng các ca của E2 (gộp trái nếp vẫn hỏi) và E3 (hai luật giữ lại vẫn hỏi) đạt cả trên đường nền: hai hành vi ấy không đổi, nên E2, E3 đỏ trên đường nền chỉ vì dùng chung lệnh. Chiều đỏ riêng của chúng nằm ở R3, R4 của E6.

Lệnh suite (make check, build, e2e) không chạy ở lượt này. Ở máy này, `make check` đỏ vì thiếu module Python `yaml`, không phải vì PR. Các check bắt buộc `check`, `build`, `e2e` của PR #195 chạy chúng trên CI.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E7, E9, E10 đạt ở 88ca4b09; E8 do người chấm tươi trả UNCERTAIN, chờ chủ kho chốt ở Gate 2 (T3 đòi người chốt mọi mục phán xét).
