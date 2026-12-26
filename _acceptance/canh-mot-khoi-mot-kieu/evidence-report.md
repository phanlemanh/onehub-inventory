---
schema_version: 2
feature_slug: canh-mot-khoi-mot-kieu
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 4477a819dede741de9898bd1f06b3c45cae5c3f1
human_signoff:
---

# Evidence Report: canh-mot-khoi-mot-kieu

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-2 | test | PASS |
| E3 | AC-3 | test | PASS |
| E4 | AC-1 | test | PASS |
| E5 | AC-5 | test | PASS |
| E6 | AC-6 | test | PASS |
| E7 | AC-7 | test | PASS |
| E9 | AC-9 | test | PASS |
| E10 | AC-10 | test | PASS |
| E11 | AC-2 | ui-check | PASS |
| E12 | AC-4 | test | PASS |
| E13 | AC-1 | script | PASS |
| E14 | AC-2 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-canh-mot-khoi-mot-kieu-E1-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh price
    __EXIT=0

- eval: E2
  run_id: minted-canh-mot-khoi-mot-kieu-E2-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh owner
    __EXIT=0

- eval: E3
  run_id: minted-canh-mot-khoi-mot-kieu-E3-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh message
    __EXIT=0

- eval: E4
  run_id: minted-canh-mot-khoi-mot-kieu-E4-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh e2e
      10 passed (1.1m)
    __EXIT=0

- eval: E5
  run_id: minted-canh-mot-khoi-mot-kieu-E5-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh typed
    __EXIT=0

- eval: E6
  run_id: minted-canh-mot-khoi-mot-kieu-E6-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh locked
    __EXIT=0

- eval: E7
  run_id: minted-canh-mot-khoi-mot-kieu-E7-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh header
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E9
  run_id: minted-canh-mot-khoi-mot-kieu-E9-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh dates
    __EXIT=0

- eval: E10
  run_id: minted-canh-mot-khoi-mot-kieu-E10-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh debt
       Duration  3.95s (tests 87%, import 7%, transform 6%)
    __EXIT=0

- eval: E11
  run_id: 20261225203326
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-25T20:33:26Z
  screenshot: evidence/E11-step1.png
  observed: |
    Da mo tung frame bang Read.
    Frame 1 (E11-step1.png, 360, sang, Dau chu): mot hop "Bỏ thay đổi?" o giua man, nam tren ngan "Đổi giá" da lam mo, trong o con so 4650000000 da go; cau giai thich hai dong hien du; hai nut "Ở lại" (xanh) va "Bỏ thay đổi" (do nhat) du chu. Khong thay chu nao trong hop bi cat. Huy hieu "N" cua dev server che mot phan nut nen o goc duoi phai; no khong thuoc san pham va khong de len hop.
    Frame 2 (E11-step2.png, 1440, sang): dung mot hop "Bỏ thay đổi?" o giua, nen (bang hang va ho so 0503 · S1.05, o "Tên chủ nhà" con [Tên]) bi lam mo phia sau; co "Bỏ thay đổi" va "Ở lại", chu du.
    Frame 3 (E11-step3.png, 1440, sang, sau "Ở lại"): khong con hop; ho so 0503 · S1.05 van mo, phan "Chủ nhà của căn" co nut Thôi/Lưu, o "Tên chủ nhà" con "[Tên]" va dang duoc focus.
    Frame 4 (E11-step4.png, 1440, toi, Dau khach): dung mot hop "Bỏ thay đổi?" nam tren ngan "Gửi cho khách · 1 căn", o loi nhan con "... Lời nhắn đã sửa." o phia sau (mo); co "Bỏ thay đổi" va "Ở lại", chu du.
    Khop Expected.
  network_observed: no-app-traffic
  output: |
    ui-check:E11 — bốn ảnh đã lưu (E11-step1.png tới E11-step4.png), không có lỗi hay cảnh báo console; chi tiết mạng ở evidence/E11-network.txt

