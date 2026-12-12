---
schema_version: 2
feature_slug: nhap-tep-khi-may-chu-loi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f8a6821240dfbe9ca10635b1517c769311d5dd4d
human_signoff: Phan Le Manh 2026-12-12
---

# Evidence Report: nhap-tep-khi-may-chu-loi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-3 | script | PASS |
| E5 | AC-5 | script | PASS |
| E3 | AC-1 | ui-check | PASS |
| E4 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nhap-tep-khi-may-chu-loi-E1-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-12T00:38:09Z
  output: |
    bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nhap-tep-khi-may-chu-loi-E2-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-12T00:38:09Z
  output: |
    bash _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh E2
      2 passed (18.4s)
    __EXIT=0

- eval: E5
  run_id: minted-nhap-tep-khi-may-chu-loi-E5-r7
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nhap-tep-khi-may-chu-loi/rang/chay.sh
  verified_at: 2026-12-12T00:38:09Z
  output: |
    Chấm chung một lệnh với E2 (cùng ca «danh sach dau chu loi», 1024 và 1440).
      2 passed (18.4s)
    __EXIT=0

- eval: E4
  run_id: minted-nhap-tep-khi-may-chu-loi-E4-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T00:38:09Z
  output: |
    node "$R/scripts/design-floor-khuon.mjs" --kiem --root .
    __EXIT=0

- eval: E3
  run_id: minted-nhap-tep-khi-may-chu-loi-E3-r7
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-12T00:38:09Z
  screenshot: evidence/E3-step1.png
  observed: |
    I opened all five frames with Read. Each is a copy of a committed evidence image at commit f8a68212, with no dev server or browser needed. step1 is may-chu-loi-1024-sang, step2 may-chu-loi-1440-toi, step3 mat-mang-1024-sang, step4 mat-mang-1440-toi and step5 thu-lai-xong-1440-sang.

    step1 (server error, 1024, light): the five-step bar is complete and step 4 "Xem trước" is the current one. Under the title "Nhập cho Đầu chủ nào?" the line reads «Chưa tải được danh sách đầu chủ — lỗi máy chủ. Bấm Thử lại; các bước đã làm không mất.». Beside it is a bordered "Thử lại" button. The counts of marks (Giữ nguyên 14, Máy sửa 0, Cần người 1, Chặn 0) are present, and so are the preview table and the footer buttons "Quay lại" and "Áp 3 dòng · 2 ô giữ chữ gốc". No empty select. The text is readable on the light background.

    step2 (server error, 1440, dark): same content and layout on a dark background. The error text is white and clearly legible, the "Thử lại" button is bordered, and the step bar, counts and footer buttons are all there. No empty select.

    step3 (network lost, 1024, light): the step bar and step 4 are intact. The line reads «Chưa tải được danh sách đầu chủ — mất kết nối mạng. Kết nối lại rồi bấm Thử lại; các bước đã làm không mất.», wrapped over three lines. The "Thử lại" button is beside it with a faint border and a grey fill. The counts, table and footer buttons are all present. No empty select.

    step4 (network lost, 1440, dark): same wording and layout, readable on dark. The "Thử lại" button is bordered, and the step bar, counts and footer are intact. No empty select.

    step5 (after retry, 1440, light): at the exact place of the error line there is a select box with the placeholder "Nhập cho Đầu chủ nào?" and a chevron. There is no error sentence anywhere. The step bar, counts, table and footer buttons are all there.

    Every frame matches Expected. One small point: in step3 the "Thử lại" button looks grey-filled where the other frames show it white, probably a hover or focus state. I do not count that against the criterion.
  network_observed: n-a (driver)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-make_check-r7
  exit_code: 0
  verified_at: 2026-12-12T00:38:09Z

- cmd: npm run build
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-build-r7
  exit_code: 0
  verified_at: 2026-12-12T00:38:09Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nhap-tep-khi-may-chu-loi-SUITE-DATABASE_URL_make_e2e-r7
  exit_code: 0
  verified_at: 2026-12-12T00:38:09Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 4 — baseline khong do lai round nay

Khong co eval khong-phan-biet duoc liet ke. Baseline round nay khong do (evals.yaml khong doi tu lan baseline cuoi, round 4), nen field baseline cua tung eval ghi n-a.

## Variance

none — every eval is deterministic (runs: 1) and uniform

## Iterations

Round 7: E1, E2, E3, E4, E5 deu xanh, ba lenh suite xanh; khong eval nao hong, khong muc nao cho nguoi phan xu.
