---
schema_version: 2
feature_slug: nap-tep-tach-o-nhieu-nghia
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5a7822dc52ef18a62dc353c604362b54f17d50ae
human_signoff: Phan Le Manh 2026-12-21
---

# Evidence Report: nap-tep-tach-o-nhieu-nghia

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-4 | test | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-3 | script | PASS |
| E10 | AC-4 | script | PASS |
| E11 | AC-2 | script | PASS |
| E12 | AC-7 | ui-check | PASS |
| E13 | AC-7 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E1-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  711ms (transform 37%, import 34%, tests 28%, worker 1%)

- eval: E2
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E2-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  421ms (import 41%, transform 37%, tests 21%, worker 1%)

- eval: E3
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E3-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  2.84s (tests 44%, import 30%, transform 14%, environment 12%)

- eval: E4
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E4-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  2.84s (tests 44%, import 30%, transform 14%, environment 12%)

- eval: E5
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E5-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  9.84s (tests 86%, import 7%, transform 7%)

- eval: E6
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E6-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    cach-ly: 70 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E7
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E7-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    4 passed (34.5s)

- eval: E8
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E8-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  105.75s (tests 99%, import 1%)

- eval: E9
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E9-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  53.42s (tests 98%, import 1%, transform 1%)

- eval: E10
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E10-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  53.42s (tests 98%, import 1%, transform 1%)

- eval: E11
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E11-r4
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-tach-o-nhieu-nghia/rang/chay.sh
  verified_at: 2026-12-21T10:04:33Z
  output: |
    Duration  18.99s (tests 94%, import 4%, transform 2%)

- eval: E12
  run_id: 20261221100433
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-21T10:04:33Z
  screenshot: evidence/E12-step1.png
  observed: |
    1024 light (tach-o-1024-sang.png, E12-step1): the step is "Giá trị và mã · o-nhieu-nghia.xlsx · 55 dòng". The first block holds the unclear-cell questions («2+1 PN», «Căn hộ > 2 tỷ», «Căn hộ / gọi 0900 000 002», «Căn hộ / Nhà phố») and the TO-023 row choice. The proposal box reads "17 dòng ghi đã bán: đổi thành Ngừng hẳn · Chủ bán nơi khác?" with an amber «Cần người» chip. It lists Dòng 2, 7, 30, 36, 41, 48, 49 (cột Trạng thái ghi «Đang bán», ô khác ghi đã bán — máy không chọn bên nào), with two buttons, «Nhận đề xuất» and «Bỏ đề xuất». Below it, "Ô máy tách thành nhiều phần" says that sale words become proposals only, and "6 ô ghi đã cọc — giữ nguyên chữ trong ghi chú, không thành đề xuất". Each group card shows the part going to a field, in dark text, and the part going to the note in grey; for example «Căn hộ / view sông» gives «Căn hộ» to Loại hình and «view sông» to ghi chú.
    1024 p2 and p3 light: «Sổ hồng - đã bán» gives Sổ hồng to Pháp lý and đã bán to the proposal (cần người). «HĐMB; sold» sends «sold» to the proposal. «Sổ hồng, đã cọc» sends «đã cọc» to the note. «Hoàn thiện cơ bản - Đã bán» and «Thô, đã bán» go to Tình trạng căn plus the proposal. The footer shows the buttons Quay lại and Tiếp (7).
    1024 dark (tach-o-1024-toi.png and p2): the same content on a dark background. The text is legible, the amber «Cần người» chip and the buttons keep contrast, and the selected button «Dòng 23» is visible. No text is cut at 1024; the long proposal lines wrap inside the box.
    1440 light and dark (tach-o-1440-sang, -toi, -p2-sang, -p2-toi): the layout is the same and wider, with the proposal lines on one line each. It shows 17 dòng, 6 ô đã cọc, the same group cards, and Quay lại / Tiếp (7) at the bottom. The p3 frames are thin empty strips.
    Against dap-an.json: counts.rows 55 matches, proposals 17 matches, against 7 with rows 2, 7, 30, 36, 41, 48, 49 matches, deposit 6 matches.
  network_observed: n-a (driver)

- eval: E13
  run_id: minted-nap-tep-tach-o-nhieu-nghia-E13-r4
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-21T10:04:33Z
  output: |
    2 tệp giao diện ngoài bản đồ

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-make_check-r4
  exit_code: 0
  verified_at: 2026-12-21T10:04:33Z

- cmd: npm run build
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-build-r4
  exit_code: 0
  verified_at: 2026-12-21T10:04:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-nap-tep-tach-o-nhieu-nghia-SUITE-DATABASE_URL_make_e2e-r4
  exit_code: 0
  verified_at: 2026-12-21T10:04:33Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tù round 1 — baseline khong do lai round nay. Moi eval baseline: n-a (round nay khong do).

Eval khong-phan-biet can luu y: E13 (lenh `design-floor-khuon.mjs --kiem`), la bo kiem khuon dung chung, nen xem la regression-guard co chu y thay vi eval khang dinh hanh vi moi. Lenh suite xanh-ca-hai-phia la regression-guard binh thuong, khong liet ke.

## Variance

none — moi eval deu chay mot lan, khong co eval nhieu lan chay.

## Judge

Khong co judgment item nao o round nay; khong co panel can cham.

## Iterations

Round 4: tat ca eval E1-E13 va ba lenh suite deu xanh o commit ed49977b5; ban ghi round truoc nam trong run-log.jsonl.

### Re-pin lần 1 — 2026-12-21, do gộp main 3aab92c6a (18d #383, DT-2+DT-3 #390) vào nhánh sau vòng 4 PASS; lần 2 sau khi phân tầng r2 r3
run_id: repin-20261221T122637Z-43914
sha: 5a7822dc52ef18a62dc353c604362b54f17d50ae · suites: 3 lệnh exit 0 · evals: 12/12 eval máy đạt kỳ vọng · ngoài làn máy: E12 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL) · giữ theo phần đổi từ ed49977 (paths không giao phần đổi, không chạy lại): E1←minted-nap-tep-tach-o-nhieu-nghia-E1-r4, E2←minted-nap-tep-tach-o-nhieu-nghia-E2-r4, E3←minted-nap-tep-tach-o-nhieu-nghia-E3-r4, E4←minted-nap-tep-tach-o-nhieu-nghia-E4-r4, E7←minted-nap-tep-tach-o-nhieu-nghia-E7-r4, E8←minted-nap-tep-tach-o-nhieu-nghia-E8-r4, E9←minted-nap-tep-tach-o-nhieu-nghia-E9-r4, E10←minted-nap-tep-tach-o-nhieu-nghia-E10-r4, E11←minted-nap-tep-tach-o-nhieu-nghia-E11-r4 · chạy lại theo phần đổi: E5 (vùng bị chạm: db/migrations/054_nhan_can_doi_nguoi_giu.sql), E6 (vùng bị chạm: db/migrations/054_nhan_can_doi_nguoi_giu.sql), E13 (lệnh mang biến shell — không biết lệnh đọc tệp nào)