- eval: E12
  run_id: minted-canh-mot-khoi-mot-kieu-E12-r3
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh
  verified_at: 2026-12-25T20:33:26Z
  output: |
    bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh old
      42 passed (5.9m)
    __EXIT=0

- eval: E13
  run_id: minted-canh-mot-khoi-mot-kieu-E13-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-25T20:33:26Z
  output: |
    design-floor-s4 --root .
    __EXIT=0

- eval: E14
  run_id: minted-canh-mot-khoi-mot-kieu-E14-r3
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-25T20:33:26Z
  output: |
    design-floor-khuon --kiem --root .
    24 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-make_check-r3
  exit_code: 0
  verified_at: 2026-12-25T20:33:26Z

- cmd: npm run build
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-build-r3
  exit_code: 0
  verified_at: 2026-12-25T20:33:26Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-canh-mot-khoi-mot-kieu-SUITE-DATABASE_URL_make_e2e-r3
  exit_code: 0
  verified_at: 2026-12-25T20:33:26Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (đạt cả trên nhánh lẫn baseline):

- E13: lưới chung của kho (không có mã màu thô); là phép canh hồi quy, không phải bằng chứng cho AC-1.
- E14: bước chấm khuôn; là phép canh hồi quy.

Baseline khong do:

- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh price: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh owner: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh message: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh e2e: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh typed: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh locked: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh header: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh dates: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh debt: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh old: bo qua baseline: tep _acceptance/canh-mot-khoi-mot-kieu/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 9796466ff4d15a91659b57c9bf2a41ba2c12492e — eval moi, chay tren code cu khong phan biet gi

Ghi chú về giờ: kết quả máy của round này không ghi giờ từng lệnh. Mọi dòng verified_at dùng chung một mốc, lấy từ mã lượt chạy của E11 (20261225203326).

## Variance

none — không eval nào chạy nhiều lần, không eval nào báo phương sai ở round này.

## Phát hiện của hai lượt chấm trước

Vòng 3 chạy lại từ đầu, không mang gì sang, nên `review-findings.md` chỉ có phát hiện của vòng 3. Phát hiện của hai lượt trước ở
[phat-hien-hai-luot-truoc.md](phat-hien-hai-luot-truoc.md), do dãy U gộp tay: 16 điều, 5 đã sửa, 11 còn. Trong 11 mục còn, 7 mục được vòng 3 nêu
lại; bốn mục không được nêu lại là 7, 8, 13 và 18 của tệp ấy.

## Ghi chú của người chạy

Mục này và mục ngay trên do dãy chấm (dãy U) thêm tay sau khi máy soạn báo cáo; phần còn lại giữ nguyên chữ máy.

- **Đánh số vòng:** kit ghi lượt này là round 3. Theo luật 48 của đợt, đây là vòng chấm thứ hai, vì round 2 của kit là chạy lại do hạ tầng trên cùng mã.
- **Vì sao round 1 đỏ:** lỗi bàn đo. Thư mục chấm lượt ấy có tệp cấu hình riêng của máy và hai lệnh đo không đặt `DATABASE_URL` trống, nên trang mở
  ra màn «Đăng nhập». Lượt này chấm trong một worktree chỉ có `.env.example`.
- **Mọi phép chạy trọn:** 13 phép và ba bộ kiểm chạy mới ở 4477a819d, từ 03:33 đến 04:27 ngày 26/12 (giờ Việt Nam), không phép nào mang sang. E8 để
  trống có chủ ý, như hợp đồng ghi.
- **Số ca đọc được từ vòng này:** E1 163, E2 407, E3 74, E4 10 (4 bỏ qua), E5 74, E6 33, E7 9 + 1, E9 19, E10 13; `make e2e` 2.657 đạt, 3.019 bỏ qua,
  0 đỏ; E12 phần `tests/e2e-db` 42 đạt, 94 bỏ qua.
