---
schema_version: 2
feature_slug: hom-nay-dung-khung-chung
verdict: REJECT
failed_evals: [E12]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 30298e1d1c25d7b1c279bb9acd161d2b6dad2f39
human_signoff:
---

# Evidence Report: hom-nay-dung-khung-chung

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E2A | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E3B | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E4B | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | test | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-11 | script | PASS |
| E12 | AC-12 | ui-check | FAIL |
| E13 | AC-13 | script | PASS |
| E14 | AC-1 | script | PASS (mang từ vòng 1) |
| E15 | AC-8 | script | PASS |
| E16 | AC-9 | script | PASS |

## Evidence

Giờ ghi ở `verified_at` của các eval chạy vòng này là giờ chung, lấy theo mốc trong `run_id` của E12, không phải giờ riêng của từng lệnh. E14 giữ giờ của vòng gốc.

- eval: E1
  run_id: minted-hom-nay-dung-khung-chung-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    8/8 breaks of khung are red as pinned
    __EXIT=0

- eval: E2
  run_id: minted-hom-nay-dung-khung-chung-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    ok  tests/e2e-db/nhac-coc-tam-ngung.spec.ts: 6 passed, 0 skipped, 0 red
    __EXIT=0

- eval: E2A
  run_id: minted-hom-nay-dung-khung-chung-E2A-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    8/8 breaks of goi are red as pinned
    __EXIT=0

- eval: E3
  run_id: minted-hom-nay-dung-khung-chung-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    4/4 breaks of luu-xong are red as pinned
    __EXIT=0

- eval: E3B
  run_id: minted-hom-nay-dung-khung-chung-E3B-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    21/21 breaks of bai-cu are red as pinned
    __EXIT=0

- eval: E4
  run_id: minted-hom-nay-dung-khung-chung-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    29/29 breaks of roi are red as pinned
    __EXIT=0

- eval: E4B
  run_id: minted-hom-nay-dung-khung-chung-E4B-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    ok  tests/e2e-db/roi-trang-doi-phien.spec.ts: 6 passed, 6 skipped, 0 red
    __EXIT=0

- eval: E5
  run_id: minted-hom-nay-dung-khung-chung-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    3/3 breaks of qua-768 are red as pinned
    __EXIT=0

- eval: E6
  run_id: minted-hom-nay-dung-khung-chung-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    4/4 breaks of nhan are red as pinned
    __EXIT=0

- eval: E7
  run_id: minted-hom-nay-dung-khung-chung-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    ok  tests/e2e/cham-hai-lan-khong-doi-gia.spec.ts: 250 passed, 134 skipped, 0 red
    __EXIT=0

- eval: E8
  run_id: minted-hom-nay-dung-khung-chung-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    4/4 breaks of vung-hep are red as pinned
    __EXIT=0

- eval: E9
  run_id: minted-hom-nay-dung-khung-chung-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    4/4 breaks of quyen-that are red as pinned
    __EXIT=0

- eval: E10
  run_id: minted-hom-nay-dung-khung-chung-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    33/33 breaks of rao are red as pinned
    __EXIT=0

- eval: E11
  run_id: minted-hom-nay-dung-khung-chung-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    wiki-lint: 44 entities, 0 errors, 1 warnings
    __EXIT=0

