---
schema_version: 2
feature_slug: mot-cho-luu-lien-he-va-chu-nha
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1fa8015b50a989d50dc380803bf6508ddf235ecf
human_signoff: Manh Phan 2027-01-02
---

# Evidence Report: mot-cho-luu-lien-he-va-chu-nha

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-2 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-1 | test | PASS |
| E4 | AC-1 | ui-check | PASS |
| E5 | AC-2 | test | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-6 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh
  verified_at: 2027-01-01T17:45:06Z
  output: |
    bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh owner
    __EXIT=0

- eval: E2
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh
  verified_at: 2027-01-01T17:45:06Z
  output: |
    bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh contacts
    __EXIT=0

- eval: E3
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh
  verified_at: 2027-01-01T17:45:06Z
  output: |
    bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh web
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

- eval: E4
  run_id: 20270101174506
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2027-01-01T17:45:06Z
  screenshot: evidence/E4-step1.png
  observed: |
    Đã mở cả 12 ảnh bằng Read.
    step1 (ghi mới 1440 sáng): đầu phần «CHỦ NHÀ CỦA CĂN» có «Thôi», «Lưu» cùng hàng, sát mép phải. Không có nút «Ghi chủ nhà». Dưới hai chủ nhà là các ô Tên chủ nhà, Số chủ nhà, Vai. «Ghi cuộc gọi» ở đáy còn. Form ghi mới trong khung hình không có «Thêm số» (theo mã, nút này thuộc form sửa).
    step2 (đang sửa 1440 sáng): «Thôi», «Lưu» cùng x và cùng vị trí so với tên phần như ở step1 (cả trang chỉ lệch 8 px theo cuộn), cùng cỡ, cùng thứ tự. Không có «Ghi chủ nhà». «Thêm số» (nút ghost) nằm dưới ô Số, canh theo cột nhãn. Ô Vai và phần sau phải cuộn mới thấy.
    step3 (ghi mới 360 tối): «Thôi», «Lưu» ở hàng riêng dưới tên phần, không bị cắt; có Tên, Số, Vai; «Ghi cuộc gọi» còn. Tiêu đề hồ sơ rút thành «0902 · ...», tên chủ nhà mẫu dài rút «... Chủ bán 40 ...».
    step4 (đang sửa 360 tối): hai nút đúng cùng toạ độ như step3; «Thêm số» dưới ô số; Vai phải cuộn mới thấy; cùng hai chỗ rút bằng dấu ba chấm như step3. Nút «Thêm ảnh» ở step3 và step4 khuất một phần dưới đầu hồ sơ do đã cuộn.
    step5 (Liên hệ mới 1440 sáng): nhãn «Bản nháp»; đáy đúng một nút xanh «Lưu liên hệ» rộng hết đáy; «Thêm số» dưới ô số; không chữ bị cắt hay chồng trong hồ sơ.
    step6 (sửa Liên hệ 1440 sáng): đáy có «Thôi» và «Lưu liên hệ» bên phải; hai ô số, «Thêm số» dưới các ô; không chồng chữ.
    step7 (số đã hiện 1440 sáng): 0900 000 001 và 0900 000 051 màu xanh, gạch chân.
    step8 (Liên hệ mới 360 tối): một nút đáy «Lưu liên hệ» rộng hết đáy; nhãn xuống dòng gọn, không cắt.
    step9 (sửa Liên hệ 360 tối): «Thôi» và «Lưu liên hệ» ở đáy; «Thêm số» dưới hai ô số; tiêu đề rút «[Tên] Chủ bá...». Không thấy Người tạo hay phần dưới nữa trong khung; ghi chú và «Không bắt buộc» hiện đủ.
    step10 (số đã hiện 360 tối): hai số màu xanh, gạch chân; tiêu đề rút «[Tên] Chủ bá...».
    step11 (Căn mới 1440): một nút «Lưu căn» cùng vị trí, bề rộng, chiều cao và màu với «Lưu liên hệ» ở step5.
    step12 (Căn mới 360 tối): một nút «Lưu căn» giống nút ở step8.
    Lưu ý để người duyệt quyết: ở 360 có chữ rút bằng dấu ba chấm (tiêu đề hồ sơ, tên chủ nhà mẫu rất dài). Tôi không tính là lỗi «bị cắt» của hàng này: lớp truncate của tên chủ nhà đã có ở main 271dc09cc, và mẫu giao diện chung chứa tiêu đề không đổi trong diff. Đây là phán đoán của người chấm.
  network_observed: n-a (driver)
  output: |
    Log server có vài dòng result=server-error với user=- (chạy không cơ sở dữ liệu, các dòng listing/contact=lam-nong là lượt làm nóng); không làm bài nào đỏ.
    Assertion: [PASS] đủ 12 PNG trong .acceptance-runs/mot-cho-luu-lien-he-va-chu-nha/anh-e4; [PASS] «Thôi»/«Lưu» cùng chỗ ở ghi mới và sửa (1440, 360); [PASS] không có «Ghi chủ nhà» khi đang sửa; [PASS] «Thêm số» dưới các ô số (form sửa, Liên hệ nháp và sửa); [PASS] Liên hệ nháp một nút đáy giống «Lưu căn»; [PASS] số đã hiện xanh, gạch chân; [PASS, có lưu ý] không chữ chồng; chữ rút ba chấm ở 360 có từ trước (xem observed). Các phép PASS về hình là nhìn ảnh, không đo DOM.
    Frame đã lưu trong _acceptance/mot-cho-luu-lien-he-va-chu-nha/evidence/: E4-step1.png tới E4-step12.png; log E4-shots.log.

