---
schema_version: 2
feature_slug: nap-tep-ai-de-xuat
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 71190025d500b78b27877dcda53977156cd12394
human_signoff:
---

# Evidence Report: nap-tep-ai-de-xuat

Vòng 12. Mọi eval máy đều xanh, nhưng vòng bị trả lại (REJECT) vì review có hai phát hiện trong hợp đồng (AC-4, xem review-findings.md): đề xuất «Chọn một» có lựa chọn dài hơn 40 ký tự lọt qua rào của máy chủ, nên bấm «Đúng» làm mọi lần xem trước trả lỗi.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-7 | script | PASS |
| E5 | AC-8 | test | PASS |
| E7 | AC-3 | ui-check | PASS |
| E8 | AC-8 | judgment | PASS (đề xuất của hội đồng, chờ người chốt) |
| E9 | AC-3 | script | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-4 | script | PASS |
| E12 | AC-5 | script | PASS |
| E13 | AC-3 | script | PASS |
| E14 | AC-10 | test | PASS |

không chạy theo hồ sơ: E6

## Evidence

- eval: E1
  run_id: minted-nap-tep-ai-de-xuat-E1-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E2
  run_id: minted-nap-tep-ai-de-xuat-E2-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E3
  run_id: minted-nap-tep-ai-de-xuat-E3-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E4
  run_id: minted-nap-tep-ai-de-xuat-E4-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4 (cùng lần chạy với E10, E11, E12).
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E5
  run_id: minted-nap-tep-ai-de-xuat-E5-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E7
  run_id: 20261216125105
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-16T12:51:05Z
  screenshot: evidence/E7-may-doan-1440-light.png
  observed: |
    Sáu khung đã mở. Bước Ghép cột 1440 sáng: «Còn 2 câu», dòng «Giá chào» hòa theo giá trị có dấu «Máy đoán» viền trung tính, một câu lý do, hai nút «Là Diện tích» rồi «Là Giá chào»; dòng «Pháp lý» giữ «Đúng» và «Không phải»; khối «3 cột giữ làm trường riêng» mở sẵn, dòng trường riêng có tên, kiểu và hai nút.
    Sau khi bấm: «Còn 1 câu», Diện tích do người chốt, Phí QL hết dấu. Khung cửa lỗi: không dấu «Máy đoán», không dải báo, hai khối đóng, y như ba tầng. Khung 1024 tối cùng cấu trúc, chữ đọc được.
  network_observed: n-a (driver)
  output: |
    Khung lưu ở evidence/: E7-may-doan-1440-light.png, E7-may-doan-1024-dark.png, E7-dung-1440-light.png, E7-dung-1024-dark.png, E7-cua-loi-1440-light.png, E7-cua-loi-1024-light.png, kèm E7-run.log và E7-network.txt.
    Ghi chú, không phải lỗi: thanh đầu trang dính vẽ giữa trang ở hai khung «dung» do chụp toàn trang sau khi cuộn; khung 1024 tối cao hơn vì dòng xuống hàng; máy chủ cổng 3470 do webServer của bài tự bật rồi tắt.
    Đối chiếu với design-pass: huy hiệu «Máy đoán» nay viền trung tính thay vì xanh, đúng theo quyết định d-20261214T215042Z-45.

- eval: E9
  run_id: minted-nap-tep-ai-de-xuat-E9-r12
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Bước chấm khuôn không in dòng «lệch:» nào.
    3 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: minted-nap-tep-ai-de-xuat-E10-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Cùng lần chạy với E4 (khối b và h của bài Postgres).

- eval: E11
  run_id: minted-nap-tep-ai-de-xuat-E11-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Cùng lần chạy với E4 (khối f của bài Postgres).

- eval: E12
  run_id: minted-nap-tep-ai-de-xuat-E12-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Cùng lần chạy với E4 (khối c và d của bài Postgres).

