---
schema_version: 2
feature_slug: luoi-va-o-theo-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1eef1dbf228781c75915799fc215dc04bbc0d31d
human_signoff: Manh Phan 2026-11-11
---

# Evidence Report: luoi-va-o-theo-kieu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-10 | ui-check | PASS |
| E12 | AC-8 | judgment | PASS |
| E13 | AC-2 | script | PASS |
| E14 | AC-4 | script | PASS |

## Judge panels

- eval: E12
  proposal: PASS
  panel giu nguyen tu round 2 — inputs khong doi, khong cham lai; rationale xem round do
  votes:
  - domain-correctness: PASS (r2)
  - operational-feasibility: UNCERTAIN (r2)
  - spec-alignment: PASS (r2)
  human_override:  # chi nguoi ghi

## Evidence

- eval: E1
  run_id: minted-luoi-va-o-theo-kieu-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make test: all tests passed (lenh chay chung cho E1, E3, E9).

- eval: E3
  run_id: minted-luoi-va-o-theo-kieu-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make test: all tests passed (lenh chay chung cho E1, E3, E9).

- eval: E9
  run_id: minted-luoi-va-o-theo-kieu-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make test: all tests passed (lenh chay chung cho E1, E3, E9).

- eval: E6
  run_id: minted-luoi-va-o-theo-kieu-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make e2e: 183 passed (1.0m)

- eval: E8
  run_id: minted-luoi-va-o-theo-kieu-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make e2e: 183 passed (1.0m)

- eval: E10
  run_id: minted-luoi-va-o-theo-kieu-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make e2e: 183 passed (1.0m)

- eval: E14
  run_id: minted-luoi-va-o-theo-kieu-E14-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.e2e
  verified_at: 2026-11-11T03:18:14Z
  output: |
    make e2e: 183 passed (1.0m)

- eval: E13
  run_id: minted-luoi-va-o-theo-kieu-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-11-11T03:18:14Z
  output: |
    design-floor-s4.mjs: khong thay ma mau hex tho tren cac tep giao dien cua vong.

- eval: E11
  run_id: minted-luoi-va-o-theo-kieu-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-11-11T03:18:14Z
  screenshot: evidence/E11-step1.png
  observed: |
    Step1: header "Vùng mẫu" with "120 dòng" and a search box "Gõ để tìm" on the right; the grid has headers; the Giá, Diện tích and Phòng ngủ columns are right-aligned, the text columns left-aligned; status cells are coloured badges with Vietnamese text; the price cell of the locked row shows a lock icon; columns are clipped on the right, so the grid scrolls within its region. Step2: dark theme with a black background; white text and the coloured badges are readable. Step3: 360px wide, the page does not overflow; the header, search box and "Thêm dòng" button stack; the grid is clipped inside the region and shows Căn and Trạng thái with badges. Step4: header "0 / 120 dòng"; "Không có dòng nào khớp", "Chữ bạn gõ không có trong dòng nào của vùng này.", and an "Xoá lọc" button. Step5: "Vùng này chưa tải được" plus an explanation and a hint, with a blue "Thử lại" button. All frames match Expected.
  network_observed: no-app-traffic

- eval: E2
  run_id: minted-luoi-va-o-theo-kieu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T02:42:10Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-luoi-va-o-theo-kieu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T02:42:10Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-luoi-va-o-theo-kieu-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T02:42:10Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-luoi-va-o-theo-kieu-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.test.unit
  verified_at: 2026-11-11T02:42:10Z
  carried_from_round: 2
  output: |
    carry-forward tu round 2 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luoi-va-o-theo-kieu-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-11-11T03:18:14Z

- cmd: npm run build
  run_id: minted-luoi-va-o-theo-kieu-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-11-11T03:18:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval khong-phan-biet (pass tren ca HEAD lan baseline; chung minh harness chu khong phai feature — nen viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- make test: E1, E2, E3, E4, E5, E7, E9
- design-floor-s4.mjs: E13

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: baseline do lan dau; cac finding trong hop dong (AC-2, AC-6, AC-8, AC-9) tra ve cho ben cai dat. Verdict round 1: REJECT.
Round 2: sua cac finding, E1-E14 chay lai; E2, E4, E5, E7 la ket qua goc cua round nay.
Round 3: sua cho chu dai doc duoc khi tieu diem vao o; E1, E3, E6, E8, E9, E10, E11, E13, E14 chay lai, E2, E4, E5, E7 carry-forward tu round 2. Tat ca PASS.

### Re-pin lần 1 — 2026-11-11, do gộp nhánh chính (hàng 1d) và sửa ca e2e chờ trang tải xong
run_id: repin-20261111T033949Z-60343
sha: 7c5dae9643cfeaf84dc79d4140a8e49f442b69dc · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 (E12 không khai paths)

### Re-pin lần 2 — 2026-11-11, do sửa ca e2e khung chờ trang tải xong
run_id: repin-20261111T034858Z-39933
sha: 9d1dc0cce8cee9bbbdd03eed577c00789bbaf91b · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 (E12 không khai paths)

### Re-pin lần 3 — 2026-11-11, do hồ sơ vào phạm vi PR 1h khi 1h ghi bản số đo của vòng
run_id: repin-20261111T041922Z-28802
sha: c3b1473948c9267fb0eac0389ba8e36af07cf456 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 (E12 không khai paths)

### Re-pin lần 4 — 2026-11-28, do VP11 lát 1 (PR #136): các luật đã ký đổi theo Hỏi-1/2/4, sửa bản phá loc-dau-cot và pageReady (G-2811-100/108), gộp main 81bc090c
run_id: repin-20261128T130112Z-65735
sha: c9b71e604a94fdcf7393ed7ca35799f9fe70bb93 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 (E12 không khai paths) · diff chạm vật đo ngoài làn máy: E11 — chưa chứng lại, đi vòng S4 delta

### Re-pin lần 5 — 2026-11-29, do hoá cũ do gộp main b590fea9 (#134) cùng commit chữ ký VP11 lát 1
run_id: repin-20261129T003450Z-88583
sha: 81c41dfe511627912a85fafee10339de57650008 · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 (E12 không khai paths)

### Re-pin lần 6 — 2026-12-05, do V-1 (#139): merge of main bd722168; paths declared in this PR; two heavy evals read CI
run_id: repin-20261205T033855Z-58212
sha: 1eef1dbf228781c75915799fc215dc04bbc0d31d · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · diff chạm vật đo ngoài làn máy: E11, E12 — chưa chứng lại, đi vòng S4 delta · chập chờn (đỏ lần đầu, đạt khi chạy lại): bang-hang-dung-tay-nhu-sheet E1 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