- eval: E5
  run_id: r1-l4-1-20270101174506
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh
  verified_at: 2027-01-01T17:45:06Z
  output: |
    bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh old
    __EXIT=0

- eval: E6
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2027-01-01T17:45:06Z
  output: |
    3 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E7
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-E7-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2027-01-01T17:45:06Z
  output: |
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-01T17:45:06Z

- cmd: npm run build
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T17:45:06Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mot-cho-luu-lien-he-va-chu-nha-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-01T17:45:06Z

## Known limits

## Ngoài hợp đồng

- Có 9 mục ngoài hợp đồng chờ người quyết ở Gate 2, ghi trong review-findings.md.

## Analyst

Eval không phân biệt (đạt ở cả nhánh lẫn baseline):

- E6: lưới khuôn chung của kho, giữ làm phép chống hồi quy; không tự chứng minh hành vi mới.
- E7: lưới mã màu thô chung của kho, giữ làm phép chống hồi quy; không phải bằng chứng riêng cho AC-6.

Baseline khong do:

- bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh owner: bo qua baseline: tep _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 271dc09cc3332ab5dc42a3eb8a3ba30222fd3888 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh contacts: bo qua baseline: tep _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 271dc09cc3332ab5dc42a3eb8a3ba30222fd3888 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh web: bo qua baseline: tep _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 271dc09cc3332ab5dc42a3eb8a3ba30222fd3888 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh old: bo qua baseline: tep _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 271dc09cc3332ab5dc42a3eb8a3ba30222fd3888 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E1 tới E7 và ba lệnh suite đều đạt. verified_at ghi theo mốc giờ của lượt chạy (20270101174506).

### Re-pin lần 1 — 2027-01-01, do ghép hàng «Giữ chữ đang gõ» đã ký, chạm record-panel.tsx mà E1 và E2 đo
run_id: repin-20270101T221259Z-64882
sha: 1fa8015b50a989d50dc380803bf6508ddf235ecf · suites: 3 lệnh exit 0 · evals: 6/6 eval máy đạt kỳ vọng · ngoài làn máy: E4 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · chạy lại theo phần đổi: E1 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs), E2 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs), E3 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs), E5 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs), E6 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs), E7 (mã trong thư mục hồ sơ đổi so pin cũ: _acceptance/mot-cho-luu-lien-he-va-chu-nha/rang/old-cases.mjs)
