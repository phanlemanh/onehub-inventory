---
schema_version: 2
feature_slug: thap-tang-danh-muc-bang-hang
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 03354e34e8a947bf5e536bd9c5c6f11a4744bc75
human_signoff:
---

# Evidence Report: thap-tang-danh-muc-bang-hang

**AC-9 chưa có bằng chứng: E6 chờ tệp danh mục thật của chủ kho.** Lượt chấm đi trước theo quyết định xếp lượt của giám sát (G-1012-80), không phải lời chủ kho; E6 giữ `status: not-run`, không chạy bằng tệp mẫu hay tệp tự dựng. Hồ sơ không xin chữ ký trọn tới khi E6 chạy.

**Lượt 2 không sửa mã (giám sát duyệt, G-1012-83).** Chạy lại ở lượt này: E4, `make check`, `npm run build`, `DATABASE_URL= make e2e`. Mang sang từ lượt 1 ở cùng mã (anchor 59381991, sau đó chỉ có commit trong `_acceptance/`): E1, E2, E3, E5, cùng mười mục soát ngoài hợp đồng.

**Lỗi kit đã gặp ở lượt 1:** kit chạy eval ui-check E5 song song với eval E4, mà E4 chạy bộ e2e có đăng nhập. Ảnh E5 ghi vào `_acceptance/` giữa chừng, nên lưới `tests/e2e-db/canh-ho-so.ts:75` làm `chay.sh E4` thoát 1, dù 4 ca đều qua. Dòng lưới in ra, nguyên văn tới chỗ nhật ký chấm cắt: `Error: the signed-in suite wrote into _acceptance/ (4 files): _acceptance/thap-tang-danh-muc-bang-hang/evidence/E5-network.txt, _acceptance/thap-tang-danh-muc-bang-hang/evidence/E5-step1.png, _acceptance/thap-tang-danh-muc-bang-hang/evidenc` (phần sau theo khuôn ở `canh-ho-so.ts`, hàm `loiHoSo`). Chạy riêng `chay.sh E4` lúc 20:10Z: 4 qua, thoát 0. Lưới, `chay.sh` và nơi ui-check ghi tệp đều giữ nguyên.

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS (mang từ vòng 1) |
| E2 | AC-3 | script | PASS (mang từ vòng 1) |
| E3 | AC-6 | script | PASS (mang từ vòng 1) |
| E4 | AC-5 | script | PASS |
| E5 | AC-5 | ui-check | PASS (mang từ vòng 1) |

không chạy theo hồ sơ: E6

## Evidence

- eval: E4
  run_id: minted-thap-tang-danh-muc-bang-hang-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T21:12:31Z
  output: |
    chay.sh: 4 passed case(s) named «phan-khu-day»

- eval: E1
  run_id: minted-thap-tang-danh-muc-bang-hang-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E2
  run_id: minted-thap-tang-danh-muc-bang-hang-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E3
  run_id: minted-thap-tang-danh-muc-bang-hang-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/thap-tang-danh-muc-bang-hang/rang/chay.sh
  verified_at: 2026-12-10T20:06:00Z
  carried_from_round: 1
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

- eval: E5
  run_id: minted-thap-tang-danh-muc-bang-hang-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.design.ui_check
  verified_at: 2026-12-10T20:06:00Z
  carried_from_round: 1
  screenshot: evidence/E5-step1.png
  observed: |
    E5-step1.png (1440): cot thu hai nen "[Du an thap tang thu]" voi "Tat ca", "[Phan khu 1]" sang (con Day LK1, Day LD1) va "[Phan khu 2]" (con Day BT1); luoi 4 dong, "4 / 7 dong". E5-step2.png (360): ngan keo cung cay, ten day nguyen chu. E5-step3.png (360): 4 the, khong khung loi, khong trang thai rong. O loc Block o 1440 cat gia tri thanh "Day LK" (o loc, khong phai ten day).
  network_observed: n-a (driver)
  output: |
    carry-forward tu round 1 — delta khong cham paths cua eval

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2026-12-10T21:12:31Z

- cmd: npm run build
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-build-r2
  exit_code: 0
  verified_at: 2026-12-10T21:12:31Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-thap-tang-danh-muc-bang-hang-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2026-12-10T21:12:31Z

## Known limits

## Ngoài hợp đồng

## Analyst

carried tu round 1 — baseline khong do lai round nay

Khong co eval khong-phan-biet duoc liet ke. Lenh suite xanh-ca-hai-phia la regression-guard binh thuong.

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E4 failed — hoi dong chan o E4 (REJECT), tra ve cho trien khai.
Round 2: E4 chay lai va pass; E1, E2, E3, E5 carry-forward tu round 1; make check, npm run build, DATABASE_URL= make e2e xanh.
