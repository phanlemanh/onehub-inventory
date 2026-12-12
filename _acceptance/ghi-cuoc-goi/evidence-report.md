---
schema_version: 2
feature_slug: ghi-cuoc-goi
verdict: REJECT
failed_evals: [E2, E2A, E2U]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: b3dc2438acd1be06c61cbc10638b088f1cefedea
human_signoff:
---

# Evidence Report: ghi-cuoc-goi

Round 1. Ba eval không đạt: E2, E2A, E2U. Các eval còn lại đạt.

Bộ test không chạy: eval đỏ E2, E2A (các lệnh suite make check, npm run build, DATABASE_URL= make e2e không được chạy vòng này).

Không có lệnh fail nào mà không gắn eval.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E1U | AC-1 | ui-check | PASS |
| E1K | AC-1 | script | PASS |
| E1P | AC-1 | script | PASS |
| E11 | AC-1 | script | PASS |
| E2 | AC-2 | test | FAIL |
| E2A | AC-2 | test | FAIL |
| E2U | AC-2 | ui-check | FAIL |
| E2F | AC-2 | script | PASS |
| E3 | AC-3 | test | PASS |
| E3U | AC-3 | ui-check | PASS |
| E4 | AC-4 | test | PASS |
| E4b | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E7b | AC-7 | test | PASS |
| E7U | AC-7 | ui-check | PASS |
| E8 | AC-8 | test | PASS |
| E8b | AC-8 | script | PASS |
| E8c | AC-8 | test | PASS |
| E8d | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E9U | AC-9 | ui-check | PASS |
| E10 | AC-10 | test | PASS |
| E10b | AC-10 | test | PASS |
| E10c | AC-10 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-ghi-cuoc-goi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh luật chạy xong, không lỗi

- eval: E1U
  run_id: 20261212025919
  exit_code: 0
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-12-12T02:59:19Z
  screenshot: evidence/E1U-step1.png
  observed: |
    1440 sáng: bảng 60 hàng, chưa mở ngăn. Hàng 1404 mở Gọi tại chỗ: ngăn phải khoảng 590, bảng còn thấy khoảng 513; nhóm bốn nút kết quả, ba tab, ô ghi chú 0/500, đáy đúng hai nút «Thôi» và «Lưu cuộc gọi», không hộp thoại. Gõ chữ rồi «Thôi» thì hỏi «Bỏ thay đổi?» với «Bỏ thay đổi» và «Ở lại». Ở 414 mở ngăn kết quả của hàng 14. Khớp Expected; 1024 tối cũng đúng bố cục.
  network_observed: clean

- eval: E1K
  run_id: minted-ghi-cuoc-goi-E1K-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-12T02:59:19Z
  output: |
    23 tệp giao diện ngoài bản đồ

- eval: E1P
  run_id: minted-ghi-cuoc-goi-E1P-r1
  exit_code: 0
  baseline: red
  verifier: config:executors.test.proof_gate
  verified_at: 2026-12-12T02:59:19Z
  output: |
    vitest tools/proof_gate xanh

- eval: E11
  run_id: minted-ghi-cuoc-goi-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    pha-thu: 20/20

- eval: E2
  run_id: minted-ghi-cuoc-goi-E2-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    9 ca đỏ, 7 ca bị bỏ qua (ghi-cuoc-goi.spec.ts: vao-goi-theo-kho ở 360, 414, 1024, 1440; ket-qua-va-tab ở 1024, 1440; doi-tab-giu-gia-tri ở 1440; khong-cuon-ngang ở 1024, 1440).
    Lỗi chung: openKept không tìm thấy [data-slot="record-panel"] sau khi mở /inventory?role=ListAgent&record=<id> (hết 5000ms, element(s) not found), tại tests/e2e/ghi-cuoc-goi.spec.ts:43.

- eval: E2A
  run_id: minted-ghi-cuoc-goi-E2A-r1
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    3 ca đỏ, 5 bị bỏ qua: axe-goi ở 1024 và 1440; axe-doi-chung ở 1440.
    Lỗi chung như E2: openKept không tìm thấy [data-slot="record-panel"] (hết 5000ms), tests/e2e/ghi-cuoc-goi.spec.ts:43.

- eval: E2U
  run_id: 20261212025919
  exit_code: 1
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-12-12T02:59:19Z
  screenshot: evidence/E2U-step1-1440-light.png
  observed: |
    Đã mở từng khung bằng Read. 1440 vỏ mặc định (cột thứ hai mở, ngăn 590): bốn nút kết quả xếp HAI hàng hai nút, không phải một hàng như Expected. 1024 sáng và tối (ngăn 399): hai hàng hai nút, đúng. 1440 gập cột thứ hai (ngăn 767): bốn nút một hàng, đúng. Hàng tab Tính giá, Còn thiếu (số), Lịch sử đúng; nhóm kết quả và ô Ghi chú ở nguyên chỗ trên cả ba tab; không chữ cắt, không cuộn ngang, sáng và tối đều đọc rõ.
    Tab Lịch sử hiện «Không tải được lịch sử. Máy chủ chưa trả lời; bấm «Thử lại».» thay cho các dòng lịch sử, vì GET /api/v1/listings/<id>/events trả lỗi máy chủ (chạy với DATABASE_URL trống). Kéo thanh chia trong chế độ Gọi không đổi độ rộng ngăn (591 và 767 giữ nguyên) nên không quan sát được mốc 672; ở ngăn 675 các nút vẫn hai hàng.
  network_observed: app-fail

- eval: E2F
  run_id: minted-ghi-cuoc-goi-E2F-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-12T02:59:19Z
  output: |
    design-floor-s4 không báo vi phạm

- eval: E3
  run_id: minted-ghi-cuoc-goi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh luật chạy xong, không lỗi

