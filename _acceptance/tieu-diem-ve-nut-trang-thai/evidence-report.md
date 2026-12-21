---
schema_version: 2
feature_slug: tieu-diem-ve-nut-trang-thai
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1629404c417e5495dbf013292f15898a4441785a
human_signoff:
---

# Evidence Report: tieu-diem-ve-nut-trang-thai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 2. Mọi eval đều xanh, nhưng lệnh suite `make check` đỏ ở bước design-assembly (không gắn eval nào), nên verdict là REJECT.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-1 | test | PASS (mang từ vòng 1) |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | script | PASS |
| E5 | AC-3 | test | PASS (mang từ vòng 1) |
| E6 | AC-3 | script | PASS |
| E10 | AC-3 | test | PASS (mang từ vòng 1) |
| E7 | AC-1 | ui-check | PASS (mang từ vòng 1) |
| E8 | AC-2 | script | PASS (mang từ vòng 1) |
| E9 | AC-2 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E3
  run_id: minted-tieu-diem-ve-nut-trang-thai-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T18:43:46Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    (lệnh: bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh bh4; 1 lượt, 1 đạt)

- eval: E4
  run_id: minted-tieu-diem-ve-nut-trang-thai-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T18:43:46Z
  output: |
    hai-chieu: HEAD xanh, ba cách phá đỏ đúng chỗ và đúng lời
    (lệnh: bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh hai-chieu; 1 lượt, 1 đạt)

- eval: E6
  run_id: minted-tieu-diem-ve-nut-trang-thai-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T18:43:46Z
  output: |
    khong-noi: 12 lỗi cài sẵn đều bị bắt; bốn ca, mức chậm và hai ngưỡng còn nguyên, không chờ lâu hơn
    (lệnh: bash _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh khong-noi; 1 lượt, 1 đạt)

- eval: E1
  run_id: minted-tieu-diem-ve-nut-trang-thai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-tieu-diem-ve-nut-trang-thai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-tieu-diem-ve-nut-trang-thai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-tieu-diem-ve-nut-trang-thai-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/tieu-diem-ve-nut-trang-thai/rang/chay.sh
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-tieu-diem-ve-nut-trang-thai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: không có nguồn
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  screenshot: evidence/E7-step2.png
  observed: |
    E7-step2.png (read): sau khi chon «Đang bán», nut o hang cong cu ghi «Đang bán», co vien tieu diem xanh dam quanh nut (focus ring); luoi ve lai 24/60 dong, tat ca «Đang bán». Dia chi (doc tu page.url) = /inventory?status=Active. E7-step3.png (read): sau Enter lan nua khong chuot, danh sach trang thai mo ngay duoi chinh nut «Đang bán» (Moi trang thai 60, Chua du de rao 8, Đang ban 24 co dau tick, Đang giao dich 7, Đã ban 7, Tam ngung 7, Ngung han 7); «Đang bán» duoc danh dau bang dau tick (aria-checked=true); highlight ban phim nam o dong dau «Moi trang thai». Khop Expected. E7-step1-open.png la khung phu (danh sach vua mo lan dau).
  network_observed: clean
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-tieu-diem-ve-nut-trang-thai-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-tieu-diem-ve-nut-trang-thai-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-21T16:37:20Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-make_check-r2
  exit_code: 2
  verified_at: 2026-12-21T18:43:46Z

- cmd: npm run build
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-21T18:43:46Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-tieu-diem-ve-nut-trang-thai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-21T18:43:46Z

Lệnh fail không gắn eval: `make check`. Bước đỏ là design-assembly, ledger-shapes: nhánh này đổi 1 luật (decision:focus-follows-the-reopened-grid) mà chưa thêm mục nào trên đầu design/release-notes.md (cần ghi cái gì đổi, vì sao và ai đã trả lời). Các bước boundaries và coverage-matrix trước đó đều ổn (boundaries chỉ cảnh báo 2 thực thể chưa có module chủ). Cần người thêm mục release-notes rồi chạy lại.

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval xanh cả trên HEAD lẫn baseline (không phân biệt, chứng minh harness hơn là tính năng; cần viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý): E8, E9.

Baseline không đo: mọi eval ghi `baseline: n-a` vì round này không đo lại baseline (evals.yaml không đổi từ lần baseline cuối, round 1).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: các eval E1, E2, E5, E10, E7, E8, E9 đạt và được giữ lại (carry-forward) sang round 2.
Round 2: E3, E4, E6 chạy lại và đạt; lệnh suite `make check` đỏ ở design-assembly (thiếu mục release-notes cho luật focus-follows-the-reopened-grid). Verdict REJECT, trả về cho bước hiện thực.
