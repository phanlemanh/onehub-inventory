---
schema_version: 2
feature_slug: khuon-tao-moi-va-luat-truong
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1eef1dbf228781c75915799fc215dc04bbc0d31d
human_signoff: Manh Phan 2026-12-04
---

# Evidence Report: khuon-tao-moi-va-luat-truong

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | test | PASS (mang từ vòng 1) |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS (mang từ vòng 1) |
| E10 | AC-10 | script | PASS |
| E11 | AC-3 | ui-check | PASS |
| E12 | AC-5 | ui-check | PASS |
| E13 | AC-1 | script | PASS (mang từ vòng 1) |
| E14 | AC-2 | script | PASS (mang từ vòng 1) |
| E15 | AC-2 | script | PASS (mang từ vòng 1) |
| E16 | AC-3 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-khuon-tao-moi-va-luat-truong-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E3
  run_id: minted-khuon-tao-moi-va-luat-truong-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E4
  run_id: minted-khuon-tao-moi-va-luat-truong-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: minted-khuon-tao-moi-va-luat-truong-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E6
  run_id: minted-khuon-tao-moi-va-luat-truong-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E7
  run_id: minted-khuon-tao-moi-va-luat-truong-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E8
  run_id: minted-khuon-tao-moi-va-luat-truong-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E10
  run_id: minted-khuon-tao-moi-va-luat-truong-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:57:06Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E16
  run_id: minted-khuon-tao-moi-va-luat-truong-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:57:06Z
  output: |
    28 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E11
  run_id: minted-khuon-tao-moi-va-luat-truong-E11-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-04T13:57:06Z
  screenshot: evidence/E11-step1.png
  observed: |
    Step1 (dau-trang-thu 360/360-toi/1440/1440-toi, all read): the page head of Bảng hàng has exactly one button, a blue "Thêm căn", at the right of the title "Bảng hàng"; no "Nạp tệp" anywhere in the head. Same in light and dark, at 360 and 1440. At 360 the other controls (Lọc, Thêm góc nhìn) are the list toolbar, not the page head. No overlapping text, no button past the edge.
    Step2 (ban-nhap 360/360-toi/1440/1440-toi, ho-so-sua 360/1440, truoc/ho-so-1440, all read): the draft "Căn mới - Bản nháp" panel is the same right-hand panel as the edit record: same width and header band, same section headings (CĂN, LẦN CHÀO ĐANG MỞ), same label column (label at x=937, value at x=1065 at 1440; x=16 / x=128 at 360) with input boxes and "Không bắt buộc" hints in the same style. The summary at the top has the same shape in both (status badge "Chưa đủ để rao" on the left, a price slot on the right), though the draft's has no address, confirm-age or completeness lines because nothing exists yet. The foot differs: the draft has one full-width "Lưu căn" button, the edit record has "Thôi" + "Lưu"; both sit inside the panel. Before this row (truoc/ho-so-1440) the read record was a plain read view with "Sửa" per section.
    Step3: no text over text and no button past the panel edge in any of the 11 images (the "N" dev badge over a price in truoc/ho-so-1440 belongs to the old before frame, not to this row). Dark draft at 360 and 1440 has readable contrast, the same layout as light.
  network_observed: n-a (driver)

