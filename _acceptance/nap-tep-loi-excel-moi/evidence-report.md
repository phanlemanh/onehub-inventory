---
schema_version: 2
feature_slug: nap-tep-loi-excel-moi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f4f6bd8d0061fa7b92b88773fb95e29302288e73
human_signoff: Manh Phan 2026-12-24
---

# Evidence Report: nap-tep-loi-excel-moi

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Vòng 2: E1, E2, E3, E5 và ba lệnh suite chạy lại tại 5965be2ba; E4 và E6 mang sang từ vòng 1. Soát mã vòng này không nêu mục mới. Bốn mục ngoài hợp đồng mang sang từ vòng 1 (mục «Ngoài hợp đồng»).

Về giờ đo: lượt chạy lại không trả giờ chạy, nên `verified_at` của các khối chạy ở vòng 2 lấy giờ commit của `verified_commit` (2026-12-23T15:14:53Z), là mốc sớm nhất lượt ấy có thể chạy, không phải giờ chạy thật.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-3 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-1 | test | PASS |
| E4 | AC-4 | ui-check | PASS (mang từ vòng 1) |
| E5 | AC-5 | test | PASS |
| E6 | AC-4 | script | PASS (mang từ vòng 1) |

## Evidence

- eval: E1
  run_id: minted-nap-tep-loi-excel-moi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-loi-excel-moi/rang/chay.sh
  verified_at: 2026-12-23T15:43:32Z
  output: |
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-loi-excel-moi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-loi-excel-moi/rang/chay.sh
  verified_at: 2026-12-23T15:43:32Z
  output: |
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-loi-excel-moi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-loi-excel-moi/rang/chay.sh
  verified_at: 2026-12-23T15:43:32Z
  output: |
    __EXIT=0

- eval: E4
  run_id: 20261223135308
  exit_code: 0
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-23T13:53:08Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  screenshot: evidence/E4-step1.png
  observed: |
    Đã mở bằng Read bốn ảnh: hai ảnh đã commit (evidence/e4-1-loi-moi-1440.png, e4-2-loi-moi-1024-toi.png) và hai ảnh tự chụp lại trên dev server ở HEAD c2f601ac7 (E4-step1.png, E4-step2.png).
    E4-step1.png (sáng, rộng 1440): bước 1 «Chọn tệp», tệp bang-hang.xlsx, 17 dòng, bảng xem 10 dòng. Bốn ô mang dấu nền cam: D2 #SPILL!, C3 #CALC!, C5 #CALC!, D6 #UNKNOWN!. Dưới bảng có ba ghi chú «#SPILL! · 1 ô», «#CALC! · 2 ô», «#UNKNOWN! · 1 ô», mỗi ghi chú kèm một câu giải nghĩa, rồi đoạn «Đây là lỗi trong tệp, không phải lỗi của sàn hay quyền của bạn. Máy để trống các ô này ở hàng nạp vào và giữ chữ gốc trong lần nạp tệp. Muốn có giá trị, bạn sửa trong Excel rồi chọn lại tệp.» Có nút nổi «N» của next dev ở mép phải, không thuộc sản phẩm.
    E4-step2.png (tối, rộng 1024): cùng nội dung; bốn ô lỗi nền cam sẫm, chữ cam, nhìn rõ trên nền tối; ba ghi chú và đoạn giải thích hiện đủ, không bị cắt; cũng có nút «N» của next dev.
    Hai ảnh đã commit khớp hai ảnh chụp lại về ô mang dấu, ghi chú, số ô và chữ (khác ở chỗ không có nút «N»).
    Trả lời câu hỏi của eval, chỉ từ ảnh: (1) thấy ô lỗi: CÓ, huy hiệu cam ở D2, C3, C5, D6, khác hẳn ô thường. (2) Hiểu nghĩa bằng lời thường và không tưởng chỉ cần chờ: CÓ, ba câu dưới bảng, không câu nào bảo chờ hay đang tính; hai câu #CALC! và #UNKNOWN! trừu tượng hơn câu #SPILL! (ghi nhận, không làm trượt). (3) Hiểu lỗi ở tệp, không phải ở sàn, và máy làm gì: CÓ, đoạn xám cuối nói rõ. (4) Số trong ghi chú khớp số ô mang dấu: CÓ, #SPILL! 1/1, #CALC! 2/2, #UNKNOWN! 1/1.
  network_observed: clean

- eval: E5
  run_id: minted-nap-tep-loi-excel-moi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-loi-excel-moi/rang/chay.sh
  verified_at: 2026-12-23T15:43:32Z
  output: |
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-loi-excel-moi-E6-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T13:53:08Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval
  output: |
    25 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-loi-excel-moi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-23T15:43:32Z

- cmd: npm run build
  run_id: minted-nap-tep-loi-excel-moi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-23T15:43:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-loi-excel-moi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-23T15:43:32Z

## Known limits

