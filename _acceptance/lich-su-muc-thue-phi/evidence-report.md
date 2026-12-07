---
schema_version: 2
feature_slug: lich-su-muc-thue-phi
verdict: REJECT
failed_evals: ["E7"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 111c7ff878bbad17720d931b6816d3398fe4cd46
human_signoff:
---

# Evidence Report: lich-su-muc-thue-phi

Round 6. Một eval rớt: E7 (AC-7). Mọi eval khác và hai lệnh suite đều xanh.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | test | PASS |
| E4-ui | AC-4 | ui-check | PASS |
| E5 | AC-5 | test | PASS |
| E5-db | AC-5 | test | PASS |
| E5-ui | AC-5 | ui-check | PASS |
| E6 | AC-6 | test | PASS |
| E6-ui | AC-6 | ui-check | PASS |
| E6-khuon | AC-6 | script | PASS |
| E7 | AC-7 | script | FAIL |
| E8 | AC-8 | script | PASS |
| E9-db | AC-9 | script | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E10-check | AC-10 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-lich-su-muc-thue-phi-E1-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E1 hoàn tất, lệnh kết thúc sạch.

- eval: E2
  run_id: minted-lich-su-muc-thue-phi-E2-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E2 hoàn tất, lệnh kết thúc sạch.

- eval: E3
  run_id: minted-lich-su-muc-thue-phi-E3-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E3 hoàn tất, lệnh kết thúc sạch.

- eval: E4
  run_id: r6-l4-1-20261207020725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    gac-hydration: 0 canh bao
    (lệnh chay.sh E4 phủ cả E4 và E5-db)

- eval: E4-ui
  run_id: minted-lich-su-muc-thue-phi-E4-ui-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T02:07:25Z
  screenshot: evidence/E4-truoc-1440.png
  observed: |
    E4-truoc-1440.png: inventory grid "Tất cả hàng", 60 rows, 1440 wide; row 8 (0602, S1.02) Giá chào 3 tỷ, Về tay 2,88 tỷ; row 7 (0601) 3,36 tỷ / 3,24 tỷ. E4-sau-1440.png: identical to truoc (0602 Về tay 2,88 tỷ still, 0601 3,24 tỷ) = hand-set take-home kept after the fee change back. E4-dat-lai-1440.png: 0601 now 3 tỷ / Về tay 2,91 tỷ and 0602 3 tỷ / 2,91 tỷ (set again under the new 1% schedule); rest of grid unchanged. E4-sau-360.png: mobile cards, 0602 shows 3 tỷ with "Về tay 2,88 tỷ" (kept), 0601 3,36 tỷ / Về tay 3,24 tỷ, no overflow. All frames agree with Expected "Mọi khung khớp".
  network_observed: n-a (driver)

- eval: E5
  run_id: minted-lich-su-muc-thue-phi-E5-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E5 hoàn tất, lệnh kết thúc sạch.

- eval: E5-db
  run_id: r6-l4-1-20261207020725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    ca dong-ve-tay-tren-db chạy trong cùng lệnh chay.sh E4 (cùng run_id với E4); gac-hydration: 0 canh bao.

- eval: E5-ui
  run_id: minted-lich-su-muc-thue-phi-E5-ui-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T02:07:25Z
  screenshot: evidence/E5-ui-step1.png
  observed: |
    E5-X-1440-sang: detail panel 0602 · S1.02, price 3 ty, under it "Ve tay 2,88 ty · theo muc tu 07/12/2026: Thue thu nhap ca nhan 2% · Phi moi gioi 2%" with an orange "muc cu" badge, light theme. E5-X-1440-toi: same line and badge on dark theme, text legible. E5-Y-1440-sang: 0601, "Ve tay 2,91 ty · theo muc tu 07/12/2026: Thue thu nhap ca nhan 2% · Phi moi gioi 1%", no "muc cu" badge. E5-V-1440-sang: 1101, price 2,71 ty, "Ve tay 2,62 ty · theo muc tu truoc: TNCN 2% · Le phi truoc ba 0,5% · Phi moi gioi 1%" with "muc cu" badge. E5-Z-1440-sang: 1202, price 4,32 ty, "Ve tay bang Gia chao (Khong bao phi)", no badge. E5-W-1440-sang: 0801, price shown as a dash, no Ve tay line at all. E5-X-360-sang: 360px card, price 3 ty, the Ve tay line wraps onto two lines ("...Thue / thu nhap ca nhan 2% · Phi moi gioi 2%") with the muc cu badge below, nothing cut off. All frames match Expected "Moi khung khop".
  network_observed: n-a (driver)

- eval: E6
  run_id: minted-lich-su-muc-thue-phi-E6-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E6 hoàn tất, lệnh kết thúc sạch.

- eval: E6-ui
  run_id: minted-lich-su-muc-thue-phi-E6-ui-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T02:07:25Z
  screenshot: evidence/E6-ui-step1.png
  observed: |
    E6-A-1440-sang (light): Thuế phí page. Card "Thuế phí", "3 khoản · 2 đang tính vào giá bao phí". The rows are Thuế thu nhập cá nhân 2% on, Lệ phí trước bạ 0,5% off (labelled "Đã đổi · [Tên] ANHM14404 · 07/12/2026"), Phí môi giới 1% on. The footer reads "Giá chào 3 tỷ bao phí → về tay 2,91 tỷ". The "Các mức đã áp" card shows 3 levels: "Từ 07/12/2026" with the "Đang áp" badge, "07/12/2026 – 07/12/2026", and "Từ trước – 07/12/2026". Each level lists its fees and the actor placeholder [Tên]. No overflow. E6-A-1440-toi (dark): same content and values, dark theme legible, "Đang áp" badge visible. E6-A-360-sang (mobile, light): single column; the fee list ends at Lệ phí trước bạ 0,5% off and Phí môi giới 1%. Footer "về tay 2,91 tỷ". The 3 levels stack vertically, with "Đang áp" on the first. Bottom nav present, no horizontal overflow. E6-C-1440-sang (a company that never changed levels): "3 khoản · 3 đang tính vào giá bao phí", all three on, footer "về tay 2,895 tỷ". The "Các mức đã áp" card shows the empty state "Sàn chưa đổi mức lần nào". No frame contradicts the expectation.
  network_observed: n-a (driver)

- eval: E6-khuon
  run_id: minted-lich-su-muc-thue-phi-E6-khuon-r6
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T02:07:25Z
  output: |
    13 tệp giao diện ngoài bản đồ

- eval: E7
  run_id: r6-l7-1-20261207020725
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    Test Files  1 failed (1); Tests  13 passed | 1 skipped (14)
    FAIL tests/db/lich-su-muc-thue-phi.db.test.ts > E9-db, AC-9: quyền theo vai
    Lỗi ở bước dựng sàn (apiWorld, tests/db/helpers.ts:108): db/scripts/migrate.sh bang_quyen_lsmtp_vai_51962
    psql: ERROR: relation "companies" already exists
    lỗi khi áp 001_nen_cong_ty.sql — giao dịch đã huỷ, sổ không ghi tệp này
    Ca vai-16-o bị bỏ qua (skipped) vì bước dựng sàn đổ trước khi chạy.

- eval: E8
  run_id: r6-l8-1-20261207020725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    cach-ly: 48 ca đạt, vai quy_hang_app, nối bằng quy_hang_login

- eval: E9-db
  run_id: r6-l9-1-20261207020725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E9-db hoàn tất, lệnh kết thúc sạch.

- eval: E9
  run_id: minted-lich-su-muc-thue-phi-E9-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E9 hoàn tất, lệnh kết thúc sạch.

- eval: E10
  run_id: minted-lich-su-muc-thue-phi-E10-r6
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lich-su-muc-thue-phi/rang/chay.sh
  verified_at: 2026-12-07T02:07:25Z
  output: |
    chay.sh E10 hoàn tất, lệnh kết thúc sạch.

- eval: E10-check
  run_id: minted-lich-su-muc-thue-phi-E10-check-r6
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-07T02:07:25Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-lich-su-muc-thue-phi-SUITE-build-r6
  exit_code: 0
  verified_at: 2026-12-07T02:07:25Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lich-su-muc-thue-phi-SUITE-DATABASE_URL_make_e2e-r6
  exit_code: 0
  verified_at: 2026-12-07T02:07:25Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên HEAD lẫn baseline): E6-khuon. Đây là bước chấm khuôn thiết kế, xanh trên cả code cũ, nên chỉ chứng minh bộ máy, chưa chứng minh tính năng. Nên viết lại để assert hành vi mới hoặc xác nhận đây là regression-guard có chủ ý.