- eval: E3U
  run_id: 20261212025919
  exit_code: 0
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-12-12T02:59:19Z
  screenshot: evidence/E3U-step1.png
  observed: |
    Chế độ Gọi của căn «S1.05 · 0503» ở 1440: đầu ngăn có tên căn và năm dữ kiện (Giá chào 3,83 tỷ · Bao phí; Lên bảng 40 ngày; Đổi giá 23 ngày trước; Xác nhận chưa; Mức đủ thông tin 3/5 thiếu Nội thất, Hiện trạng). Dưới đó dòng «Gọi lần trước · 3 ngày trước · Giữ giá · «[Tên] hẹn xem nhà chiều thứ bảy»», rồi nhóm kết quả và ba tab. Khớp Expected. Khung bước 1 là bản sao của bước 2 vì bước gieo dữ liệu không có ảnh riêng.
  network_observed: n-a (driver)

- eval: E4
  run_id: minted-ghi-cuoc-goi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh tinh-gia chạy xong, không lỗi

- eval: E4b
  run_id: minted-ghi-cuoc-goi-E4b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh man chạy xong, không lỗi

- eval: E5
  run_id: minted-ghi-cuoc-goi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh man chạy xong, không lỗi

- eval: E6
  run_id: minted-ghi-cuoc-goi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh man chạy xong, không lỗi

- eval: E7
  run_id: minted-ghi-cuoc-goi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh db chạy xong, không lỗi

- eval: E7b
  run_id: minted-ghi-cuoc-goi-E7b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    1 passed (44.2s)

- eval: E7U
  run_id: 20261212025919
  exit_code: 0
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-12-12T02:59:19Z
  screenshot: evidence/E7U-step1.png
  observed: |
    Sau khi mở Gọi căn 1404 và bấm G, «Giữ giá» được chọn, tab «Còn thiếu» có số 1 với dòng «Tài chính». Sau khi lưu, hồ sơ về chế độ Xem, có thông báo «Đã lưu cuộc gọi của [MAU] Toà E1 · 1404.»; «Lịch sử» có dòng «Gọi chủ nhà · Giữ giá» kèm ghi chú «[Tên] hẹn gọi lại tuần sau», vai «Bạn» và giờ, đứng trên «Đổi thông tin» và «Xác nhận với chủ nhà» của cùng lần lưu; mức đủ lên «Đủ thông tin · 5/5». Khớp Expected. Khung bước 2 chụp có thể trước lần vẽ lại của nút «1. Không vay», không phải lỗi sản phẩm vì dữ liệu sau lưu đúng.
  network_observed: clean

- eval: E8
  run_id: minted-ghi-cuoc-goi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh db chạy xong, không lỗi

- eval: E8b
  run_id: minted-ghi-cuoc-goi-E8b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    cach-ly: 58 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E8c
  run_id: minted-ghi-cuoc-goi-E8c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    src/generated/ontology.ts is up to date (32 entities)

- eval: E8d
  run_id: minted-ghi-cuoc-goi-E8d-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.test.mot_cua
  verified_at: 2026-12-12T02:59:19Z
  output: |
    one-door.test.ts xanh

- eval: E9
  run_id: minted-ghi-cuoc-goi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh man chạy xong, không lỗi

- eval: E9U
  run_id: 20261212025919
  exit_code: 0
  baseline: n-a
  verifier: config:capture.ui
  verified_at: 2026-12-12T02:59:19Z
  screenshot: evidence/E9U-step1.png
  observed: |
    Căn 1404 ở Gọi, chọn «Hạ giá», giá mới 4,59 tỷ, ghi chú 29/500. Khi mất mạng và bấm lưu: hồ sơ ở lại Gọi, giá và ghi chú còn nguyên, dòng đỏ «Chưa lưu — mất kết nối mạng...» và biểu ngữ mất mạng, không chữ «đã lưu», cơ sở dữ liệu 0 dòng cuộc gọi. Có mạng bấm lần hai: về Xem, thông báo «Đã lưu cuộc gọi...», đúng một dòng cuộc gọi trong lịch sử. Khớp Expected.
  network_observed: clean

- eval: E10
  run_id: minted-ghi-cuoc-goi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh man chạy xong, không lỗi

- eval: E10b
  run_id: minted-ghi-cuoc-goi-E10b-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh db chạy xong, không lỗi

- eval: E10c
  run_id: minted-ghi-cuoc-goi-E10c-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ghi-cuoc-goi/rang/chay.sh
  verified_at: 2026-12-12T02:59:19Z
  output: |
    lệnh ra-ngoai chạy xong, không lỗi

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness chứ không phải feature; viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E1K (lệnh design-floor-khuon --kiem)
- E2F (lệnh design-floor-s4)
- E8d (npx vitest run src/modules/identity/one-door.test.ts)

Baseline khong do:
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh luat: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh axe: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh tinh-gia: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh man: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh db: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh e2e-db: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh cach-ly: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh mo-hinh: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh ra-ngoai: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ghi-cuoc-goi/rang/chay.sh pha-thu: bo qua baseline: tep _acceptance/ghi-cuoc-goi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f1fd3f1b2ed8bcc27caf9d0dd79ce9a6a6b38050 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không eval nào có pass_rate lẫn lộn)

## Iterations

Round 1: E2, E2A, E2U failed — E2 và E2A: ca e2e không tìm thấy [data-slot="record-panel"] sau khi mở hồ sơ căn nên 9 ca và 3 ca đỏ; E2U: ở 1440 vỏ mặc định bốn nút kết quả xếp hai hàng thay vì một, thanh chia không đổi độ rộng ngăn ở chế độ Gọi, tab Lịch sử gặp lỗi máy chủ khi tải lịch sử. Returned to implementation.
