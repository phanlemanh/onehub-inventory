---
schema_version: 2
feature_slug: nap-tep-khoa-khi-dang-ghi
verdict: REJECT
failed_evals: [E7]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f1d5212d5b886b8ccfa74d8d517bd5308b035a64
human_signoff:
---

# Evidence Report: nap-tep-khoa-khi-dang-ghi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | FAIL |
| E8 | AC-4 | ui-check | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-8 | test | PASS |
| E11 | AC-6 | script | PASS |
| E12 | AC-9 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    cùng lần chạy với E1
    __EXIT=0

- eval: E3
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    cùng lần chạy với E1
    __EXIT=0

- eval: E4
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E4
    __EXIT=0

- eval: E5
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    cùng lần chạy với E1
    __EXIT=0

- eval: E6
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E7
  run_id: bmlhq0jfd
  exit_code: 3
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    may-phu: chạy ở mini-m6-02:/Users/manhpl/dev/worktrees.noindex/may-phu-onehub-inventory
    E7: NOT MEASURED, the database is not started: nothing answers on port 5589 (make db-up DB_LANE=l3 DB_PORT=5589)
    dung-cay: {"ma":3,"dung":null,"lan":null}
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=3

- eval: E8
  run_id: ui-E8-20261231185412
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-31T18:54:12Z
  screenshot: evidence/E8-step1.png
  observed: |
    Đã mở cả 6 ảnh bằng Read.
    step1 (đang ghi, 768): bước 4 «Xem trước», bảng 450 dòng; chân thẻ có câu «Đang ghi tệp này. Ghi xong mới đổi bước được; đừng đóng trang.» và nút «Đang ghi…» bên phải, cùng một hàng. Không chữ nào bị cắt.
    step2 (đang ghi, 1440): cùng câu và cùng nút, nằm góc phải chân thẻ.
    step3 (ghi dở, 768): «Đã ghi 0/450 dòng; phần còn lại chưa ghi — lỗi máy chủ. Bấm Thử lại để ghi tiếp.» và «Vẫn không được, hoặc muốn nạp tệp khác, thì tải lại trang; dòng nào đã ghi vẫn ở lại Bảng hàng và không hoàn tác được từ màn này.», nút «Thử lại» bên phải. Chữ xuống dòng đủ, không bị cắt.
    step4 (ghi dở, 1440): cùng hai câu, mỗi câu một dòng, nút «Thử lại» bên phải.
    step5 (đang hoàn tác, 768): bước 5 «Xong», «Đã thêm 450 dòng», câu «Đang gỡ lần nạp tệp này. Xong mới đổi bước được.» và nút «Đang hoàn tác…». Không bị cắt.
    step6 (đang hoàn tác, 1440): giống step5.
    Đối chiếu với Expected, trả lời từ ảnh:
    (1) Đọc được máy đang làm gì và vì sao chưa đổi bước được: CÓ ở lúc đang ghi và đang hoàn tác.
    (2) Ghi dở thì bấm gì: CÓ, câu nói «Bấm Thử lại» và có đúng nút đó.
    (3) Ở 768 chữ bị cắt hay nút chính nhảy chỗ: KHÔNG. Nút vẫn ở cùng ô bên phải chân thẻ, giữa theo chiều dọc.
    Lưu ý cho người ký: ở 768, khi chuyển từ đang ghi sang ghi dở, chân thẻ cao thêm vì câu dài, nên tâm nút thấp xuống khoảng 34 px trên trang (ở 1440 khoảng 10 px), mép phải không đổi. Tôi coi đây là chân thẻ giãn theo chữ, không phải nút nhảy chỗ.
    Lưu ý khác: ở ảnh ghi dở, chân thẻ không có câu riêng nói «chưa đổi bước được»; ở các ảnh đang khoá, bước 1–3 trên thanh bước không trông như bị tắt.
  network_observed: n-a (driver)
  output: |
    E8-step1.png = e8-dang-ghi-768; E8-step2.png = e8-dang-ghi-1440; E8-step3.png = e8-ghi-do-768; E8-step4.png = e8-ghi-do-1440; E8-step5.png = e8-dang-hoan-tac-768; E8-step6.png = e8-dang-hoan-tac-1440
    Độ mới của ảnh: tôi không chụp lại. Ảnh đề ngày 31/12 (19:00 và 20:28), cũ hơn commit 0915d57a6 (01/01 00:24) có sửa src/modules/imports/ui/import-wizard.tsx. Đọc diff a8c8c5072..HEAD của src: chỉ đổi luật chuyển tiêu điểm bàn phím và việc quên tệp sau hoàn tác, không đổi chữ hay bố cục của ba lúc này. Đây là kết luận từ đọc mã, không phải từ ảnh chụp ở commit đang chấm. Nếu lượt chấm cần ảnh đúng commit thì chạy: bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh anh
    Ảnh «ghi dở» hiện «0/450 dòng» (lượt ghi đầu lỗi), không phải dở ở giữa chừng.

- eval: E9
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-31T18:54:12Z
  output: |
    make check
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E10
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    may-phu-xuat-xu: Mini M6 phu
    __EXIT=0

- eval: E11
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E11-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-31T18:54:12Z
  output: |
    2 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E12
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  output: |
    cùng lần chạy với E1
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nap-tep-khoa-khi-dang-ghi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-31T18:54:12Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-khoa-khi-dang-ghi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-31T18:54:12Z

## Known limits

## Ngoài hợp đồng

8 mục ngoài hợp đồng, người quyết ở Gate 2; xem review-findings.md.

## Analyst

Eval không phân biệt (đạt cả trên HEAD lẫn baseline):

- E11 (`R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .`): chứng minh bộ chấm khuôn, không chứng minh tính năng; cần viết lại để đo hành vi mới hoặc xác nhận đây là rào hồi quy có chủ ý.

### Baseline không đo

- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E1: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E4: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E6: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E10: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E7 failed — lệnh chạy trên Mac Studio, phần cuối đầu ra báo bị từ chối kết nối tới 127.0.0.1:5589 và không có kết quả ca kiểm nào; lượt đó chưa cho biết AC-7 đúng hay sai. Returned to implementation.

Round 2: E7 failed — lệnh tự báo «NOT MEASURED»: trên máy phụ không có gì trả lời ở cổng 5589 (Postgres chưa được bật), nên không ca kiểm nào của E7 chạy. AC-7 qua hai lượt vẫn chưa được đo; đây là lỗi dựng môi trường, chưa phải bằng chứng màn làm sai. Muốn đo thì bật cơ sở dữ liệu trên đúng máy chạy lệnh (make db-up DB_LANE=l3 DB_PORT=5589) rồi chạy lại E7. Returned to implementation.

Ghi chú về giờ: verified_at trong báo cáo lấy theo dấu giờ trong run_id của E8, không phải giờ riêng của từng lệnh.
