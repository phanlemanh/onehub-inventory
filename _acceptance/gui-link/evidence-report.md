---
schema_version: 2
feature_slug: gui-link
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 16a9906e3655a11b47fa08f35d578477dddc3fd2
human_signoff: Manh Phan 2026-12-08
---

# Evidence Report: gui-link

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | script | PASS (mang từ vòng 1) |
| E7 | AC-7 | ui-check | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-gui-link-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    2 passed (23.5s)

- eval: E2
  run_id: minted-gui-link-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    1 passed (11.6s)

- eval: E3
  run_id: minted-gui-link-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    1 passed (11.9s)

- eval: E4
  run_id: minted-gui-link-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    1 passed (17.3s)

- eval: E5
  run_id: minted-gui-link-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    1 passed (12.4s)

- eval: E6
  run_id: minted-gui-link-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T11:46:57Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: 20261208130344
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/pensive-keller-594512/.acceptance-runs/gui-link/s4-ui/20261208130344/pics/e7-inventory-none-1440.png
  observed: |
    I opened 8 frames and found no contradiction with Expected.
    - inventory-none-1440: the # column shows numbers 1..16 and no select boxes. "60 dòng" shows. The grid has no strip.
    - inventory-hover-1440: only row 2 shows a select box in place of its number; the other rows keep numbers.
    - inventory-not-sendable-1440: strip reads "3 căn đã chọn · 1 căn không gửi được". The button reads "Gửi cho khách (2)" and "Bỏ chọn" is present. Every row shows a box (header box is checked). The two selected rows are highlighted.
    - inventory-limit-1440: strip reads "31 căn đã chọn" and in red "Một link tối đa 30 căn — bỏ bớt 1 căn." The button "Gửi cho khách (31)" is faded, i.e. disabled.
    - inventory-selecting-360: card phone view. The select box sits at the top left of each card (one is checked). The action bar "2 căn đã chọn / Gửi cho khách (2) / Bỏ chọn" sits above the bottom nav bar (Hôm nay, Bảng hàng, Đã gửi, Tài khoản). I did not measure pixel heights.
    - send-created-1440: the "Gửi cho khách · 2 căn" panel shows the link with a copy icon, a "Gửi cho ai" field with "[Tên]", the list of 2 units, "0704 không gửi được vì chưa sẵn sàng bán.", the "Lời nhắn" text and a "Gửi" button.
    - send-create-error-360: the message "Chưa tạo được link. Kiểm tra mạng rồi bấm «Tạo link» lần nữa." shows with a "Tạo link" button.
    - sent-denied-360: Đã gửi page shows "Bạn chưa có quyền xem vùng này".
    - Danh bạ has no select box (not seen in a frame; the test passed).
    Axe, keyboard (Shift+Space, accessible name «Chọn căn <mã>», status text) and the 44 px touch targets rest on the green Playwright tests, not on my own look at the frames.
  network_observed: n-a (driver)
  output: |
    Frames: I re-took them at 360 and 1440 with the capture flag into .acceptance-runs/gui-link/s4-ui/20261208130344/pics/ (34 png: e7-inventory-{none,hover,selecting,not-sendable,limit,open,sent}, e7-send-{creating,create-error,created,ready,copied,cancelled}, e7-sent-{loading,empty,no-results,error,denied}). I opened 6 of them with Read: inventory-none-1440, inventory-hover-1440, inventory-not-sendable-1440, inventory-limit-1440, inventory-selecting-360, send-created-1440, sent-denied-360, send-create-error-360. I did not open the others. The 1024 and 414 frames and the pre-existing files in _acceptance/gui-link/evidence/ were not opened.
    Not run: the red direction (31 units; default row selection on every grid). Browser tool network reading was not used (Playwright tests), so network is n-a (driver).
    Luu y: khung chua vao evidence/ cua ho so — con o cho tam .acceptance-runs/gui-link/s4-ui/20261208130344

- eval: E8
  run_id: minted-gui-link-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    2 passed (19.9s)

- eval: E9
  run_id: minted-gui-link-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    chay.sh E9 xong, khong loi

- eval: E10
  run_id: minted-gui-link-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/gui-link/rang/chay.sh
  verified_at: 2026-12-08T13:03:44Z
  output: |
    chay.sh E10 xong, khong loi

- eval: E11
  run_id: minted-gui-link-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T13:03:44Z
  output: |
    18 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-gui-link-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T13:03:44Z

- cmd: npm run build
  run_id: minted-gui-link-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T13:03:44Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-gui-link-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-08T13:03:44Z

## Known limits