- **Số ca KHÔNG đọc được từ vòng này:** của `make check`, và của hai phần đầu E12 cùng dòng «none lost a case or an assertion». Đầu ra lưu lại chỉ có
  đoạn cuối và mã thoát 0. Ở lượt chạy thử trước vòng: `make check` 16.714 đạt, 6 bỏ qua, ở đúng commit này; E12 196 bài đơn vị, `tests/e2e` 104 đạt,
  104 bỏ qua, ở efe9d8f22. Hai commit khác nhau bảy tệp: sáu tệp của hồ sơ này và một bài kiểm bị bỏ (`tests/mot-khoi-mot-kieu/boxes.test.ts`).
- **Bài cũ không mất câu khẳng định nào:** phiên giám sát và dãy U đọc tay bảy tệp bài cũ mà nhánh này sửa, ở a78baeddc; đọc lại ở 4477a819d thì vẫn
  đúng bảy tệp ấy, không đổi. Cần đọc tay vì E12 chỉ so tổng số (mục 9 của `review-findings.md`).
- **Phép thử chiều đỏ là của phiên soát, không phải của lượt chấm:** mười tệp ở [evidence/chieu-do/](evidence/chieu-do/chieu-do-4477a819d.md). Mười bảy
  chỗ phá ở `pha-nqb3` và `pha-nqb4` chạy ở efe9d8f22, cùng `src` với commit đã chấm. Phần chưa làm xem mục «Chưa làm» của tệp ấy.
- **Ba lỗi đã tái hiện, vòng này không đo tới:** mục 1, 5 và 6 của `review-findings.md`. Phiên soát tái hiện được ở 4477a819d bằng bài jsdom với máy
  chủ giả, chưa có trình duyệt, chưa có Postgres. Cùng bài ấy chạy trên 9796466ff: mục 1 là lỗi mới của nhánh này; mục 5 và 6 đã sai từ trước ở lối
  đóng hồ sơ rồi mở lại lúc đang lưu, nhánh này thêm lối bấm «Thôi». Mục 1 còn một hậu quả máy không nêu: giá thấp hơn giá đang chào quá 20% được gửi
  mà không hỏi lại. Ba mục này có thể ghi sai hay bỏ qua câu hỏi mà không ai được báo, nên không ghi thành giới hạn đã nhận; chờ chủ kho quyết.
- **Đường nền đo chung:** hồ sơ này không có tệp đường nền riêng. Dùng lượt đo trên chính commit gốc 9796466ff4d15a91659b57c9bf2a41ba2c12492e do hàng
  so-co-zalo-va-ket-ban chạy trên MacBook Pro, 23:16:28 đến 23:50:13 ngày 25/12, kit 3.9.0, thoát 0, 2.647 đạt, 3.001 bỏ qua; dòng cuối: «duong-nen: nen
  xanh · cong_cu xanh · suite xanh · luoi xanh · engine xanh». Số do giám sát chuyển lại từ issue 243; dãy chấm không tự đo.
- **`main` đã đi tiếp:** lúc chấm, `main` ở 1c612e7fe, chưa gộp vào commit đã chấm. Bản gộp thử của hai bên: không xung đột, `make check` thoát 0, 16.714
  đạt.

## Iterations

Round 1: E4, E12 failed — ca trình duyệt mở ra màn đăng nhập vì hai lệnh đo không đặt `DATABASE_URL` trống trong thư mục chấm có tệp cấu hình riêng của máy (lỗi bàn đo). Returned to implementation.

Round 2: không eval nào đỏ — E4, E12 và `npm run build` chạy lại trên cùng commit a78baeddc4f0b6be2c2d4c462ec2d618d83b7f88, phần còn lại mang sang từ round 1. Phần soát mã còn một finding trong hợp đồng (AC-5) và các mục ngoài hợp đồng, nên chờ người quyết.

Round 3: trên commit 4477a819dede741de9898bd1f06b3c45cae5c3f1, mọi eval và ba lệnh suite chạy mới và đều đạt. Phần soát mã không còn finding trong hợp đồng; các mục ngoài hợp đồng ở review-findings.md.
