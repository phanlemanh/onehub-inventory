---
schema_version: 2
feature_slug: e2e-db-narrow-on-pr
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 23981e9ef29a4be14e3fc1b84d9fa912a09b321f
human_signoff: Manh Phan 2026-12-02
---

# Evidence Report: e2e-db-narrow-on-pr

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E3b | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E8b | AC-8 | script | PASS |

## Evidence

- eval: E1
  run_id: e2e-db-narrow-on-pr-E1-20261202T111304Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-1
  verified_at: 2026-12-02T11:13:05Z
  output: |
    ✓ e2e-db doc danh sach rieng (AC-1) > buoc khoa cua e2e-db doc E2E_DB_NOT_INPUTS; e2e va HEAVY_NOT_INPUTS giu chu cu
    ✓ e2e-db doc danh sach rieng (AC-1) > pha: ban sao bo co --not-inputs thi bat duoc
     Test Files  1 passed (1)
          Tests  2 passed | 62 skipped (64)

- eval: E2
  run_id: e2e-db-narrow-on-pr-E2-20261202T111305Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-2
  verified_at: 2026-12-02T11:13:11Z
  output: |
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > docs/START-HERE.md: khoa same
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > design/theme.json: khoa change
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > tools/design-assembly/waiting.mjs: khoa change
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > docs/van-hanh/khoi-phuc.md: khoa change
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > docs/van-hanh/nhat-ky-khoi-phuc.md: khoa change
    ✓ ma tran tep x khoa cua e2e-db (AC-2) > pha: danh sach them tests/** thi tests/e2e/a.spec.ts bat duoc
     Test Files  1 passed (1)
          Tests  45 passed | 19 skipped (64)
    (43 matrix rows, one test each: 19 keep the key, 24 change it; plus the list-present test and the break test)

- eval: E3
  run_id: e2e-db-narrow-on-pr-E3-20261202T111338Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/doc-that.py
  verified_at: 2026-12-02T11:13:38Z
  output: |
    doc-that: make -n ci-db = the two traced preparation commands, then db/scripts/ci-db.sh
    doc-that: 299 files opened by the preparation of make ci-db, 0 match E2E_DB_NOT_INPUTS
    AC-3 ok

- eval: E3b
  run_id: e2e-db-narrow-on-pr-E3b-20261202T111311Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-3
  verified_at: 2026-12-02T11:13:11Z
  output: |
    ✓ moi duong ma ci-db doc la dau vao (AC-3) > quet dung ma ci-db chay, va khong duong nao khop danh sach
    ✓ moi duong ma ci-db doc la dau vao (AC-3) > pha: danh sach them design/states.md thi bat duoc
     Test Files  1 passed (1)
          Tests  2 passed | 62 skipped (64)

- eval: E4
  run_id: e2e-db-narrow-on-pr-E4-20261202T111324Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-4
  verified_at: 2026-12-02T11:13:25Z
  output: |
    ✓ main luon chay e2e-db, PR nhap van bo qua (AC-4) > viec chay o push len main va PR roi nhap; buoc tim luot xanh chi o pull_request
    ✓ main luon chay e2e-db, PR nhap van bo qua (AC-4) > pha: bo dieu kien cua buoc tim luot xanh thi bat duoc
          Tests  2 passed | 62 skipped (64)

- eval: E5
  run_id: e2e-db-narrow-on-pr-E5-20261202T111325Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh AC-5
  verified_at: 2026-12-02T11:13:25Z
  output: |
    ✓ ci-thu doc chinh ban va (AC-9, AC-5) > in anh, mat khau, cong, lenh, tran doc tu tep
    ✓ ci-thu doc chinh ban va (AC-9, AC-5) > bien tran: 2,5 phut voi tran 3 do; 1,9 phut KHONG do (doi chung)
    ✓ tran cua e2e-db 90 phut (AC-5) > ci.yml mang tran 90; ban va da ky cua ci-co-postgres van 60
    ✓ tran cua e2e-db 90 phut (AC-5) > pha: ban sao tran 60 thi bat duoc
          Tests  6 passed | 58 skipped (64)

- eval: E6
  run_id: e2e-db-narrow-on-pr-E6-20261202T111343Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/same.py --base f68446de4924e45668d21848561a4e9373d9edb2
  verified_at: 2026-12-02T11:13:43Z
  output: |
    same: base f68446de; code lines removed 2, added 10
    same: only the e2e-db list, the e2e-db key step and the ceiling changed
    AC-6 ok

- eval: E7
  run_id: e2e-db-narrow-on-pr-E7-20261202T111354Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/e7.py
  verified_at: 2026-12-02T11:14:01Z
  output: |
    PR 162: runs — inputs: design/theme.json, tools/design-assembly/waiting.mjs
    PR 163: reuses the green run — inputs: none
    PR 164: reuses the green run — inputs: none
    PR 165: runs — inputs: tests/e2e/phone-list.ts, tests/e2e/screens/sent.spec.ts, tests/e2e/vung-da-hydrate.spec.ts
    AC-7 ok

- eval: E8
  run_id: e2e-db-narrow-on-pr-E8-20261202T111325Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/vitest.sh all
  verified_at: 2026-12-02T11:13:31Z
  output: |
    ✓ tests/ci-yml-patch.test.ts > main luon chay e2e-db, PR nhap van bo qua (AC-4) > pha: bo dieu kien cua buoc tim luot xanh thi bat duoc
    ✓ tests/ci-yml-patch.test.ts > tran cua e2e-db 90 phut (AC-5) > ci.yml mang tran 90; ban va da ky cua ci-co-postgres van 60
    ✓ tests/ci-yml-patch.test.ts > tran cua e2e-db 90 phut (AC-5) > pha: ban sao tran 60 thi bat duoc
     Test Files  1 passed (1)
          Tests  64 passed (64)

- eval: E8b
  run_id: e2e-db-narrow-on-pr-E8b-20261202T111426Z
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/e2e-db-narrow-on-pr/rang/bai-cu.py --base f68446de4924e45668d21848561a4e9373d9edb2
  verified_at: 2026-12-02T11:14:26Z
  output: |
    bai-cu: base f68446de; lines removed from the test file 2
    AC-8 ok

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: e2e-db-narrow-on-pr-suite-1-20261202T105851Z
  exit_code: 0
  verified_at: 2026-12-02T11:01:44Z
  output: |
     Test Files  189 passed (189)
          Tests  3049 passed | 2 skipped (3051)
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: e2e-db-narrow-on-pr-suite-2-20261202T110149Z
  exit_code: 0
  verified_at: 2026-12-02T11:01:54Z
  output: |
    ▲ Next.js 16.4.6 (Turbopack)
    ✓ Compiled successfully in 1129ms
    ✓ Generating static pages using 13 workers (22/22) in 122ms

- cmd: DATABASE_URL= make e2e
  run_id: e2e-db-narrow-on-pr-suite-3-20261202T110201Z
  exit_code: 0
  verified_at: 2026-12-02T11:12:47Z
  output: |
    Running 2904 tests using 7 workers
      1411 skipped
      1493 passed (10.8m)
    gac-hydration: 0 canh bao

## Known limits

- E7, chiều đỏ (`e7.py --pha`): lệnh đỏ đúng, nói PR 163 chạy, nhưng dòng nó in không đúng nguyên văn chữ đã ghim «AC-7 HONG: PR 163 runs». Dòng thật gom mọi PR lệch vào một dòng: «AC-7 HONG: PR 162 inputs [...]; PR 163 runs; PR 164 runs; PR 165 inputs [...]». Phần «PR 163 runs» có mặt; chỉ khác cách viết, không khác hành vi. Người ký quyết định có chấp nhận cách viết này hay không.

## Ngoài hợp đồng

## Analyst

Baseline khong do: lượt chấm độc lập này không chạy làn baseline trên cây nền f68446de; mọi eval mang `baseline: n-a`.
Mỗi eval có bài phá riêng thay cho phần đối chứng:

- E1, E2, E3b, E4, E5: mỗi describe có bài «pha» trên bản sao, đều đạt (tức là bản sao hỏng bị bắt), với đúng chữ đã ghim trong
  `tests/ci-yml-patch.test.ts` (AC-1, AC-2, AC-3 design/states.md, AC-4, AC-5).
- E3 `--pha`: đỏ, «doc-that: 299 files opened …, 11 match E2E_DB_NOT_INPUTS» rồi «AC-3 HONG: design/screens/_shared.yaml, …,
  design/screens/today.yaml» (11 tệp sổ màn).
- E6 `--pha` (cùng `--base`): đỏ, «same: unexpected +     needs: [quick, e2e-db]» và «AC-6 HONG: ci.yml changes a line outside
  the three agreed».
- E7 `--pha`: đỏ, «AC-7 HONG: PR 162 inputs [...]; PR 163 runs; PR 164 runs; PR 165 inputs [...]» (xem Known limits).
- E8b `--pha` (cùng `--base`): đỏ, «AC-8 HONG: removed from the old tests: expect(block).not.toMatch(/fetch-depth/);».

Non-discriminating evals: không đo (không có baseline).

Nền so sánh f68446de là merge-base với origin/main; origin/main đã đi tiếp tới d6e143ed (PR 166), nhưng PR ấy không chạm
`.github/workflows/ci.yml`, `tests/ci-yml-patch.test.ts` hay `tools/ci_inputs.py`.

## Variance

none — mọi eval là tất định, chạy một lần.

## Iterations

Round 1: cả mười eval và ba suite đạt. Sổ chạy giữ thêm sáu dòng của một lần gọi hỏng ở khung chạy của người chấm (vòng lặp
chia tham số sai, `vitest.sh` được gọi không có tham số và tự từ chối); sáu dòng ấy không phải kết quả eval, báo cáo không dùng
mã chạy nào của chúng, các eval được chạy lại đúng lệnh ngay sau đó.