Về E7 (rớt): lỗi nằm ở bước dựng sàn của ca vai-16-o, nơi migrate.sh áp lại 001_nen_cong_ty.sql lên một cơ sở dữ liệu tên bang_quyen_lsmtp_vai_51962 đã có bảng. Lệnh chay.sh E7 chạy chung tệp kiểm thử DB với các ca khác của AC-9, nên lỗi này rơi vào lệnh E7. Các ca của E7 không thấy tên trong phần đuôi log, nên báo cáo này không khẳng định chúng đạt hay không. Cùng ca vai-16-o đạt khi chạy qua E9-db. Hướng nghi vấn là va chạm tên cơ sở dữ liệu tạm hoặc dọn dẹp chưa sạch giữa hai lần chạy, cần người điều tra trước khi chạy lại.

### Baseline khong do

- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E1: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E2: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E3: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E4: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E5: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E6: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E7: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E8: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9-db: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E9: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/lich-su-muc-thue-phi/rang/chay.sh E10: bo qua baseline: tep _acceptance/lich-su-muc-thue-phi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9539bd77a47fee7d99cce4ff469d4fc2909f7d76 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu

## Variance

none — every multi-run eval is uniform (mọi eval chạy một lần, không có eval ngẫu nhiên)

## Iterations

Round 5: E8 rớt (ap-hai-lan) — ghi theo commit "round 5 grading record"; nguyên nhân gốc và kế hoạch round 6 nằm trong wiki.
Round 6: E7 rớt — lệnh chay.sh E7 đổ ở bước dựng sàn của ca vai-16-o (migrate.sh áp 001 lên cơ sở dữ liệu đã có bảng). E8 nay đạt (48 ca). Trả về cho khâu triển khai, cần điều tra va chạm tên cơ sở dữ liệu tạm trước khi chạy lại.
