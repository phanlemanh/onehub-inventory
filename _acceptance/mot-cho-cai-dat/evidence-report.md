---
schema_version: 2
feature_slug: mot-cho-cai-dat
verdict: REJECT
failed_evals: ["E5"]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 9d171cd67ef91bc9f9f899cc46cbbf43c4eae398
human_signoff:
---

# Evidence Report: mot-cho-cai-dat

Round 1. E1 đến E4 xanh, E5 (ui-check) đỏ nên verdict là REJECT. Lệnh không gắn eval mà đỏ: `ui-check:E5` (E5, kết quả đỏ, nêu ở khối E5 bên dưới).

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1, AC-2, AC-3, AC-4, AC-5 | test | PASS |
| E2 | AC-3, AC-1, AC-2, AC-4, AC-5, AC-6 | script | PASS |
| E3 | AC-8 | script | PASS |
| E4 | AC-7, AC-9 | script | PASS |
| E5 | AC-2, AC-6, AC-7, AC-9 | ui-check | FAIL |

## Evidence

- eval: E1
  run_id: minted-mot-cho-cai-dat-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:05:28Z
  output: |
    chay.sh E1 hoan tat, __EXIT=0

- eval: E2
  run_id: minted-mot-cho-cai-dat-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:05:28Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E3
  run_id: minted-mot-cho-cai-dat-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:05:28Z
  output: |
    chay.sh E3 hoan tat, __EXIT=0

- eval: E4
  run_id: minted-mot-cho-cai-dat-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/mot-cho-cai-dat/rang/chay.sh
  verified_at: 2026-12-07T12:05:28Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: 20261207120528
  exit_code: 1
  baseline: n-a
  verifier: ui-check
  verified_at: 2026-12-07T12:05:28Z
  screenshot: evidence/E5-day-bieu-tuong-1440-light.png
  observed: |
    day-bieu-tuong-1440-light/dark: trang Hom nay, day icon 4 muc (lich, luoi, may bay giay, banh rang), muc dau sang; khong Thanh vien/Tuy chinh; khong chu ten. day-bieu-tuong-360-light/dark: ngan mo, day icon cung 4 muc, cot hai trong (trang Hom nay khong co muc). cai-dat-quan-tri-1440-light/dark: banh rang sang; cot hai «Ca nhan» (Giao diện sang) va «San» (Thanh vien, Nhan rieng, Truong rieng, Tu dien gia tri, Can cho khop, Mau nhap, Thue phi), khong so; dau trang «Cai dat › Giao dien»; mot hang «Che do mau» voi Sang/Toi/Theo thiet bi (Theo thiet bi duoc chon), doc ro ca hai che do. cai-dat-quan-tri-360-light/dark: ngan voi hai nhom dung thu tu, Giao diện sang, noi dung trang phia sau mo, khong thay dau trang va hang Che do mau. cai-dat-dau-khach-1440/360 light/dark: hai nhom, nhom San khong co Thanh vien, Nap tep; Nhan rieng sang; 1440 co dau trang «Cai dat › Nhan rieng». menu-tai-khoan-1440 light/dark: menu mo o day trai gom ten, email cat bang ..., «Dang lam o», Cai dat, Che do mau (ba icon), Dang xuat. menu-tai-khoan-360 light/dark: cung noi dung, email bi cat, menu sat le phai, badge dev chong len Dang xuat.
  network_observed: n-a (driver)
  output: |
    16 frame (day-bieu-tuong, cai-dat-quan-tri, cai-dat-dau-khach, menu-tai-khoan x 360/1440 x sang/toi) luu o evidence/E5-<state>-<w>-<theme>.png.
    Diem 1 ten muc tren day icon khong doc duoc tu anh. Diem 4 (dau trang o 360), diem 8 (hang Che do mau o 360) va diem 9 (chu khong tran o 360: email bi cat, badge dev chong len Dang xuat) khong dat. Cac diem o 1440 deu dat.
    Ket luan: Expected «du cac dieu trong cau hoi» khong dat.

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-mot-cho-cai-dat-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-07T12:05:28Z

- cmd: npm run build
  run_id: minted-mot-cho-cai-dat-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-07T12:05:28Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-mot-cho-cai-dat-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-07T12:05:28Z

## Known limits

## Ngoài hợp đồng

## Analyst

none — moi eval feature deu red tren baseline (co phan biet)

Baseline khong do
- bash _acceptance/mot-cho-cai-dat/rang/chay.sh E1: bo qua baseline: tep _acceptance/mot-cho-cai-dat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-cai-dat/rang/chay.sh E2: bo qua baseline: tep _acceptance/mot-cho-cai-dat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-cai-dat/rang/chay.sh E3: bo qua baseline: tep _acceptance/mot-cho-cai-dat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/mot-cho-cai-dat/rang/chay.sh E4: bo qua baseline: tep _acceptance/mot-cho-cai-dat/rang/chay.sh co o cay dang kiem nhung chua co o merge-base c11b8d84f3236270e4f0aad28a4d95d502255372 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: E5 failed — anh o khổ 360 không chứng minh được đầu trang «Cài đặt › <mục>», hàng «Chế độ màu» ở Giao diện, và chữ không tràn (email bị cắt, badge dev chồng lên «Đăng xuất» ở menu tài khoản); tên mục trên dải biểu tượng không đọc được từ ảnh. Returned to implementation.
