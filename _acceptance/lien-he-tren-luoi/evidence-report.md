---
schema_version: 2
feature_slug: lien-he-tren-luoi
verdict: REJECT
failed_evals: ["E6","E12","E11","E9U"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 103b0a91f2b9268fdadcbfa36a2858cbc25e033b
human_signoff:
---

# Evidence Report: lien-he-tren-luoi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | FAIL |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E9U | AC-9 | ui-check | FAIL |
| E10 | AC-10 | script | PASS |
| E11 | AC-9 | script | FAIL |
| E12 | AC-11 | script | FAIL |

Round 2 bị từ chối vì bốn eval đỏ: E6, E12, E11, E9U. Hai eval E6 và E12 đỏ ngay ở bước dựng cơ sở dữ liệu thử (cơ sở dữ liệu `bang_quyen_lien_he` biến mất giữa lúc chạy, 18 ca bị bỏ qua, không ca nào chạy tới phần khẳng định), nên chưa đo được hành vi gộp và tra số. E11 báo một tệp lệch khuôn. E9U có hai điểm hỏng nhìn thấy trên ảnh.

Lệnh đỏ không gắn eval nào: `DATABASE_URL= make e2e` (lệnh suite). Sáu ca của bài `may-giu-nut.spec.ts` (contacts × khach ở 360, 414, 1024, 1440, và ca tự kiểm ở 360, 414) báo nút «Sửa» và «Hiện số» nằm ngoài chỗ được phép ở trang liên hệ cho vai khách.

## Evidence

- eval: E1
  run_id: minted-lien-he-tren-luoi-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-hydration: 0 canh bao

- eval: E2
  run_id: minted-lien-he-tren-luoi-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-hydration: 0 canh bao

- eval: E3
  run_id: minted-lien-he-tren-luoi-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E4
  run_id: minted-lien-he-tren-luoi-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-hydration: 0 canh bao

- eval: E5
  run_id: minted-lien-he-tren-luoi-E5-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai

- eval: E6
  run_id: minted-lien-he-tren-luoi-E6-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    psql: connection to server failed: database "bang_quyen_lien_he" does not exist
    DETAIL: It seems to have just been dropped or renamed.
    lỗi khi áp 019_nhap_excel_moi_noi_cua_minh.sql — giao dịch đã huỷ, sổ không ghi tệp này
    FAIL tests/db/lien-he.db.test.ts: TypeError: Cannot read properties of undefined (reading 'pool')
    Test Files  1 failed (1)
    Tests  18 skipped (18)

- eval: E7
  run_id: minted-lien-he-tren-luoi-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    gac-hydration: 0 canh bao

- eval: E8
  run_id: minted-lien-he-tren-luoi-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E9
  run_id: minted-lien-he-tren-luoi-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    proof-gate: mọi màn đang mở đã chứng minh đúng lối

- eval: E9U
  run_id: 20261207132000
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-07T13:20:00Z
  screenshot: /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261207132000/E9U-luoi-360.png
  observed: |
    I opened all 16 frames. luoi-360 and luoi-1440 (and luoi-toi, dark): the head has the breadcrumb "Liên hệ > Tất cả liên hệ" with "Thêm liên hệ" as a blue button at the top right. The region toolbar has "50 dòng" and "Cột" (1440 adds "Toàn màn hình"), a filter row ("Chứa...") sits under the column titles, and the footer reads "50 dòng". The Số column shows "•••• ••• 001 +1 số", so only the last three digits. At 360 the names end in "…" and the grid scrolls sideways; at 1440 the last column "Ngày tạo" and its filter "Ngày >1" are cut at the right edge by the scroll area. ho-so-360 and ho-so-1440: full-screen at 360, a side drawer at 1440; "Sửa" button, number masked with a "Hiện số" button. ho-so-sua-360 and ho-so-sua-1440, and nhap-360 and nhap-1440 (badge "Bản nháp"): "Thôi" and "Lưu liên hệ" sit at the bottom. hop-gop-1440: the dialog says "Sau khi gộp còn một liên hệ giữ đủ số, loại và các căn của cả hai; việc gộp không hoàn tác được." hop-gop-360: the dialog is wider than the screen, so the text ("Sa…", "…cả l…") and the number column are cut at the right edge, and the "Gộp liên hệ" and "Thôi" buttons run past it. hop-xoa-360 and hop-xoa-1440: "Xoá liên hệ" is a BLUE (primary) button, not red, and no "…" menu is open in any frame, so "last item of the … menu" is not shown. khong-quyen-360 and khong-quyen-1440: "Không đủ quyền" with the explanation and a "Về trang đầu" button; no rows and no counts. At 360 the Next.js dev badge overlaps the "Tài khoản" tab.
  network_observed: n-a (driver)
  Kết luận từng điểm (1 là có, 0 là không): lưới giống họ Bảng hàng có; số chỉ còn ba chữ số cuối có; «Thêm liên hệ» là nút chính duy nhất có; «Xoá liên hệ» đỏ và cuối menu «…» KHÔNG (nút xanh, không khung nào mở menu); hồ sơ nháp và sửa có «Thôi / Lưu» có; hộp gộp nêu kết quả và không hoàn tác được: có ở 1440, KHÔNG đọc trọn ở 360; «Không đủ quyền» không lộ dòng hay số đếm có; chữ không tràn ở 360 KHÔNG (hộp gộp 360 tràn khỏi màn, cột «Ngày tạo» ở 1440 bị cắt).
  Ghi chú: mười sáu khung còn ở chỗ tạm /Users/manhphan/dev/onehub-inventory/.claude/worktrees/inspiring-moser-97a1e7/.acceptance-runs/lien-he-tren-luoi/s4-ui/20261207132000, chưa vào evidence/ của hồ sơ; số liệu mạng thô ở _acceptance/lien-he-tren-luoi/evidence/E9U-network.txt.

- eval: E10
  run_id: minted-lien-he-tren-luoi-E10-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    (không có dòng tóm tắt; lệnh kết thúc sạch)

- eval: E11
  run_id: minted-lien-he-tren-luoi-E11-r2
  exit_code: 1
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-07T13:20:00Z
  output: |
    lệch: src/app/(app)/contacts/page.tsx · khuôn DataRegion · nhóm luoi
    17 tệp giao diện ngoài bản đồ

- eval: E12
  run_id: minted-lien-he-tren-luoi-E12-r2
  exit_code: 1
  baseline: n-a
  verifier: _acceptance/lien-he-tren-luoi/rang/chay.sh
  verified_at: 2026-12-07T13:20:00Z
  output: |
    psql: connection to server failed: database "bang_quyen_lien_he" does not exist
    DETAIL: It seems to have just been dropped or renamed.
    lỗi khi áp 013_bang_can_chao.sql — giao dịch đã huỷ, sổ không ghi tệp này
    FAIL tests/db/lien-he.db.test.ts: TypeError: Cannot read properties of undefined (reading 'pool')
    Test Files  1 failed (1)
    Tests  18 skipped (18)

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-lien-he-tren-luoi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-07T13:20:00Z

- cmd: npm run build
  run_id: minted-lien-he-tren-luoi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-07T13:20:00Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-lien-he-tren-luoi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 2
  verified_at: 2026-12-07T13:20:00Z
  output: |
    6 failed: may-giu-nut.spec.ts «lan khong phien › contacts × khach» ở 360, 414, 1024, 1440 và ca «tu kiem» ở 360, 414
    ngoai cho: contacts khach 1440 Sửa [ho-so]; Hiện số [ho-so]; Sửa và Hiện số [trinh-don:ho-so Việc với [Tên] Chủ bán 01 · MAU]
    2042 passed, 1848 skipped

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Eval xanh ở cả bản mới lẫn bản cũ (không phân biệt): không có. Field baseline của từng eval ghi n-a vì round này không đo lại. Lệnh suite xanh cả hai phía là lưới hồi quy bình thường, không liệt kê.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: lượt chấm hàng 13a bị chặn bởi bộ chạy thử (theo commit 2f0b633b); chi tiết ở round đó. Quay lại sửa bộ chạy.
Round 2: E6, E12 đỏ vì cơ sở dữ liệu thử `bang_quyen_lien_he` biến mất giữa lúc chạy nên cả 18 ca bị bỏ qua; E11 đỏ vì `src/app/(app)/contacts/page.tsx` lệch khuôn DataRegion nhóm luoi; E9U đỏ vì nút «Xoá liên hệ» xanh thay vì đỏ không thấy menu «…», và hộp gộp ở 360 tràn khỏi màn; `make e2e` đỏ ở sáu ca máy giữ nút. Trả về cho khâu cài đặt.
