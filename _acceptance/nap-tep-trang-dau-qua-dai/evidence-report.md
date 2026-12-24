---
schema_version: 2
feature_slug: nap-tep-trang-dau-qua-dai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 292c50d7dbc74564677f7b977a27146453b6b8c7
human_signoff: Manh Phan 2026-12-23
---

# Evidence Report: nap-tep-trang-dau-qua-dai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Lượt này (kit đánh số 4) chạy lại ba lệnh suite trên commit 6edcaead8, cả ba đều đạt. Sáu eval E1–E6 không chạy lại: kết quả được mang sang từ vòng 3, đo trên commit 6354fe72e, vì phần thay đổi sau đó không chạm tệp trong phạm vi đo của chúng. Theo dòng sổ d-20261223T140216Z-36, đây là lượt chạy lại theo luật 48 mục 3 (đỏ do hạ tầng), không tính là một vòng chấm; chi tiết ở `evidence/vong-3-chay-lai-make-check.md`.

Hai mục ngoài hợp đồng trong `review-findings.md` chưa có trong danh sách giới hạn đã biết của hợp đồng (ca «no name is borrowed» và phép đo E6). Người quyết ở Gate 2.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 3) |
| E2 | AC-3 | test | PASS (mang từ vòng 3) |
| E3 | AC-4 | test | PASS (mang từ vòng 3) |
| E4 | AC-2 | ui-check | PASS (mang từ vòng 3) |
| E5 | AC-5 | test | PASS (mang từ vòng 3) |
| E6 | AC-2 | script | PASS (mang từ vòng 3) |

## Evidence

- eval: E1
  run_id: minted-nap-tep-trang-dau-qua-dai-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
    bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-trang-dau-qua-dai-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
    bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh E2
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-trang-dau-qua-dai-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
    bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh E3
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: ui-E4-20261223131916
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
  screenshot: /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/distracted-mclean-c7bc54/.acceptance-runs/nap-tep-trang-dau-qua-dai/s4-ui/20261223131916/E4-step1.png
  observed: |
    Đã mở bằng Read cả 4 frame.

    E4-step1.png (bản chép y nguyên của e4-1-trang-qua-dai-1440.png): bước 1 «Chọn tệp», đầu khối ghi «kho.xlsx · 320 dòng», thẻ tệp «kho.xlsx, .xlsx · 402 KB» có nút «Đổi tệp». Mục «Đọc từ tệp» có hai nút trang. «Lưu trữ · hơn 50.000 dòng» là chữ xám nhạt, viền mờ, không nền. «Đang bán · 320 dòng» chữ đậm, nền xanh nhạt (đang chọn). Ngay dưới là câu «Trang «Lưu trữ» không chọn được: mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.», đọc được mà không cần rê chuột. Bên dưới là bảng xem nhanh (Mã căn, X-0 đến X-8), dòng 1 gắn huy hiệu «Dòng tiêu đề», và nút «Tiếp».
    Trả lời ảnh một:
    (a) Có: trang «Lưu trữ», «hơn 50.000 dòng» (tệp dựng 60.000 dòng, màn ghi theo dạng «hơn 50.000», không ghi số chính xác), tối đa 5.000 dòng mỗi trang.
    (b) Có: trang đang đọc là «Đang bán · 320 dòng», được tô nền và đầu khối ghi 320 dòng.
    (c) Có: trang quá dài bị làm mờ, khác rõ với trang chọn được.

    E4-step2.png (bản chép y nguyên của e4-2-tu-choi-1440.png): cùng bước 1, vùng «Kéo tệp vào đây» với dòng «.xlsx hoặc .csv, tối đa 10 MB và 5.000 dòng…» và nút «Chọn tệp». Dưới đó là câu «Trang «Lưu trữ» có hơn 50.000 dòng, mỗi trang tối đa 5.000 dòng. Tách trang này rồi nạp từng phần.» kèm nút «Chọn tệp khác». Không có danh sách trang, không còn «Đang đọc tệp…».
    Trả lời ảnh hai: có đủ tên trang, số dòng, mức mỗi trang và việc làm tiếp.

    E4-repro-step1.png và E4-repro-step2.png (tôi tự chụp lại trên mã HEAD 6354fe72e tại 127.0.0.1:3470): nội dung và bố cục nhìn giống hệt hai ảnh tương ứng ở trên. Byte khác nhau (sha256 không trùng), tôi không so từng điểm ảnh.

    Kết luận: khớp Expected, mọi câu trả lời là «có» và chỉ được vào ảnh.
  network_observed: clean

