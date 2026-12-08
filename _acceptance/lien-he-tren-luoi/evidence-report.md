---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: REJECT
failed_evals: ["E11","E9U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: ce8521438b63f73d0e7c21c793cdcfc9419c0003
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

Round 5. Nội dung này thay toàn bộ round cũ; lịch sử nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS (mang từ vòng 3) |
| E8 | AC-8 | script | PASS (mang từ vòng 3) |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | REJECT |
| E10 | AC-10 | script | PASS (mang từ vòng 4) |
| E11 | AC-9 | script | REJECT |
| E12 | AC-11 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-hydration: 0 canh bao

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r3
  exit_code: 0
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T20:57:44Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r3
  exit_code: 0
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T20:57:44Z
  carried_from_round: 3
  note: carry-forward tu round 3 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: minted-lien-he-tren-luoi-E9U-r5
  exit_code: 1
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-07T23:34:40Z
  screenshot: evidence/E9U-luoi-1440.png
  observed: |
    I opened all 18 frames with Read.

    luoi-1440 (light): a "Liên hệ" card with a toolbar ("50 dòng", "Cột", "Toàn màn hình") and a filter row of "Chứa…" under the headings. The footer reads "50 dòng". Số liên hệ shows "•••• ••• 001 +1 số". One blue "Thêm liên hệ" button sits at the top right. The "Ngày tạo" column is clipped at the right edge ("30/11/202", "Ngày >1").

    luoi-360 (light): Tên is pinned and cut with "…" ("[Tên] Chủ bán…"). Only a sliver of the next column is visible ("ệ", "001 +1 s"). "Thêm liên hệ" is at the top and the footer is present.

    luoi-toi-1440 and luoi-toi-360 (dark): same layout as light. The 360 frame shows the Loại liên hệ strip. Contrast is fine. The Ngày tạo clipping is the same as in light.

    menu-mo-1440 and menu-mo-360: the "…" menu lists Sửa, Gộp với…, a separator, then "Xoá liên hệ" in red.

    ho-so-1440 and ho-so-360: a read-only profile with "Sửa", "Hiện số" and the number masked as "•••• ••• 001 +1 số". At 360 it is full width with no overflow.

    ho-so-sua-1440 and ho-so-sua-360: form fields and a footer with "Thôi" and a blue "Lưu liên hệ".

    nhap-1440 and nhap-360: "Liên hệ mới" with a "Bản nháp" badge, empty form, footer "Thôi / Lưu liên hệ".

    hop-gop-1440 and hop-gop-360: the dialog states the outcome after merging and that the merge cannot be undone. Rows show masked numbers. Buttons are "Thôi" and a blue "Gộp liên hệ".

    hop-xoa-1440 and hop-xoa-360: "Bạn chắc muốn xoá liên hệ?" with "Thôi" and "Xoá liên hệ" in the default blue, not red.

    khong-quyen-1440 and khong-quyen-360: "Không đủ quyền", an explanation sentence and "Về trang đầu". No rows and no counts. The Next dev badge overlaps the 360 tab bar.
  network_observed: n-a (driver)
  output: |
    Playwright "ảnh cổng" test: 2 passed (360, 1440), 2 skipped (other projects). 18 frames saved and copied to _acceptance/lien-he-tren-luoi/evidence/ (E9U-{luoi,luoi-toi,ho-so,ho-so-sua,nhap,hop-gop,hop-xoa,khong-quyen,menu-mo}-{360,1440}.png).
    Câu trả lời theo điểm: các điểm 1-9 và 11 là CÓ; điểm 10 là KHÔNG.
    Điểm 10: ở 1440, cột "Ngày tạo" bị cột "…" cắt ở mép phải (luoi-1440, luoi-toi-1440, menu-mo-1440). Giá trị đọc "30/11/202…", "29/11/202…", ô lọc đọc "Ngày >1…"; các dòng 10 đến 16 đọc "21/11/2026" với chữ số cuối chạm mép.
    Nếu chủ kho chấp nhận việc cột cuối bị cắt do cuộn ngang là không "cắt chữ", mười điểm còn lại đều đạt.

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r4
  exit_code: 0
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T22:43:49Z
  carried_from_round: 4
  note: carry-forward tu round 4 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r5
  exit_code: 1
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T23:34:40Z
  output: |
    bản đồ nhóm ho-so-can đổi sau khi ghim — chấm theo bản ghim
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    22 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r5
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T23:34:40Z
  output: |
    gac-hydration: 0 canh bao

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r5
  exit_code: 0
  verified_at: 2026-12-07T23:34:40Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r5
  exit_code: 0
  verified_at: 2026-12-07T23:34:40Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r5
  exit_code: 0
  verified_at: 2026-12-07T23:34:40Z

### Lệnh fail không gắn eval

Không có lệnh fail nào không gắn eval. Hai lệnh fail đều gắn eval: bước chấm khuôn (design-floor-khuon --kiem) gắn E11, và ui-check E9U gắn E9U.

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Ghi chú: E11 có baseline green (đạt trên mã cũ), nhưng nó đỏ ở bản đang chấm nên không thuộc nhóm "xanh cả hai phía".

Baseline khong do
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lien-he-tren-luoi/rang/chay.sh E12: bo qua baseline: tep _acceptance/lien-he-tren-luoi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: các eval script chạy xong nhưng lệnh suite e2e (DATABASE_URL= make e2e) chưa đạt. Trả về triển khai.
Round 4: bằng chứng giao diện S4 bị chặn ở bản a51bb184 (BLOCKED). E10 được chấm lại và đạt ở round này.
Round 5: E11 và E9U không đạt. E11: bước chấm khuôn báo trang contacts (src/app/(app)/contacts/page.tsx) lệch khuôn DataRegion của nhóm luoi. E9U: điểm 10 của câu hỏi, cột "Ngày tạo" ở 1440 bị cột "…" cắt chữ. Trả về triển khai.
