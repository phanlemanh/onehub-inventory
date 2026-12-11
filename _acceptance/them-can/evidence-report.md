---
schema_version: 2
feature_slug: them-can
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bec2a851ed806d503c49758c14ab0c84774444b6
human_signoff: Phan Le Manh 2026-12-07
---

# Evidence Report: them-can

Round 4. Nội dung này thay toàn bộ bản của các round trước; lịch sử round nằm ở mục Iterations.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS |
| E4 | AC-3 | script | PASS |
| E5 | AC-3 | script | PASS |
| E6 | AC-4 | script | PASS |
| E7 | AC-5 | script | PASS |
| E8 | AC-6 | script | PASS |
| E9 | AC-6 | script | PASS |
| E10 | AC-7 | script | PASS |
| E11 | AC-8 | script | PASS |
| E12 | AC-9 | ui-check | PASS |
| E13 | AC-9 | script | PASS |
| E14 | AC-9 | script | PASS |
| E15 | AC-9 | script | PASS |
| E16 | AC-10 | script | PASS |
| E17 | AC-11 | script | PASS |
| E18 | AC-12 | script | PASS |
| E19 | AC-13 | script | PASS |

## Evidence

- eval: E1
  run_id: r4-l1-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E2
  run_id: r4-l2-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (28.4s)

- eval: E3
  run_id: r4-l3-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E4
  run_id: minted-them-can-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E5
  run_id: r4-l5-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (28.9s)

- eval: E6
  run_id: r4-l6-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E7
  run_id: r4-l7-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (27.9s)

- eval: E8
  run_id: r4-l8-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9
  run_id: r4-l9-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (31.7s)

- eval: E10
  run_id: minted-them-can-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (33.9s)

- eval: E11
  run_id: minted-them-can-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    2 passed (24.8s)

- eval: E12
  run_id: minted-them-can-E12-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T08:49:14Z
  screenshot: evidence/E12-step1.png
  observed: |
    Ở 1440 bản nháp nằm trong ngăn bên, ở 360 bản nháp mở toàn màn (đầu «Căn mới» + «Bản nháp», nút đóng, nút chân «Lưu căn»). Trạng thái trong: tóm tắt chỉ «Chưa đủ để rao», ô «Mã căn» trống; mot-can: tóm tắt «Vinhomes Ocean Park 3 – The Crown · Căn hộ» kèm các dòng Toà, Tầng 13, Diện tích 110,4 m², Loại hình Căn hộ; da-co-tin: chữ đỏ «S1.02-1406 đã có tin đang mở.» và liên kết «Mở hồ sơ»; lan-truoc: «Ngừng hẳn · 15/11/2026 · 3,5 tỷ» với ô «Lấy lại thông tin lần chào trước» đã tích.
    Các trạng thái còn lại đúng chữ: gan-dung «Có phải căn này?», dang-luu khoá ô và nút «Đang lưu…», loi có dòng đỏ và «Thử lại» giữ nguyên chữ đã gõ, can-mang «Cần mạng để thêm căn», bo-nhap hộp «Bỏ bản nháp này?» với «Bỏ bản nháp» và «Ở lại», gan-can-chon và gan-can-tu-choi hiện hộp «Gắn sang căn khác» (ở 360 là tờ trượt). Khớp mong đợi; nút chân của da-co-tin và can-mang vẫn bấm được, nhất quán với ADR-0070.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-them-can-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (18.8s)

- eval: E14
  run_id: minted-them-can-E14-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-07T08:49:14Z

- eval: E15
  run_id: minted-them-can-E15-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T08:49:14Z
  output: |
    35 tệp giao diện ngoài bản đồ

- eval: E16
  run_id: minted-them-can-E16-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E17
  run_id: minted-them-can-E17-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z

- eval: E18
  run_id: r4-l17-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (30.3s)

- eval: E19
  run_id: r4-l18-1-20261207084914
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can/rang/chay.sh
  verified_at: 2026-12-07T08:49:14Z
  output: |
    1 passed (9.3s)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-07T08:49:14Z

- cmd: npm run build
  run_id: minted-them-can-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-07T08:49:14Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-07T08:49:14Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 2 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi, round 2). Moi eval ghi baseline: n-a.

Eval không phân biệt cần xem lại (chứng minh harness hơn là feature; nên viết lại để assert hành vi mới hoặc xác nhận là regression-guard có chủ ý):
- E14 (design floor, lệnh design-floor-s4): kiểm sàn thiết kế toàn tệp giao diện, không riêng tính năng này.
- E15 (design khuôn, lệnh design-floor-khuon): kiểm khuôn toàn nhóm giao diện, không riêng tính năng này.

Lệnh suite xanh cả hai phía là regression-guard bình thường, không liệt kê.

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, xác định).

## Iterations

Round 3: REJECT chỉ ở E2, do người chấm chạy nhầm «chay.sh E» thay vì «chay.sh E2»; điều phối cấp round 4.
Round 4: toàn bộ 19 eval và 3 lệnh suite đạt trên commit đã ghim; verdict PASS.

### Re-pin lần 1 — 2026-12-07, do ghim lan hai: sau chu ky lay main (#211, #204), sua E19, E15 (A-16), ca pha E3, ca nhap-excel, phep do E8 loi-vao-ho-so
run_id: repin-20261207T182047Z-18617
sha: f0831b89e55864b356b6c46ff0981cde1f3c4452 · suites: 3 lệnh exit 0 · evals: 18/18 eval máy đạt kỳ vọng · ngoài làn máy: E12 · diff chạm vật đo ngoài làn máy: E12 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)

### Re-pin lần 2 — 2026-12-08, do sau khi #235 lay main (870dec6d, 4682a2be) va sua vong 1 cua 12b (e76ddf5d): go bang chung cu cua them-can (f0831b89); chung lai 17 eval may cua them-can-tren-luoi tren dau nhanh vi luot thu lai vong 2 mang sang 16 eval tu vong 1 (bae80ec0)
run_id: repin-20261208T202330Z-21593
sha: bec2a851ed806d503c49758c14ab0c84774444b6 · suites: 3 lệnh exit 0 · evals: 18/18 eval máy đạt kỳ vọng · ngoài làn máy: E12 · diff chạm vật đo ngoài làn máy: E12 — chưa chứng lại, đi vòng S4 delta · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