- eval: E5
  run_id: minted-nap-tep-trang-dau-qua-dai-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
    bash _acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh E5
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-trang-dau-qua-dai-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T13:19:16Z
  carried_from_round: 3
  output: |
    carry-forward tu round 3 — delta khong cham paths cua eval
    2 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-trang-dau-qua-dai-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-23T14:03:07Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- cmd: npm run build
  run_id: minted-nap-tep-trang-dau-qua-dai-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-23T14:03:07Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-trang-dau-qua-dai-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-23T14:03:07Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

## Known limits

- Ngoài-1: Một ghi chú trong mã đọc tệp còn tả luật cũ, tức cả tệp bị từ chối khi có trang quá dài. Người dùng không thấy khác gì.
- Ngoài-2: Một ghi chú trong bài kiểm còn tả trạng thái tạm đã qua. Người dùng không thấy khác gì.
- Ngoài-3: Phép đo của hàng này không chạy lại các bài kiểm nằm cạnh mã Nạp tệp; bộ kiểm chung của kho có chạy các bài ấy.
- Ngoài-4: Ca thử cho tệp mà máy không đếm trước được vẫn đạt cả khi tệp thử đếm được, nên một lỗi về sau ở loại tệp hiếm này dễ lọt.

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval không phân biệt (đạt trên cả nhánh lẫn bản gốc, đo ở round 1):

- E6 (bước chấm khuôn): đạt cả trên code cũ, nên tự nó không chứng minh tính năng. Cần người xác nhận đây là chốt hồi quy có chủ ý, hoặc viết lại để khẳng định hành vi mới.

Baseline khong do:

- E1, E2, E3, E5: ở round 1 bỏ qua đối chứng vì tệp `_acceptance/nap-tep-trang-dau-qua-dai/rang/chay.sh` chưa có ở merge-base d9215a671331c5fae06512bcd326fa06ac5dea52 (eval mới, chạy trên code cũ không phân biệt gì).
- E4: không có kết quả đối chứng trên code cũ.
- Cả sáu eval: field baseline ghi n-a vì round này không đo.

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: sáu eval đều đạt, nhưng lệnh suite `make check` không đạt (8 bài đỏ trong 4 tệp bài; phần đuôi log nêu tools/proof_gate/proof-gate.test.ts). Bị loại, trả về bước làm.
Round 2: ba lệnh suite (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đều đạt trên commit dfc551814; sáu eval mang sang từ round 1.
Round 3: sáu eval chạy đạt trên commit 6354fe72e; `npm run build` và `DATABASE_URL= make e2e` đạt; `make check` không đạt ở bước `typecheck` do tệp sinh `.next/types` cũ còn sót trên máy chấm. Bị loại.
Lượt 4 (chạy lại theo luật 48 mục 3, không tính là vòng chấm): không sửa mã; ba lệnh suite đều đạt trên commit 6edcaead8; sáu eval mang sang từ round 3.

### Re-pin lần 1 — 2026-12-23, do ghép main 3806429ea (#424, #426) vào nhánh sau vòng chấm
run_id: repin-20261223T154343Z-62181
sha: a14888e3545c47c64fb6ac200cbe5b4048268373 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json)

### Re-pin lần 2 — 2026-12-23, do ghép main d39afba9c có #425 vào nhánh sau chữ ký
run_id: repin-20261223T213806Z-91909
sha: 292c50d7dbc74564677f7b977a27146453b6b8c7 · suites: 3 lệnh exit 0 · evals: 5/5 eval máy đạt kỳ vọng · ngoài làn máy: E4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/nap-tep-trang-dau-qua-dai/rang/ci-e2e-db.json)