- AC-7, E7 đổi sau Cổng Phạm vi: câu kết quả mong đợi của E7 đổi một chữ sau khi duyệt — quá 30 căn, nút «Gửi cho khách» ở trạng thái khoá chuẩn (disabled) thay vì aria-disabled; lệnh đo giữ nguyên (sổ quyết định d-20261208T090256Z-50, G quyết).
- Chữ «Zalo» trong câu hướng dẫn sau khi chép link là tên sản phẩm, lấy từ nhãn LeadSourceSocialZalo; nó không đổi theo nhãn riêng của từng sàn.
- Nút chính khi rê chuột đọc 4.46:1, dưới ngưỡng 4.5:1 một chút. Đây là màu dùng chung của mọi nút chính, giám sát đợt theo dõi riêng; hàng 16 không sửa.
- Nền dòng đang mở của lưới là màu máy đề xuất (token row-open, sổ quyết định của hàng và design/decisions.yaml row-open-tint), chưa ai xác nhận: ảnh trước/sau ở evidence/dong-mo-truoc-*.png và evidence/dong-mo-sau-*.png, sáng và tối.
- Khung ảnh E7 của lượt chấm 2 nằm ở evidence/pics/ (34 ảnh); phần Evidence trỏ về chỗ tạm vì bước chép của kit chỉ so tệp nằm thẳng trong chỗ tạm, không vào thư mục con.
- Đổi sau khi ký — lượt 3, chủ kho cho (sổ quyết định d-20261208T225605Z-74): màn Đã gửi khai quyền vào là xem link đã gửi ở bảng khai màn (design/screens/sent.yaml; trước đó mọi vai vào, từ hàng 6) và ở thanh bên (src/app/(app)/nav.ts), cho khớp AC-5 và AC-8 đã ký; quản trị sàn không còn mục «Đã gửi» ở thanh bên và thanh dưới điện thoại; hợp đồng không đổi (d-20261208T165911Z-73).
- Đổi sau khi ký — bài kiểm của hồ sơ khác đổi theo (sổ quyết định d-20261208T230525Z-75, giám sát quyết, chủ kho đảo được trước khi gộp): thanh dưới điện thoại của quản trị sàn và người chưa có vai chỉ còn Hôm nay, Bảng hàng (hồ sơ ap-0312 AC-7); thanh bên hiện Đã gửi chỉ với vai có quyền xem link đã gửi (hồ sơ mot-cho-cai-dat AC-1); ma trận mở màn ghi Đã gửi mở cho đầu chủ, đầu khách, trưởng nhóm (hồ sơ vong-doi-thao-tac). Chỉ đổi dữ liệu kỳ vọng, không bỏ phép kiểm nào. Cùng đợt, dữ liệu thử của phiên kiểm trên cơ sở dữ liệu thật được nạp link mẫu đã gửi (tests/e2e-db/setup.ts).
- Đổi sau khi ký — người chưa đăng nhập cũng không thấy mục Đã gửi, như Liên hệ (sổ quyết định d-20261209T001557Z-76, giám sát quyết, chủ kho đảo được trước khi gộp): bộ kiểm khung không đăng nhập thay màn Đã gửi bằng một chỗ của cột thứ hai Bảng hàng, số ca giữ nguyên; khung riêng của màn Đã gửi (mục trên thanh bên, bấm mở, dấu màn hiện tại, tên thẻ, cột thứ hai «Tất cả link») đo ở bộ có đăng nhập với đầu chủ. Ca rời toàn màn hình sang Đã gửi khi không đăng nhập không còn đo cột thứ hai.
- Lượt chấm 1 và 2 chạy bằng bản sao script chấm có nạp sẵn tham số, vì tệp tham số quá lớn để đưa qua lời gọi; nguồn gốc, mã băm và chỗ khác của bản sao ghi ở run-log.jsonl (dòng ban-sao-script).

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval khong-phan-biet (xanh tren ca code moi lan baseline): E11 (lenh chay khuon thiet ke). Day la regression-guard co chu y cho nhom luoi, khong phai bang chung rieng cua feature.

## Variance

none — khong eval nao chay nhieu lan.

## Iterations

Round 1: make e2e do tren 11 bai luoi, va mot loi trong AC-3 (xoa can cuoi khoi ngan gui). Returned to implementation.
Round 2: toan bo eval va lenh suite xanh tren commit 1893b5fd; E6 mang tu round 1 vi delta khong cham paths cua eval.

### Re-pin lần 1 — 2026-12-08, do gộp origin/main 870dec6d (hàng 3c lịch sử căn) vào nhánh sau chữ ký Cổng 2; chỉ .claude/launch.json cục bộ chưa commit
run_id: repin-20261208T144734Z-61272
sha: 01c77471384473ec538c095e8461ebf08dd7fcae · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · ngoài làn máy: E7 · diff chạm vật đo ngoài làn máy: E7 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-09, do gui-link: lấy main bb0cd01a (#235, #254) trước khi gộp
run_id: repin-20261209T024727Z-74081
sha: 16a9906e3655a11b47fa08f35d578477dddc3fd2 · suites: 3 lệnh exit 0 · evals: 10/10 eval máy đạt kỳ vọng · ngoài làn máy: E7 · diff chạm vật đo ngoài làn máy: E7 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
