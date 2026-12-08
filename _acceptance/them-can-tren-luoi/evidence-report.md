---
schema_version: 2
feature_slug: them-can-tren-luoi
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: bec2a851ed806d503c49758c14ab0c84774444b6
human_signoff:
---

# Evidence Report: them-can-tren-luoi

Round 2. E2 và E16 chạy lại trong round này; 16 eval còn lại mang từ round 1 (delta không chạm paths của chúng). Ba lệnh suite chạy lại.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS (mang từ vòng 1) |
| E2 | AC-1 | script | PASS |
| E3 | AC-2 | script | PASS (mang từ vòng 1) |
| E4 | AC-2 | script | PASS (mang từ vòng 1) |
| E5 | AC-3 | script | PASS (mang từ vòng 1) |
| E6 | AC-4 | script | PASS (mang từ vòng 1) |
| E7 | AC-5 | script | PASS (mang từ vòng 1) |
| E8 | AC-5 | script | PASS (mang từ vòng 1) |
| E9 | AC-6 | script | PASS (mang từ vòng 1) |
| E10 | AC-7 | script | PASS (mang từ vòng 1) |
| E11 | AC-8 | script | PASS (mang từ vòng 1) |
| E12 | AC-9 | script | PASS (mang từ vòng 1) |
| E13 | AC-10 | script | PASS (mang từ vòng 1) |
| E17 | AC-11 | script | PASS (mang từ vòng 1) |
| E14 | AC-1 | script | PASS (mang từ vòng 1) |
| E18 | AC-5 | script | PASS (mang từ vòng 1) |
| E15 | AC-5 | script | PASS (mang từ vòng 1) |
| E16 | AC-3 | ui-check | PASS |

## Evidence

- eval: E2
  run_id: r2-l1-1-20261208192248
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T19:22:48Z
  output: |
    2 passed (36.3s)
    __EXIT=0

- eval: E16
  run_id: minted-them-can-tren-luoi-E16-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T19:22:48Z
  screenshot: evidence/ui/them-can-tren-luoi-empty-1440.png
  observed: |
    empty: sàn trống với "0 dòng", "Chưa có dữ liệu ở đây", "Sàn chưa có căn nào đang chào trên Bảng hàng.", và dòng thêm "Gõ mã căn hoặc dán nhiều dòng" ngay dưới. no-results: lọc "Toà: chứa [Không có toà này]", 0 / 66 dòng, "Không có dòng nào khớp" kèm "Xoá lọc", dòng thêm bên dưới. no-results-da-them: cùng lọc, 0 / 67, "Đã thêm 0502" cạnh dòng thêm và thông báo "Đã thêm 0502 — dòng đang bị lọc ẩn". dong-trong: lọc "Chưa đủ để rao", 8 / 62 dòng, dòng thêm dưới hàng 8. dang-go: gõ "S1.02-1203", gợi ý "1203 · S1.02 · The Sapphire 1". nhieu-toa: gõ "C8JL1-1616", 3 gợi ý khác toà (1406, 1206, 0801). vua-them: 9 / 63 dòng, dòng 1203 mới chèn, ô thêm rỗng có focus và "Đã thêm 1203". khong-co: ngăn bên "Căn mới" "Bản nháp" với Mã căn "KHONG-8JL1", nút "Lưu căn", ô thêm còn giữ mã. da-co-tin: "S1.05-0906", "Căn này đã có trên Bảng hàng" và "Mở hồ sơ". xem-truoc-dan: hộp "Thêm căn từ 7 dòng dán", "2 dòng sẽ thêm · 1 dòng sẽ tạo căn chờ khớp · 4 dòng bị chặn", chip "Sẽ thêm 2", "Sẽ tạo căn chờ khớp 1", "Bị chặn 4", lý do "mã có ở nhiều toà — gõ đủ mã toà" và "căn đã có tin rao đang mở", nút "Áp 3 dòng". da-ap: thông báo "Đã thêm 3 căn" kèm "Hoàn tác", 66 dòng. tran-day: hộp "Dán vào 2 căn", "Sẽ đổi · 2" (1603 giá chào 4,8 tỷ sang 4,2 tỷ; 1605 giá chào 6 tỷ sang 4,3 tỷ), "Bị bỏ · 1: 2 dòng thừa dưới đáy bảng — dán vào dòng trống cuối bảng để thêm căn", nút "Áp 1 ô". loi: chữ đỏ "Chưa thêm được — mất kết nối mạng. Mã giữ nguyên, bấm Enter để thử lại." với mã E1-0901 còn nguyên. dien-thoai-360: danh sách thẻ, nút "Thêm căn" ở đầu trang, không có dòng thêm trên điện thoại (khớp hợp đồng, Hỏi-1). Tất cả khớp Expected.
  network_observed: n-a (driver)
  output: |
    2 passed (36.8s), hai project 1440 và 360
    anh: 14/14, mọi tệp tồn tại và không rỗng