- eval: E12
  run_id: minted-khuon-tao-moi-va-luat-truong-E12-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-04T13:57:06Z
  screenshot: evidence/E12-step1.png
  observed: |
    Đã mở và đọc trực tiếp các ảnh. Step1 (ho-so-sua-360.png, bản sáng): ngăn rộng 360 có cột nhãn (Giá chào, Phòng ngủ, Diện tích, Tầng, Hướng) ở x=16 và ô nhập bắt đầu ở x=128, đúng bằng cột giá trị của hồ sơ đọc 360 (Loại căn "3PN", Phòng ngủ "3"... ở x=128). Đáy có hai nút «Thôi» và «Lưu» nằm gọn trong ngăn. Ô Hướng cắt bằng dấu ba chấm ("Theo danh mục · Đông ..."), không đè chữ. Bản tối 360: cùng bố cục, nút Thôi/Lưu đủ tương phản, không tràn. Step3 (ho-so-sua-1440.png sáng và -toi tối): ngăn bên phải bảng; nhãn ở x≈937, ô nhập thẳng cột ở x≈1065, trùng cột giá trị của hồ sơ đọc 1440 trước đó (Loại căn "3PN" ở x=1065); đáy «Thôi» và «Lưu» nằm trong mép ngăn; không chữ đè chữ. Step2 (bang-hang-360.png và bang-hang-1440.png): đầu trang Bảng hàng có đúng một nút «Nạp tệp» (bên phải breadcrumb "Bảng hàng > Tất cả hàng"); các nút khác (Lọc, Nhóm theo Toà, Cột, Toàn màn hình, Thêm góc nhìn) là thanh công cụ của bảng, không thuộc đầu trang. Không nút tràn. Ghi chú: dev server 127.0.0.1:3470 không chạy nhưng các bước chỉ yêu cầu mở ảnh có sẵn nên không cần.
  network_observed: n-a (driver)

- eval: E2
  run_id: minted-khuon-tao-moi-va-luat-truong-E2-r1
  exit_code: 0
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-khuon-tao-moi-va-luat-truong-E9-r1
  exit_code: 0
  verifier: _acceptance/khuon-tao-moi-va-luat-truong/rang/chay.sh
  verified_at: 2026-12-04T13:29:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-khuon-tao-moi-va-luat-truong-E13-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-khuon-tao-moi-va-luat-truong-E14-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-khuon-tao-moi-va-luat-truong-E15-r1
  exit_code: 0
  verifier: config:executors.design.khuon
  verified_at: 2026-12-04T13:29:03Z
  carried_from_round: 1
  note: carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-khuon-tao-moi-va-luat-truong-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-04T13:57:06Z

- cmd: npm run build
  run_id: minted-khuon-tao-moi-va-luat-truong-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-04T13:57:06Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-khuon-tao-moi-va-luat-truong-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-04T13:57:06Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Non-discriminating (xanh ca tren HEAD lan baseline, chung minh harness chu khong phai feature; can viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y): E13, E14, E15, E16 (cung lenh chay buoc cham khuon design-floor-khuon).

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: verify day du, cac eval E2, E9, E13, E14, E15 xanh; phan con lai tra ve trien khai.
Round 2: chay lai E1, E3-E8, E10-E12, E16 va ba lenh suite tren commit 83023128; E2, E9, E13, E14, E15 carry-forward tu round 1.

### Re-pin lần 1 — 2026-12-04, do bài kiểm thanh bên theo vai chỉ đếm mục của dải, sau khi Nạp tệp rời dải
run_id: repin-20261204T162242Z-81480
sha: 66374ed469d64cde8cef2a298b44af1e7f042ac6 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-04, do lấy main mới (PR #179, hàng 11a) vào nhánh
run_id: repin-20261204T170022Z-21574
sha: 9f4ef07ce3f72f5f080cf416a12fb41879115edb · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · chập chờn (đỏ lần đầu, đạt khi chạy lại): khuon-tao-moi-va-luat-truong E7 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 3 — 2026-12-04, do merge main with row VP12 (#180); section-head button passes the button keeper
run_id: repin-20261204T193351Z-74330
sha: 18e82d93ee7880694f0d775ebe85689f9936b929 · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · diff chạm vật đo ngoài làn máy: E11, E12 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 4 — 2026-12-05, do V-1 (#139): merge of main bd722168; paths declared in this PR; two heavy evals read CI
run_id: repin-20261205T033855Z-58212
sha: 1eef1dbf228781c75915799fc215dc04bbc0d31d · suites: 3 lệnh exit 0 · evals: 14/14 eval máy đạt kỳ vọng · ngoài làn máy: E11, E12 · chập chờn (đỏ lần đầu, đạt khi chạy lại): bang-hang-dung-tay-nhu-sheet E1 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