- eval: E12
  run_id: 20261228171749
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-28T17:17:49Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở bằng Read đủ 52 ảnh gốc trong .acceptance-runs/hom-nay-dung-khung-chung/anh và 7 frame đã lưu.

    E12-step1 (hom-nay-goi-1440-light): Hôm nay còn 5 căn; khung C1-1306 ở bên phải, không lớp mờ. Đầu khung có «…», chép đường dẫn, ghim, Trước (mờ), Sau, Đóng. Có «Kết quả cuộc gọi» 7 nút, các thẻ Tính giá / Còn thiếu / Lịch sử / So giá; chân khung có ô ghi chú, «Thôi», «Lưu cuộc gọi».

    E12-step2 (goi và doc ở 1024, Hôm nay cạnh Bảng hàng): cùng mép phải, cùng đỉnh và đáy, cùng các phần và nút đáy. Chế độ gọi: Hôm nay rộng 400, Bảng hàng 320, nhãn nút xuống hai dòng nhưng không mất chữ. Bảng hàng không có nút ghim, Hôm nay có. Ở bang-hang-doc nút lọc hiện «Trạng t...».

    E12-step3 (goi 1440 tối, doc 1440 sáng): cùng một khung. Ở doc hai khung trùng vị trí, có ghim, «Sửa», ảnh xám 1/2, giá 3 tỷ, «Ghi cuộc gọi». Ở goi khung Bảng hàng hẹp hơn nên phần so giá không đứng bên cạnh.

    E12-step4 (nhắn 1440 sáng, nhắn 1024 tối, chưa đọc 1024, không còn 1024): ô nhắn đứng ở khung bên phải, đầu khung «SA5 12.08 · [Tên] An» và chỉ có Đóng, ô soạn sẵn câu hỏi, nút «Gửi». Lúc chưa đọc: «Chưa đọc được hồ sơ của căn này. Bạn vẫn ghi và lưu cuộc gọi được.», nút «Thử lại», chân khung còn «Lưu cuộc gọi». Lúc không còn: «Căn này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.» và ô giữ chữ đã gõ để chép lại.

    E12-step5 (bang-hang-doc-1024-light): khung C1-1306 nổi trên bên phải bảng. Nhãn nút lọc bị cắt thành «Trạng t...»; chữ gợi ý của ô thêm dòng bị mép khung che ở «nhiều dòn».

    E12-step6 (phóng to thanh công cụ 1024): thấy rõ «Trạng t...».

    E12-step7 (phóng to thanh công cụ Bảng hàng 768, chế độ gọi): nút lọc chỉ còn mũi tên, không còn chữ; «Tất cả hàng» bị khung che còn «Tất c».

    Phần còn lại của 52 ảnh:
    - goi 768 (hai màn, sáng và tối): cùng khung, đủ «Thôi» và «Lưu cuộc gọi».
    - goi 360: phiếu «Kết quả cuộc gọi · S1.02(·)S1.02-1406» trong ngăn đáy, có tên căn, «Thôi», «Lưu».
    - doc 768 và 360: giống nhau giữa hai màn; ở 360 mở toàn màn.
    - nhắn 768: ở khung bên phải. Nhắn 360: ngăn đáy, có «Gửi» và «Đóng».
    - chưa đọc 1440 và 768, không còn 1440 và 768 (sáng và tối): cùng câu chữ như trên. Ở 768 không có nút ghim.
  network_observed: n-a (driver)
  output: |
    KẾT LUẬN: FAIL ở đúng một điều, «Không chữ nào bị cắt ở ảnh nào?». Các điều khác đều «có».

    Lệnh: bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh anh (đặt node@24 đầu PATH, Node v24.16.0) -> 2 passed (1.3m), __EXIT=0. Có 52/52 ảnh, chụp mới lúc 00:18–00:19 ngày 29/12. Exit 1 của eval là do đối chiếu ảnh, không phải do lệnh.

    Assertion:
    1. Ở 1024 và 1440, khung ở Hôm nay và Bảng hàng là cùng một khung: CÓ (hom-nay-/bang-hang-goi-* và -doc-* ở 1024 và 1440, sáng và tối). Cùng vị trí bên phải, đỉnh, đáy, đầu khung, các phần, nút đáy. Khác biệt đã thấy: bề rộng ở chế độ gọi, và Bảng hàng ở 1024 không có nút ghim. Theo mã, nút ghim chỉ hiện khi vùng danh sách từ 800 trở lên (pinAvailable); Bảng hàng có thêm cột địa điểm nên vùng hẹp hơn.
    2. Không lớp mờ che danh sách, không dòng nào bị khung che: CÓ. Ở Hôm nay mọi dòng và nút thấy trọn (hom-nay-*-768/1024/1440). Ở Bảng hàng khung nổi che các cột bên phải của lưới (bang-hang-*), các dòng vẫn còn, không có lớp mờ.
    3. Ô nhắn đứng trong đúng khung ấy: CÓ (hom-nay-nhan-768/1024/1440, sáng và tối).
    4. Ở 360 vẫn là ngăn đáy, thấy tên căn và cả hai nút: CÓ (hom-nay-goi-360-*, bang-hang-goi-360-*: tên căn, «Thôi», «Lưu»; hom-nay-nhan-360-*: tên khung, «Gửi», «Đóng»).
    5. «Chưa đọc được» và «không còn» nói rõ chuyện gì và làm gì tiếp: CÓ (hom-nay-chua-doc-*: «Thử lại», vẫn lưu được; hom-nay-khong-con-*: chép lại chữ, đóng khung).
    6. Không chữ nào bị cắt ở ảnh nào: KHÔNG.
     - bang-hang-doc-1024-light và -dark: nút lọc «Trạng t...» (E12-step5, step6).
     - bang-hang-goi-768-* và bang-hang-doc-768-*: nút lọc mất hẳn chữ, chỉ còn mũi tên; «Tất cả hàng» bị khung che còn «Tất c» (E12-step7).

    Để người quyết định xem điều 6 có tính vào AC-12 không:
    - Chữ bị cắt chỉ nằm ở phần danh sách của Bảng hàng, không nằm trong khung và không ở ảnh Hôm nay nào.
    - AC-12 viết «Given Hôm nay với khung mở», và contract ghi lưới Bảng hàng «không đổi».
    - Theo diff với merge-base bcce9bece, data-region.tsx chỉ thêm 2 dòng export, globals.css không đổi, bộ chọn thanh công cụ vẫn khớp thanh cũ của Bảng hàng. Vì vậy nhiều khả năng lỗi có sẵn từ trước; tôi CHƯA chạy trên main để xác nhận.
    - Tôi vẫn chấm đỏ vì câu hỏi ghi «ở ảnh nào».

    Ghi chú, không tính là đỏ:
    - Ở ảnh Hôm nay, tên sàn bịa dài trên thanh đầu bị rút bằng «...» ở 360, 768, 1024 (vỏ ứng dụng).
    - Tên dự án ở cột trái và trong ô lưới của Bảng hàng cũng rút bằng «...».
    - Phần cuộn trong khung bị mép chân khung cắt ngang (hom-nay-goi-1024: hàng «Bao phí»), cuộn được.

    Frame đã lưu trong .acceptance-runs/hom-nay-dung-khung-chung/s4-ui/20261228171749: E12-step1.png đến E12-step7.png và E12-run.log. Step2–4 là ảnh ghép chụp bằng npx playwright screenshot; step6–7 là ảnh cắt phóng từ ảnh gốc.

    Network: driver chỉ chụp ảnh nên không đọc được. Log máy chủ có vài dòng «kết nối rảnh bị đóng» lúc dọn CSDL tạm.

    Dev server do Playwright tự bật và tắt; không dùng cổng 3470. Container onehub-inventory-db-khung đã chạy sẵn, tôi không tắt. Không sửa mã, không ghi gì dưới _acceptance/.