- eval: E1
  run_id: minted-them-can-tren-luoi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: bbbs0p44w
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E4
  run_id: minted-them-can-tren-luoi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-them-can-tren-luoi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E6
  run_id: minted-them-can-tren-luoi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E7
  run_id: minted-them-can-tren-luoi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E8
  run_id: minted-them-can-tren-luoi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E9
  run_id: minted-them-can-tren-luoi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E10
  run_id: minted-them-can-tren-luoi-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E11
  run_id: minted-them-can-tren-luoi-E11-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E12
  run_id: r1-l12-1-20261208141821
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E13
  run_id: minted-them-can-tren-luoi-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E17
  run_id: minted-them-can-tren-luoi-E17-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/them-can-tren-luoi/rang/chay.sh
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E14
  run_id: minted-them-can-tren-luoi-E14-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E18
  run_id: minted-them-can-tren-luoi-E18-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E15
  run_id: minted-them-can-tren-luoi-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.floor
  verified_at: 2026-12-08T14:18:21Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-them-can-tren-luoi-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-08T19:22:48Z

- cmd: npm run build
  run_id: minted-them-can-tren-luoi-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-08T19:22:48Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-them-can-tren-luoi-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-08T19:22:48Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay (evals.yaml khong doi tu lan baseline cuoi, round 1). Moi eval ghi baseline: n-a.

Non-discriminating (xanh ca tren nhanh lan baseline, chung minh harness chu khong phai tinh nang; viet lai de assert hanh vi moi hoac xac nhan la regression-guard co chu y):
- E14 va E18: lenh `design-floor-khuon.mjs --kiem --root .`
- E15: lenh `design-floor-s4.mjs --root .`

## Variance

none — khong eval nao chay nhieu lan, khong co phuong sai.

## Iterations

Round 1: 18 eval chay lan dau (E1, E3 den E15, E17, E18 duoc ghi nhan o day, ngay 2026-12-08T14:18:21Z). Moi eval dat.
Round 2: lan chay dau cua round bi BLOCKED vi bo chay trinh duyet bi cat o 30 phut; chay lai voi E2, E16 va ba lenh suite, tat ca dat. 16 eval con lai carry-forward tu round 1.

### Re-pin lần 1 — 2026-12-08, do sau khi #235 lay main (870dec6d, 4682a2be) va sua vong 1 cua 12b (e76ddf5d): go bang chung cu cua them-can (f0831b89); chung lai 17 eval may cua them-can-tren-luoi tren dau nhanh vi luot thu lai vong 2 mang sang 16 eval tu vong 1 (bae80ec0)
run_id: repin-20261208T202330Z-21593
sha: bec2a851ed806d503c49758c14ab0c84774444b6 · suites: 3 lệnh exit 0 · evals: 17/17 eval máy đạt kỳ vọng · ngoài làn máy: E16 · suite chạy ở môi trường giống CI (biến rỗng: ONEHUB_BASE_URL, OPS_MEDIA_TOKEN, REUI_LICENSE_KEY, ANTHROPIC_BASE_URL)
