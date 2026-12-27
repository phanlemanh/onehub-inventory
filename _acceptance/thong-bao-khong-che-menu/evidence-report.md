---
schema_version: 2
feature_slug: thong-bao-khong-che-menu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: f798fe1242404192a4ebc038b020b86ec3d1b0f6
human_signoff: Phan Le Manh 2026-12-24
---

# Evidence Report: thong-bao-khong-che-menu

còn 1 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

Ở lượt chạy này của vòng 2, cả bốn eval và ba lệnh suite (`make check`, `npm run build`, `DATABASE_URL= make e2e`) đều xanh. Không eval nào đỏ, không có mục judgment, không có phương sai.

Người quyết ở Cổng Bằng chứng còn các mục mở sau:

- 1 finding trong hợp đồng (AC-2, mức thấp): khi mục menu không còn bị che, bài đỏ vì hết giờ poll thay vì đỏ với câu đã ghim.
- Các finding ngoài hợp đồng trong `review-findings.md`.
- Đối chứng thông tin của E4 lượt này: bài Review Focus 5 bản cũ đỏ 4/20, và báo cáo đếm được 0 lần «intercepts pointer events». Log đối chứng ghi 4 lượt đỏ đều do hết giờ 90 giây. Lượt này vì thế không cho thấy các lượt đỏ ấy là do thông báo che.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |

## Evidence

- eval: E1
  run_id: r2-l1-1-20261224080332
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T08:03:32Z
  output: |
    K-RF5 truoc-menu: thông báo 0
    K-RF5 truoc-menu: thông báo 0
    kiem-goi: dòng «K-RF5 truoc-menu: thông báo 0» có ở mọi lượt xanh: 1440 1/1, 360 1/1
    chay.sh: chiều đỏ 5 (log còn thông báo trước menu) đỏ đúng: kiem-goi: thiếu dòng truoc-menu ở 1440
    bao: RF5 1440: 1/1 xanh
    bao: RF5 360: 1/1 xanh

- eval: E2
  run_id: minted-thong-bao-khong-che-menu-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T08:03:32Z
  output: |
    K-CHE dieu-kien: tâm mục 1186,770 nằm trong thông báo 1060,734,356,73; phần tử trên cùng: thông báo
    K-CHE chieu-do: bấm chuột tại tâm mục — thông báo nhận 3 sự kiện, mục nhận 0, không ghi, không lời từ chối mới, ảnh còn 2, menu đóng; cuộn 848→848, nút 635→635
    K-CHE chieu-xanh: menu mở lại từ nút 635, cuộn 848, tâm mục 770 trong chỗ thông báo cũ, phần tử trên cùng: mục; bấm «Xoá ảnh» xong sau 64 ms; ảnh còn 2
    bao: che-menu 1440: 1/1 xanh

- eval: E3
  run_id: minted-thong-bao-khong-che-menu-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T08:03:32Z
  output: |
    two-way: 12/12 chiều thêm sau vòng 1 đỏ đúng thông điệp

- eval: E4
  run_id: minted-thong-bao-khong-che-menu-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thong-bao-khong-che-menu/rang/chay.sh
  verified_at: 2026-12-24T08:03:32Z
  output: |
    chay.sh: máy chấm: Mini M6 (mini-m6-02)
    chay.sh: nhom đỏ đúng khi Playwright chết mà báo cáo cũ còn, và khi báo cáo xanh mà Playwright thoát 1; đối chứng xanh
    bao: RF5 1440: 20/20 xanh
    bao: RF5 360: 5/5 xanh
    bao: che-menu 1440: 10/10 xanh
    bao: RF5 cũ: 4/20 đỏ, 0 lần intercepts pointer events

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thong-bao-khong-che-menu-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-24T08:03:32Z

- cmd: npm run build
  run_id: minted-thong-bao-khong-che-menu-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-24T08:03:32Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-thong-bao-khong-che-menu-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-24T08:03:32Z

Log của lệnh e2e (`.acceptance-runs/thong-bao-khong-che-menu/s4-lenh-dai/r2-l7-1-20261224080332.log`) ghi `2599 passed (23.0m)`, `2925 skipped`, `gac-hydration: 0 canh bao` và `gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai`.

Giờ `verified_at`: E1, E2, E4 và e2e là giờ bắt đầu ghi trong tệp `.log.bat-dau` của từng lượt. E3, `make check` và `npm run build` không có giờ riêng được đọc, nên ghi theo dấu giờ của lượt (phần số trong `run_id` của E1), không phải giờ chạy.

## Known limits

- SP-che (đề xuất ở Cổng Phạm vi, chốt ở Cổng Bằng chứng): ở khổ 1440, thông báo lỗi ở góc dưới phải có thể che một mục menu vừa mở trong hồ sơ căn.

## Ngoài hợp đồng

Người quyết ở Gate 2. Đề xuất và căn cứ từng mục ở `review-findings.md`, cùng 13 mục mang từ các lượt trước (không chấm lại). Lượt này ghi 7 mục, một số trùng ý với mục mang sang:

- `paths` của E1–E4 hẹp hơn các tệp mà phép đo dùng.
- Dòng đối chứng của E4 in số lần xuất hiện của cụm chữ, không phải số lần cú bấm bị chặn.
- `kiem-diff` vẫn báo khẳng định cũ còn nguyên chỗ khi khẳng định ấy đã bị vô hiệu.
- Phép chấm của E2 không có chiều đỏ trên bản sao bị phá.
- `kiem-goi` không kiểm thứ tự hay toạ độ của bước dời con trỏ.
- Mẫu «thử lại» của `bao.mjs` là mẫu viết tay, không rút từ lượt chạy thật.
- Hai khẳng định «không ghi» và «ảnh còn 2» ở chiều đỏ của bài che menu có sức phân biệt yếu.

## Analyst

carried tu round 2 — baseline khong do lai round nay

none — không eval nào được ghi nhận xanh trên cả nhánh lẫn baseline. Baseline của cả bốn eval không đo được, nên chưa chứng được eval nào phân biệt code cũ với code mới. Đối chứng thông tin trong E4 (bài Review Focus 5 bản cũ) không phải baseline A/B.

Baseline khong do:

- E1, E2, E3, E4: tệp `_acceptance/thong-bao-khong-che-menu/rang/chay.sh` có ở cây đang kiểm nhưng chưa có ở merge-base `c7b63049f429e34afda35fb2631330b813d3117f` (eval mới, chạy trên code cũ không phân biệt gì).

## Variance

none — không eval nào chạy nhiều lượt gộp với tỉ lệ lẫn lộn.

## Iterations

Round 1: không eval nào đỏ; bác vì 4 finding trong hợp đồng (AC-3: phép soi và ma trận chiều đỏ có lỗ; AC-4: phép chấm có thể xanh từ báo cáo cũ). Trả về implementation.

Round 2, lượt đầu: E1–E4, `make check` và `npm run build` xanh; bị chặn vì `DATABASE_URL= make e2e` chưa xong lúc trình chấm ngừng chờ. 1 finding trong hợp đồng (AC-2, mức thấp).

Round 2, chạy lại trên cùng commit: E1–E4 và ba lệnh suite xanh. Finding trong hợp đồng (AC-2, mức thấp) còn mở.

### Re-pin lần 1 — 2026-12-24, do main ae98d3a71 vào nhánh: hàng 3i đã gộp
run_id: repin-20261224T223545Z-91580
sha: f798fe1242404192a4ebc038b020b86ec3d1b0f6 · suites: 3 lệnh exit 0 · evals: 4/4 eval máy đạt kỳ vọng · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