- eval: E13
  run_id: minted-hom-nay-dung-khung-chung-E13-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/hom-nay-dung-khung-chung/rang/chay.sh
  verified_at: 2026-12-28T17:17:49Z
  output: |
    17/17 breaks of doc-lai-that are red as pinned
    __EXIT=0

- eval: E14
  run_id: minted-hom-nay-dung-khung-chung-E14-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T09:19:30Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-hom-nay-dung-khung-chung-E15-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T17:17:49Z
  output: |
    81 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E16
  run_id: minted-hom-nay-dung-khung-chung-E16-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-28T17:17:49Z
  output: |
    81 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-hom-nay-dung-khung-chung-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-28T17:17:49Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance
    __EXIT=0

- cmd: npm run build
  run_id: minted-hom-nay-dung-khung-chung-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-28T17:17:49Z
  output: |
    __EXIT=0

- cmd: DATABASE_URL= make e2e
  run_id: minted-hom-nay-dung-khung-chung-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-28T17:17:49Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

## Known limits

## Ngoài hợp đồng

- Danh sách `paths` của năm phép đo thiếu chính tệp sản phẩm mà cách phá của chúng sửa.
- Đổi sàn thất bại mà không báo gì, trong khi chữ đang gõ đã bị bỏ trước khi gọi máy chủ.
- `left-while-saving` vẫn xanh khi lần lưu hỏng được báo là đã lưu.
- Chốt `BY_HAND` chỉ đếm số dòng của `pha-trinh-duyet.md`, không đo chiều đỏ trong trình duyệt.
- (r1) Mô-đun listings có hai hook cùng tên `useRecordEdit` và hai kiểu cùng tên `RecordEdit`.
- (r1) `rowAfter` bỏ qua các dòng còn lại của khung khi căn vừa gọi đã rời danh sách từ trước.
- (r1) Bài đo «Bỏ thay đổi» ở ô tìm, Ctrl+K, phím / và Lùi chỉ đo thứ biến mất, không đo nơi tới.
- (r1) `parts()` trong bài đo đọc lại có thể rỗng mà hai vế về phần của căn vẫn xanh.

## Analyst

Eval không phân biệt (xanh ở cả HEAD lẫn baseline): E15, E16, cùng một lệnh chấm khuôn thiết kế. Chúng chứng minh bộ chấm chứ không chứng minh tính năng; cần xác nhận đây là rào hồi quy có chủ ý, hoặc viết lại để đòi hành vi mới.

### Baseline khong do

- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh khung: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh goi-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh goi: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh luu-xong: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh bai-cu: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh roi: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh roi-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh qua-768: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh nhan: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh khung-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh vung-hep: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh quyen-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh rao: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh tai-lieu: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/hom-nay-dung-khung-chung/rang/chay.sh doc-lai-that: bo qua baseline: tep _acceptance/hom-nay-dung-khung-chung/rang/chay.sh co o cay dang kiem nhung chua co o merge-base d9be9cb471be268b25d48fa5d427fde1b263071b — eval moi, chay tren code cu khong phan biet gi

## Variance

none — không eval nào chạy nhiều lần trong vòng này.

## Iterations

Round 1: E4 failed — một ca trong `tests/hom-nay-dung-khung-chung/today-message.test.tsx` (tin bị từ chối lúc khung đang mờ) đỏ. Soát mã còn báo hai phát hiện trong hợp đồng ở AC-4 (đăng xuất và đổi sàn bỏ chữ không hỏi). Returned to implementation.

Round 2: E12 failed — chữ bị cắt ở thanh công cụ của lưới Bảng hàng (1024 và 768), ngoài khung. E4 đạt ở vòng này và soát mã không còn phát hiện trong hợp đồng. Ảnh E12 của vòng 1 đã ghi cùng các chỗ cắt ấy nhưng không tính là trượt vì coi là ngoài phạm vi AC-12; vòng 2 tính là trượt theo câu chữ «ở ảnh nào». Nhiều khả năng lỗi có sẵn từ trước, chưa chạy trên main để xác nhận. Người cần quyết điều này có thuộc AC-12 không.
