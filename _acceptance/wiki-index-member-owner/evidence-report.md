---
schema_version: 2
feature_slug: wiki-index-member-owner
verdict: REJECT
failed_evals: ["E2"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: c089b855f0a9dd784a100e017fc685d529cedc78
human_signoff:
---

# Evidence Report: wiki-index-member-owner

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | FAIL |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | judgment | đề xuất PASS (chờ người chốt ở Cổng 2) |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |

Lệnh fail không gắn eval: không có. Lệnh fail duy nhất là lệnh của E2 (`npx vitest run tests/wiki-lint-index-length.test.ts`, exit 1).

## Evidence

- eval: E1
  run_id: minted-wiki-index-member-owner-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/warnings-zero.mjs
  verified_at: 2026-12-04T05:03:00Z
  output: |
    warnings-zero: wiki_lint.py and boundaries.py report 0 errors, 0 warnings

- eval: E2
  run_id: minted-wiki-index-member-owner-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-04T05:03:00Z
  output: |
    Lệnh: npx vitest run tests/wiki-lint-index-length.test.ts
    Phần cuối đầu ra là bảng coverage toàn kho, mọi dòng 0%, rồi:
    Coverage summary: Statements 0% (0/7383), Branches 0% (0/6161), Functions 0% (0/2021), Lines 0% (0/6160)
    ERROR: Coverage for lines (0%) does not meet global threshold (80%)
    ERROR: Coverage for functions (0%) does not meet global threshold (80%)
    ERROR: Coverage for statements (0%) does not meet global threshold (80%)
    ERROR: Coverage for branches (0%) does not meet global threshold (70%)
    Phần cuối đầu ra đã lưu không cho thấy dòng kết quả bốn ca; chưa xác nhận được bốn ca có qua hay không.

- eval: E3
  run_id: minted-wiki-index-member-owner-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/owner-of-member.mjs
  verified_at: 2026-12-04T05:03:00Z
  output: |
    owner-of-member: 24 entities, each with one owner; Member owned by identity

- eval: E5
  run_id: minted-wiki-index-member-owner-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-04T05:03:00Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E6
  run_id: minted-wiki-index-member-owner-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/wiki-index-member-owner/rang/two-way.mjs
  verified_at: 2026-12-04T05:03:00Z
  output: |
    node --test hoàn tất, duration_ms 2753.935459

### Judgment

- eval: E4
  judged_by: hội đồng ba lăng kính (domain-correctness, operational-feasibility, spec-alignment) — chỉ là đề xuất
  proposal: PASS
  rationale: |
    - domain-correctness: PASS — Module `identity` nên sở hữu `Member`. Mô tả của nó trong modules.yaml đã gọi tên "members", `members.ts` nằm trong `src/modules/identity/` và là nơi duy nhất chạm `company_members` qua các hàm hẹp của vai danh tính, còn quyết định 0022 đặt việc mời người và gán vai vào identity. modules.yaml đã liệt `Member` trong `owns` của identity. Trang 0062 ghi đúng ba căn cứ đó và trỏ tới 0022 bằng liên kết `[0022](0022-moi-nguoi-gan-vai.md)` cùng mục `sources`. Trang này cũng nêu thẳng rằng `imports` còn đọc bảng trực tiếp, nên không nói quá.
    - operational-feasibility: PASS — Module `identity` nên sở hữu `Member`: mô tả của nó trong modules.yaml đã nêu "members", `owns: [Company, Member]` đã khai, mã `src/modules/identity/members.ts` đi qua `withCompany` và các hàm hẹp của vai danh tính, và `Member.yaml` đặt `code.model: src/modules/identity/`. Trang 0062 ghi lý do ấy bằng ba căn cứ (mô tả module, mã members.ts, quyết định 0022) và trỏ 0022 bằng liên kết `0022-moi-nguoi-gan-vai.md`. Điều 0062 nói về 0022 đúng với nội dung 0022, vốn đặt việc mời người, gán vai và ngoại lệ danh tính SP-1 vào các hàm của identity.
    - spec-alignment: PASS — Module `identity` nên sở hữu `Member`. Mô tả của nó trong modules.yaml gọi tên "members", `Member.yaml` đặt `code.model` ở `src/modules/identity/`, `members.ts` nằm trong identity, và quyết định 0022 đặt việc mời người và gán vai vào các hàm của vai danh tính. Trang 0062 ghi đúng ba căn cứ ấy, trỏ 0022 trong thân bài (liên kết tương đối) và trong `sources`. Một điểm lệch nhỏ: câu "chỉ tệp ấy đọc, ghi bảng" nằm cạnh phần Consequences, nơi chính trang nhận `imports/store.ts` còn đọc thẳng bảng. Điểm này không làm hỏng kết luận.
  human_override:  # chi nguoi ghi

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-wiki-index-member-owner-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-04T05:03:00Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-wiki-index-member-owner-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-04T05:03:00Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — không eval nào xanh ở cả hai phía; baseline không đo được cho cả năm eval máy (xem dưới), nên chưa có eval nào được chứng minh là có phân biệt.

Baseline khong do
- node _acceptance/wiki-index-member-owner/rang/warnings-zero.mjs: bo qua baseline: tep _acceptance/wiki-index-member-owner/rang/warnings-zero.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- npx vitest run tests/wiki-lint-index-length.test.ts: bo qua baseline: tep tests/wiki-lint-index-length.test.ts co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/wiki-index-member-owner/rang/owner-of-member.mjs: bo qua baseline: tep _acceptance/wiki-index-member-owner/rang/owner-of-member.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node --test _acceptance/wiki-index-member-owner/rang/two-way.mjs: bo qua baseline: tep _acceptance/wiki-index-member-owner/rang/two-way.mjs co o cay dang kiem nhung chua co o merge-base 890d1c3feabf374f9040544dcfcef0232928b92a — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E2 failed — lệnh vitest của E2 kết thúc với mã lỗi vì ngưỡng coverage toàn kho (0% so với ngưỡng 80% và 70%) khi chỉ chạy một tệp test; phần cuối đầu ra đã lưu không cho biết bốn ca của E2 qua hay không. Returned to implementation.
