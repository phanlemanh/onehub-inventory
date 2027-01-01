---
schema_version: 2
feature_slug: nap-tep-khoa-khi-dang-ghi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: e00e29cc4588830fb7d5e9a9b6a0ce6048e9d818
human_signoff: Phan Le Manh 2027-01-01
---

# Evidence Report: nap-tep-khoa-khi-dang-ghi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 2) |
| E2 | AC-2 | test | PASS (mang từ vòng 2) |
| E3 | AC-3 | test | PASS (mang từ vòng 2) |
| E4 | AC-4 | test | PASS (mang từ vòng 2) |
| E5 | AC-5 | test | PASS (mang từ vòng 2) |
| E6 | AC-6 | test | PASS (mang từ vòng 2) |
| E7 | AC-7 | test | PASS |
| E8 | AC-4 | ui-check | PASS (mang từ vòng 2) |
| E9 | AC-6 | script | PASS (mang từ vòng 2) |
| E10 | AC-8 | test | PASS (mang từ vòng 2) |
| E11 | AC-6 | script | PASS (mang từ vòng 2) |
| E12 | AC-9 | test | PASS (mang từ vòng 2) |

## Evidence

- eval: E1
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E1-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E2
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E2-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E3
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E3-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E4
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E4-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E5
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E5-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E6
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E6-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E7
  run_id: b9k9uthwl
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T20:35:01Z
  output: |
    bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E7
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: ui-E8-20261231185412
  exit_code: 0
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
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
    carry-forward từ round 2 — delta không chạm paths của eval
    Độ mới của ảnh (ghi ở round 2): ảnh không chụp lại, cũ hơn commit 0915d57a6 có sửa src/modules/imports/ui/import-wizard.tsx; kết luận ba lúc này không đổi chữ hay bố cục là từ đọc mã, không phải từ ảnh chụp ở commit đang chấm.
    Ảnh «ghi dở» hiện «0/450 dòng» (lượt ghi đầu lỗi), không phải dở ở giữa chừng.

- eval: E9
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E9-r2
  exit_code: 0
  verifier: config:executors.script.check
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E10
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E10-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E11
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E11-r2
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

- eval: E12
  run_id: minted-nap-tep-khoa-khi-dang-ghi-E12-r2
  exit_code: 0
  verifier: _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh
  verified_at: 2026-12-31T18:54:12Z
  carried_from_round: 2
  output: |
    carry-forward từ round 2 — delta không chạm paths của eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-khoa-khi-dang-ghi-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-31T20:35:01Z

- cmd: npm run build
  run_id: minted-nap-tep-khoa-khi-dang-ghi-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-31T20:35:01Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-khoa-khi-dang-ghi-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-31T20:35:01Z

## Known limits

Chỗ bằng chứng còn yếu:

- **Phép so khuôn màn (E11) báo đạt nhưng không xem được tệp chính của màn này,** vì nó đọc nhầm một chữ trong chú thích. Phần «mọi việc khác vẫn như cũ» (AC-6) vì thế dựa vào các bài chạy thử màn, không dựa vào phép ấy.
- **Phép trên cơ sở dữ liệu thật (E7) qua ba lần mới có bằng chứng:** trong vòng hai thì không đo được vì máy chấm chưa bật cơ sở dữ liệu; chạy riêng ngoài vòng thì 6/6; chạy lại qua bộ chấm thì 6/6. Giám sát quyết lần cuối là chạy lại của vòng hai, không phải vòng ba. Vòng một cũng mất phép này vì cùng lý do.
- **Chín tệp bài cũ trên cơ sở dữ liệu chạy ngoài bộ chấm.** Chạy lại ở bản được chấm lúc 5:01 ngày 01/01: 51 ca đạt, 0 đỏ, 35 ca bỏ qua (`evidence/chin-tep-bai-cu.md`).
- **Ba ca đo AC-6 được thêm sau khi duyệt phạm vi,** để đo trọn tiêu chí ấy; không đổi chữ nào của tiêu chí.
- Bài bấm đúp dựng bốn bước cao bằng nhau để hai nút trùng chỗ. Với tệp ba dòng ở chiều cao thật thì hai nút không trùng chỗ.

Người dùng còn có thể gặp:

- **Chạm lại muộn vẫn gỡ được lần nạp, như trước.** Khi nạp xong mà có nhiều mục vừa học (khoảng 18 mục ở cửa sổ 1024 × 768), «Hoàn tác» hiện đúng chỗ «Áp» vừa bấm. Chạm lại sau 0,7 giây thì đã chặn; sau 1,2 hay 2 giây thì lần nạp bị gỡ. AC-8 chỉ hứa cho bấm đúp và cú bấm ngay khi màn vừa đổi. Sẽ chữa ở một hàng nhỏ sau hàng này.
- Khi lần nạp không ghi tiếp được nữa, con trỏ bàn phím rơi về đầu trang.
- Hoàn tác hỏng lần đầu thì con trỏ bàn phím mất chỗ, như trước hàng này.

Bài và tệp cũ có đổi:

- Một ca cũ được viết lại theo ngoại lệ chủ kho cho ngày 31/12: nó bấm «Bỏ dòng» giữa lúc đang ghi, điều nay bị khoá. Ca mới bớt một câu đo; việc ấy vẫn được đo ở bài khác.
- Chín tệp bài cũ có thêm 28 lượt chờ 0,7 giây trước khi bấm nút ghi hay nút gỡ. Không câu đo nào khác đổi.
- Danh sách nút được phép khoá có thêm một dòng cho màn này, kèm lý do.
- Nhánh mang nguyên một bản chữa bài của hàng khác: bài Khách đỏ khi sang năm 2027. Không có mã sản phẩm.

## Ngoài hợp đồng

8 mục ngoài hợp đồng từ round trước, round này không chấm lại; người quyết ở Gate 2, xem review-findings.md.

## Analyst

Eval không phân biệt trong lượt này: none. Lượt này chỉ chạy E7 và E7 không có baseline, nên không kết luận được eval nào đỏ trên code cũ. E11 (carry-forward) đã được round 2 ghi là xanh cả trên code cũ: nó chứng minh bộ chấm khuôn, không chứng minh tính năng.

### Baseline không đo

- bash _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh E7: bo qua baseline: tep _acceptance/nap-tep-khoa-khi-dang-ghi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 514cce87d4104305fc6b840d81ddb569684878bd — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần.

## Iterations

Round 1: E7 failed — lệnh chạy trên Mac Studio, phần cuối đầu ra báo bị từ chối kết nối tới cổng 5589 và không có kết quả ca kiểm nào; AC-7 chưa được đo. Returned to implementation.
Round 2: E7 failed — lệnh tự báo «NOT MEASURED» vì Postgres trên máy phụ chưa được bật, không ca nào chạy; lượt chạy riêng sau đó, ngoài vòng, không đổi phán quyết (evidence/vong-2-e7-chay-rieng.md). Returned to implementation.
Round 3: E7 đạt trên Mini M6-01 (khe phu-2); make check, npm run build và make e2e đạt; các eval còn lại carry-forward từ round 2.

Ghi chú về giờ: verified_at của E7 và ba lệnh suite ở round 3 chỉ ghi ngày, vì kết quả được giao không kèm giờ chạy.

### Re-pin lần 1 — 2027-01-01, do gop main, 486 va 487 sau chu ky
run_id: repin-20270101T023609Z-47026
sha: e00e29cc4588830fb7d5e9a9b6a0ce6048e9d818 · suites: 3 lệnh exit 0 · evals: 11/11 eval máy đạt kỳ vọng · ngoài làn máy: E8 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ 276c0db (paths không giao phần đổi, không chạy lại): E1←minted-nap-tep-khoa-khi-dang-ghi-E1-r2, E2←minted-nap-tep-khoa-khi-dang-ghi-E2-r2, E3←minted-nap-tep-khoa-khi-dang-ghi-E3-r2, E4←minted-nap-tep-khoa-khi-dang-ghi-E4-r2, E5←minted-nap-tep-khoa-khi-dang-ghi-E5-r2, E6←minted-nap-tep-khoa-khi-dang-ghi-E6-r2, E12←minted-nap-tep-khoa-khi-dang-ghi-E12-r2 · chạy lại theo phần đổi: E7 (vùng bị chạm: tests/e2e-db/bam-quay-lai.spec.ts), E10 (vùng bị chạm: tests/e2e/nut-luu-dung-cho.spec.ts), E11 (lệnh mang biến shell — không biết lệnh đọc tệp nào), E9 (lệnh trùng một suite chung — suite luôn chạy)