- Chưa có tệp do chính Excel 365 lưu để thử; tệp thử dựng theo đặc tả của Microsoft và ba báo cáo công khai (mục Notes của hợp đồng).
- Chữ lỗi nằm trong cột số thứ tự bị máy tự bỏ thì không được giữ trong bản ghi lần nạp. AC-5 thêm ngoại lệ «xét tên cột» sau khi duyệt phạm vi; chủ kho đã chốt trong phiên giám sát, lời ấy không phải chữ ký cổng (mục Notes của hợp đồng).
- Khi Toà hoặc Tầng là ô lỗi mà ô Căn trống, bước Xem trước đếm số ô giữ chữ gốc dư một ô mỗi dòng; bản ghi sau Áp đúng.
- Sau khi hàng này vào nhánh chính, phần «không sửa bài cũ» của E5 so nhánh chính với chính nó nên không còn gì để bắt; phần chạy bài vẫn đo thật.
- E4 (mang sang từ vòng 1): người soát không chạy lại lệnh chụp ảnh của bài (lệnh ấy ghi vào thư mục hồ sơ), nên nguồn gốc của hai ảnh đã commit chỉ được đối chiếu bằng ảnh chụp lại khớp nội dung.

## Ngoài hợp đồng

Bốn mục mang sang từ vòng 1, vòng này không chấm lại (chi tiết ở `review-findings.md`).

- (r1) Số ô giữ chữ gốc ở Xem trước có thể dư so với bản ghi khi Toà hoặc Tầng lỗi mà ô Căn trống (hai mục soát cùng một lỗi). Đề xuất: known-limits.
- (r1) Phép thử «mẫu gửi AI không chứa chữ lỗi» chạy trên mảng rỗng. Đề xuất: known-limits. Ghi chú: hợp đồng và sổ quyết định ghi rằng phép thử này đã được siết sau vòng 1, ở E1 ca (7).
- (r1) Mọi tệp «theo cách Excel 365 lưu» đều do bài tự dựng. Đề xuất: known-limits.

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Đọc dòng trên cùng giới hạn của nó: vòng này không có eval nào được đo là đạt trên cả HEAD lẫn baseline, nhưng E1, E2, E3, E5 không đo được trên baseline (xem dưới), nên chưa chứng minh được là chúng đỏ trên code cũ. E6 mang sang từ vòng 1, ở vòng ấy đạt trên cả hai phía (lưới hồi quy về khuôn giao diện).

### Baseline khong do

- bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-loi-excel-moi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b57738e8a2e1e6dcadee8e90a79072a6935cc67 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh E2: bo qua baseline: tep _acceptance/nap-tep-loi-excel-moi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b57738e8a2e1e6dcadee8e90a79072a6935cc67 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh E3: bo qua baseline: tep _acceptance/nap-tep-loi-excel-moi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b57738e8a2e1e6dcadee8e90a79072a6935cc67 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-loi-excel-moi/rang/chay.sh E5: bo qua baseline: tep _acceptance/nap-tep-loi-excel-moi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9b57738e8a2e1e6dcadee8e90a79072a6935cc67 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1–E6 và ba lệnh suite đều đạt tại c2f601ac7; soát mã nêu lỗi ở AC-1 (ô trạng thái lỗi khi tệp có lý do ngừng khác) và AC-5 (cột số thứ tự có ô lỗi), cùng các mục ngoài hợp đồng; chờ người quyết.
Round 2: sau khi sửa (không luật nào của dòng ghi đè ô lỗi; cột chạy liền số có ô lỗi chỉ bị bỏ khi tên cột nói là số thứ tự), E1, E2, E3, E5 và ba lệnh suite đạt tại 5965be2ba; E4, E6 mang sang; soát mã không nêu mục mới.

### Re-pin lần 1 — 2026-12-23, do ghép main 6173efabe có #425, #418, #399 trước chữ ký; bảy tệp bài của #425 làm E5 cũ
run_id: repin-20261223T231731Z-78035
sha: ed53980d25db8111003b277b7c213c603901a28c · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 5965be2 (paths không giao phần đổi, không chạy lại): E1←minted-nap-tep-loi-excel-moi-E1-r2, E2←minted-nap-tep-loi-excel-moi-E2-r2, E3←minted-nap-tep-loi-excel-moi-E3-r2 · chạy lại theo phần đổi: E5 (vùng bị chạm: tests/bai-do.test.ts), E6 (lệnh mang biến shell — không biết lệnh đọc tệp nào)

### Re-pin lần 2 — 2026-12-24, do ghép main 03521dded có DT-6 sau chữ ký
run_id: repin-20261224T022205Z-50657
sha: f4f6bd8d0061fa7b92b88773fb95e29302288e73 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ ed53980 (paths không giao phần đổi, không chạy lại): E1←minted-nap-tep-loi-excel-moi-E1-r2, E2←minted-nap-tep-loi-excel-moi-E2-r2, E3←minted-nap-tep-loi-excel-moi-E3-r2 · chạy lại theo phần đổi: E5 (vùng bị chạm: tests/db/them-can-theo-vi-tri.db.test.ts), E6 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
