---
schema_version: 2
feature_slug: bang-hang-loc-nguoi-giu
verdict: REJECT
failed_evals: [E8, E10]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 03b09d3364b0f138b8c09bd82e214ce105837eb1
human_signoff:
---

# Evidence Report: bang-hang-loc-nguoi-giu

Round 3. Nội dung thay toàn bộ round cũ; lịch sử round nằm ở mục Iterations.

Bộ test không chạy: eval đỏ E8 (make check, npm run build không chạy trong round này).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-4 | script | PASS |
| E4 | AC-4, AC-5, AC-7 | script | PASS |
| E5 | AC-6 | script | PASS |
| E6 | AC-8 | script | PASS |
| E7 | AC-8 | script | PASS |
| E8 | AC-8 | script | FAIL |
| E9 | AC-1 | script | PASS |
| E10 | AC-1 | ui-check | FAIL |
| E11 | AC-10 | script | PASS |
| E12 | AC-8 | script | PASS |
| E13 | AC-9, AC-8, AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-bang-hang-loc-nguoi-giu-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 6 ca, không ca nào bỏ qua

- eval: E2
  run_id: minted-bang-hang-loc-nguoi-giu-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 15 ca, không ca nào bỏ qua

- eval: E3
  run_id: minted-bang-hang-loc-nguoi-giu-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 35 ca, không ca nào bỏ qua

- eval: E4
  run_id: minted-bang-hang-loc-nguoi-giu-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 8 ca, không ca nào bỏ qua

- eval: E5
  run_id: r3-l5-1-20261220164629
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 2 ca, không ca nào bỏ qua

- eval: E6
  run_id: minted-bang-hang-loc-nguoi-giu-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

- eval: E7
  run_id: minted-bang-hang-loc-nguoi-giu-E7-r3
  exit_code: 0
  baseline: red
  verifier: config:executors.script.e2e
  verified_at: 2026-12-20T16:46:29Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E8
  run_id: minted-bang-hang-loc-nguoi-giu-E8-r3
  exit_code: 2
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    tests/sua-trang.test.ts: 1 bài đỏ (the listed ways of changing the page go through the door)
    sua-trang: tests/e2e-db/zz-e10-tmp.spec.ts:292 screenshot khong qua cua chung
    sua-trang: tests/e2e/vung-da-hydrate.spec.ts:20 evaluate doi trang khong qua cua chung
    Test Files  1 failed | 425 passed (426)
    Tests  1 failed | 8088 passed | 3 skipped (8092)
    make test dừng ở bài trên nên bước make check và bước soát kỳ vọng chưa tới.

- eval: E9
  run_id: minted-bang-hang-loc-nguoi-giu-E9-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-20T16:46:29Z
  output: |
    16 tệp giao diện ngoài bản đồ

- eval: E10
  run_id: 20261220164629
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-20T16:46:29Z
  screenshot: evidence/E10-1440-light-1-dau-bang.png
  observed: |
    E10-1440-light-1-dau-bang.png: Bảng hàng 1440 sáng, cột «Đầu chủ» đứng ngay sau «Về tay», đọc được; hàng 1-2 ghi «Chưa ai giữ», hàng 3-4 ghi «[Tên] P», «[Tên] Q». E10-1440-light-2a-after-enter.png: sau khi Tab tới nút lọc của cột Đầu chủ (59 lần Tab) rồi Enter, KHÔNG có danh sách lọc; thay vào đó ngăn hồ sơ căn S1.01-0501 mở bên phải và che cột Đầu chủ. Bước chọn «Chưa ai giữ» bằng bàn phím ở 1440 không làm được, nên chưa có khung 1440 tối, danh sách lọc 1440, hay dải lọc 1440. E10-360-dark-2-danh-sach-loc.png: 360 tối, tờ «Lọc», nút «Chọn» dưới «Đầu chủ» mở danh sách «Chưa ai giữ 2», «[Tên] P 1», «[Tên] Q 1», không bị che, ô tìm có vòng focus. E10-360-light-4-bang-va-dai-loc.png: 360 sáng sau khi chọn bằng bàn phím, dải «Đang lọc: Đầu chủ: Chưa ai giữ», «2 / 4 dòng», hai thẻ đều có dòng «Đầu chủ · Chưa ai giữ». Các khung 360 sáng và tối khác cho kết quả giống nhau.
  network_observed: n-a (driver)
  output: |
    PASS: cột người giữ (Listing.listAgentKey, «Đầu chủ») đứng ngay sau custom.netToSeller («Về tay») ở 1440.
    PASS: 360 sáng và tối, đọc được trên thẻ, «Chưa ai giữ» phân biệt với «[Tên] P/Q», danh sách lọc không bị che.
    PASS: 360 sáng và tối, chọn bằng bàn phím; dải lọc «Chưa ai giữ», «2 / 4 dòng», 2 thẻ khớp.
    FAIL: 1440 sáng, Tab tới nút lọc cột Đầu chủ (aria-expanded=false), Enter, danh sách lọc không mở (popover=0), ngăn hồ sơ căn mở. Chờ 20s rồi đỏ ở expect(popover).toBeVisible.
    NOT RUN: 1440 tối, danh sách lọc và dải lọc 1440 (dừng sau lỗi ở 1440 sáng).
    Chạy 1440 lần đầu và lần hai đều đỏ cùng chỗ, không chập chờn. gac-hydration 0 cảnh báo.

- eval: E11
  run_id: minted-bang-hang-loc-nguoi-giu-E11-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ mọi ca, không ca nào bỏ qua

- eval: E12
  run_id: minted-bang-hang-loc-nguoi-giu-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 12 ca, không ca nào bỏ qua

- eval: E13
  run_id: minted-bang-hang-loc-nguoi-giu-E13-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh
  verified_at: 2026-12-20T16:46:29Z
  output: |
    dem-ca: đủ 13 ca, không ca nào bỏ qua

Lệnh fail không gắn eval: không có. Hai lệnh đỏ là E8 (rang/chay.sh E8) và E10 (ui-check), cả hai đã có khối riêng ở trên.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản gốc lẫn bản mới, chứng minh khung chạy chứ không chứng minh tính năng):
- E9: lệnh `R="${CLAUDE_PLUGIN_ROOT:-$(node tools/kit-root.mjs)}" && node "$R/scripts/design-floor-khuon.mjs" --kiem --root .` xanh ở baseline green; nên viết lại để khẳng định hành vi mới hoặc xác nhận là phép bảo vệ hồi quy có chủ ý.

Baseline không đo:
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E1: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E2: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E3: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E4: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E5: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E6: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E8: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E11: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E12: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E13: bo qua baseline: tep _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 99a7cff1a019deb74aa583a2eea6e256f4c8a848 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không eval nào ngẫu nhiên).

## Iterations

Round 3: E8 đỏ vì bài tests/sua-trang.test.ts gọi tên hai tệp spec chụp ảnh hoặc đổi trang không qua cửa chung (tests/e2e-db/zz-e10-tmp.spec.ts là spec tạm của E10, tests/e2e/vung-da-hydrate.spec.ts:20); E10 đỏ vì ở 1440 sáng, Enter trên nút lọc cột Đầu chủ không mở danh sách lọc mà mở ngăn hồ sơ căn che cột. Trả về bước thực hiện. Lịch sử round 1-2 không nằm trong dữ liệu round này. Nếu round 3 vẫn đỏ thì chuyển lên người dùng, verdict REJECT.
