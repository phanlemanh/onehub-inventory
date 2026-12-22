---
schema_version: 2
feature_slug: luoi-mot-kieu-dong-cong-cu
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 88166e8e0a15b5c87c8141835e1893105660b756
human_signoff:
---

# Evidence Report: luoi-mot-kieu-dong-cong-cu

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

Round 3. Cả 12 eval đạt, nhưng lệnh hồi quy `DATABASE_URL= make e2e` (không gắn eval nào) đỏ, nên lượt chấm này là REJECT.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | script | PASS |
| E11 | AC-1 | ui-check | PASS |
| E12 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E1 một kiểu dòng công cụ ở 1024 và 1440; chiều đỏ

- eval: E2
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E2 không còn nút «Cột», ô tích trong «Hiển thị»; chiều đỏ

- eval: E3
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E3 hàng công cụ điện thoại của Bảng hàng như BH-4

- eval: E4
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E4 sàn chiều cao của khung

- eval: E5
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E5 nút việc chính: cỡ, không biểu tượng, vai; chiều đỏ

- eval: E6
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E6 toàn màn hình của một bảng Cài đặt; chiều đỏ

- eval: E7
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E7 bàn phím, tên, trợ năng sáng và tối; chiều đỏ

- eval: E8
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E8-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E8 mọi bảng đã khai, không nút cột riêng, một thứ tự; chiều đỏ

- eval: E9
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: nut_chung còn «Cột» đỏ với «screens.yaml still lists «Cột»»

- eval: E10
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh
  verified_at: 2026-12-22T00:07:46Z
  output: |
    đạt: E10 chưa kéo thì bằng main từng cột; chiều đỏ

- eval: E11
  run_id: 20261222000746
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-22T00:07:46Z
  screenshot: evidence/E11-step1.png
  observed: |
    Đã mở bằng Read các khung sau (1440: inventory, contacts, sent, labels, fields, aliases, pending-units, templates, contacts-mo, sent-ho-so, contacts-toi, fields-toi; 360: cả tám bảng), các khung trước (inventory-360, contacts-1440, labels-1440, sent-360) và hai ảnh chuẩn.
    - 1440 sau, cả tám bảng: bên phải dòng công cụ là «Hiển thị» (có chữ) rồi nút toàn màn hình, cùng chỗ. Bên trái trống, riêng Bảng hàng có «Trạng thái» (đúng như ảnh chuẩn). Riêng Bảng hàng thêm «Góc nhìn» và «Thêm góc nhìn» đứng trước «Hiển thị», cũng giống ảnh chuẩn.
    - Nút việc chính ở đầu màn (Thêm căn, Thêm liên hệ, Gửi căn, Thêm nhãn riêng, Thêm trường riêng, Thêm cách viết, Khớp với danh mục) cùng cỡ chữ và chiều cao, không biểu tượng. «Thêm liên hệ» đã mất dấu «+» so với khung trước. Mẫu nhập không có nút việc chính, đúng như ảnh chuẩn.
    - Mọi bảng có khung viền và đường kẻ trên ở dòng công cụ.
    - 360 sau: bảy bảng có «Hiển thị» còn chữ, đặt phải trên đầu bảng. Bảng hàng ở 360 vẫn là danh sách thẻ với «Trạng thái» và các biểu tượng Lọc, giống hệt khung trước và ảnh chuẩn dien-thoai-360, nên không có «Hiển thị»; đây là khác biệt có sẵn, không phải lỗi mới.
    - Khung trước (main): nút «Cột» ở bên trái ở bảy bảng, đúng như đề nói.
    - contacts-1440-mo: bấm «Hiển thị» mở menu «Hiện cột» có dấu tích từng cột, không che nút nào.
    - sent-1440-ho-so: hồ sơ mở bên phải; dòng công cụ vẫn hiện nút cài đặt (biểu tượng) và toàn màn hình, không bị che. Nút «Gửi căn» ở đầu màn bị ngăn nổi che, đúng như hôm nay theo AC-6.
    - Tối (contacts-1440-toi, fields-1440-toi): đọc được, chữ, viền, nút xanh và «Hiển thị» rõ, bố cục như bản sáng.
  network_observed: n-a (driver)
  output: |
    PASS: khung trước có «Cột» bên trái ở bảy bảng.
    Khung đã lưu: E11-step1..step8.png (inventory-1440, contacts-1440, sent-1440, inventory-360, contacts-1440-mo, sent-1440-ho-so, contacts-1440-toi, truoc/contacts-1440) và E11-network.txt, trong .acceptance-runs/luoi-mot-kieu-dong-cong-cu/s4-ui/20261222000746/.
    Ghi chú: không khởi động server nào, bước này chỉ mở khung đã chụp. Chưa có mạng để đọc.

- eval: E12
  run_id: minted-luoi-mot-kieu-dong-cong-cu-E12-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-22T00:07:46Z
  output: |
    5 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-luoi-mot-kieu-dong-cong-cu-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-22T00:07:46Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- cmd: npm run build
  run_id: minted-luoi-mot-kieu-dong-cong-cu-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-22T00:07:46Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-luoi-mot-kieu-dong-cong-cu-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 2
  verified_at: 2026-12-22T00:07:46Z
  output: |
    [1024] › tests/e2e/nhan-can-doi-nguoi-giu.spec.ts:295:3 › axe (light): the claim foot and the open change box
    [1024] › tests/e2e/phim-dau-cot.spec.ts:108:5 › keys on a column's head, with a cell selected › dau-cot-giu-phim: nút lọc Trạng thái
    [1024] › tests/e2e/phim-dau-cot.spec.ts:108:5 › keys on a column's head, with a cell selected › dau-cot-giu-phim: nút lọc Đầu chủ
    2833 skipped
    2489 passed (49.2m)
    gac-hydration: 0 canh bao
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    make: *** [e2e] Error 1

Lệnh fail không gắn eval riêng: `DATABASE_URL= make e2e`. Phần đuôi log được giữ lại liệt kê nhiều bài ở khổ 414 và 1024 (trong đó có bài của frame, grid, ho-so-can, khung-luoi-nut, khuon-tao-moi, lien-he, may-giu-nut) trước dòng số bài bỏ qua, nhưng không có dòng đếm số bài đỏ và không nêu lỗi của từng bài. Vì vậy báo cáo này không kết luận được bao nhiêu bài đỏ, nguyên nhân gì, hay có liên quan tới thay đổi của hàng này không.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline, chứng minh harness hơn là feature): E12 (lệnh `design-floor-khuon.mjs --kiem --root .`). Cần xác nhận đây là regression-guard có chủ ý hoặc viết lại để khẳng định hành vi mới.

Baseline khong do:

- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E1: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E2: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E3: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E4: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E5: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E6: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E7: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E8: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E9: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh E10: bo qua baseline: tep _acceptance/luoi-mot-kieu-dong-cong-cu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base ed6dea59b114c6acbc7248875b8b883d60ea1e73 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: bản chấm lượt 1 trả về — bằng chứng màn hình chưa đủ và một ảnh chụp giữa lúc chuyển động. Returned to implementation (commit 0ffe79f6).
Round 2: E9, E11 failed — E9: bài cũ tests/luoi-mot-kieu.test.tsx vẫn mang chữ «Cột» ở 5 dòng chưa nằm trong danh sách miễn; E11: ngăn hồ sơ mở trên /sent che nút «Gửi căn». Returned to implementation.
Round 3: cả 12 eval đạt; lệnh hồi quy `DATABASE_URL= make e2e` đỏ. Đây là vòng thứ ba nên chuyển cho người quyết, verdict REJECT.