- eval: E13
  run_id: minted-nap-tep-ai-de-xuat-E13-r12
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: DATABASE_URL= make e2e
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E14
  run_id: minted-nap-tep-ai-de-xuat-E14-r12
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-ai-de-xuat/rang/chay.sh
  verified_at: 2026-12-16T12:51:05Z
  output: |
    Lệnh: bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14
    Chạy 1 lần, qua 1 trên 1, không phương sai.

- eval: E8
  judged_by: judge-subagent (fresh context)
  verdict: PASS
  rationale: Hội đồng ba góc nhìn đều đề xuất PASS (xem Judge panel dưới đây); mục này chờ người chốt ở Cổng 2.
  human_override:  # chi nguoi ghi

### Judge panel E8

Đề xuất của panel: PASS.

- domain-correctness: PASS — Các tệp cùng nói một luật: nạp tệp gọi AI qua đúng một cửa `suggest.ts`, chỉ đề xuất, chỉ gửi tên cột và ví dụ đã che. Hai câu «không AI» còn lại trong 0055 đều có chú thích «Đã được thay (hàng NT-E)» trỏ về 0082. Câu «không AI» của contract (dòng 23) nói rõ là đang lật luật. Trang 0082, mục Status, nói luật «không AI» của hồ sơ `nhap-excel` giữ nguyên làm sử liệu và nay được hàng NT-E thay. Mô tả `imports` trong `modules.yaml` và trang `import-template.md` cũng nhất quán.
- operational-feasibility: PASS — Cả năm tệp nói cùng một luật mới. Câu cũ «Không có lời gọi AI trên đường nhập» còn trong 0055 nhưng có chú «Đã được thay (hàng NT-E)» ngay sau và trỏ về 0082. Dòng «AI-assisted planning call» cũng được chú thay như vậy. Mô tả `imports` trong `modules.yaml` cùng chú thích «Row NT-E (decision 0082)» khớp luật mới. 0082 ở mục Status nói luật «không AI» của hồ sơ `nhap-excel` được giữ nguyên làm sử liệu và nay được hàng NT-E thay.
- spec-alignment: PASS — Trang 0082 nêu một cửa `src/modules/imports/suggest.ts`, chỉ đề xuất, chỉ gửi tên cột và ví dụ đã che. Nó cũng nói luật «không AI» của hồ sơ nhap-excel được giữ nguyên làm sử liệu và nay được hàng NT-E thay. Hai chỗ trong 0055 còn câu «không AI» đều có ghi chú «Đã được thay (hàng NT-E)» ngay sau và trỏ về 0082. Chú thích trong modules.yaml trỏ về 0082 và NT-E. Câu «lần nạp sau cùng dạng không gọi AI» trong import-template.md chỉ nói về lần nạp lại có mẫu, không phải luật cấm AI. Tôi chỉ đọc được các đoạn ngắn của contract.md qua grep, các dòng dài bị cắt.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-ai-de-xuat-SUITE-make_check-r12
  exit_code: 0
  verified_at: 2026-12-16T12:51:05Z

- cmd: npm run build
  run_id: minted-nap-tep-ai-de-xuat-SUITE-build-r12
  exit_code: 0
  verified_at: 2026-12-16T12:51:05Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh khung chứ không phải tính năng; nên viết lại để khẳng định hành vi mới hoặc xác nhận là regression-guard có chủ ý):

- E9 (lệnh: `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`)

Baseline khong do:

- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-ai-de-xuat/rang/chay.sh E14: bo qua baseline: tep _acceptance/nap-tep-ai-de-xuat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 83c534241fa63b7586ba6f11c1adba149299c191 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 12: mọi eval máy xanh (E6 không chạy theo hồ sơ), nhưng review có hai phát hiện trong hợp đồng ở AC-4 (lựa chọn «Chọn một» dài hơn 40 ký tự lọt qua rào, bấm «Đúng» làm xem trước và nạp bị kẹt). Returned to implementation. Lịch sử các round trước nằm trong run-log.jsonl.
