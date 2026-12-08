---
schema_version: 2
feature_slug: ho-so-va-cac-san-cua-toi
verdict: REJECT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 1f01f3c8ef0c8b5745d8f248d4863a0ac50d6f5e
human_signoff:
---

# Evidence Report: ho-so-va-cac-san-cua-toi

Lưu ý: sáu eval của hợp đồng (E1-E6) đều xanh, nhưng hai lệnh suite hồi quy không gắn eval nào là `make check` và `DATABASE_URL= make e2e` đã đỏ, nên verdict là REJECT. Chi tiết ở mục Evidence, phần «Lệnh suite (hồi quy)».

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1, AC-2, AC-4, AC-6, AC-7, AC-9 | test | PASS |
| E2 | AC-5, AC-1, AC-2, AC-3, AC-4, AC-6, AC-7 | script | PASS |
| E3 | AC-8 | script | PASS |
| E4 | AC-9, AC-10 | script | PASS |
| E5 | AC-1, AC-3, AC-4, AC-5, AC-6, AC-10 | ui-check | PASS |
| E6 | AC-9 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-ho-so-va-cac-san-cua-toi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  output: |
    bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E1
    __EXIT=0

- eval: E2
  run_id: minted-ho-so-va-cac-san-cua-toi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E3
  run_id: minted-ho-so-va-cac-san-cua-toi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  output: |
    bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E3
    __EXIT=0

- eval: E4
  run_id: minted-ho-so-va-cac-san-cua-toi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh
  verified_at: 2026-12-08T01:24:33Z
  output: |
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E5
  run_id: 20261208012433
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-08T01:24:33Z
  screenshot: evidence/E5-step1.png
  screenshot: evidence/E5-step2.png
  observed: |
    ho-so-1440-light: nhom «Ca nhan» (Ho so cua toi sang, Giao dien, Cac san cua toi) + nhom «San»; breadcrumb «Cai dat > Ho so cua toi»; hai hang Ten «[Ten] Hai San MAU» va Email, chi xem, khong o sua. ho-so-360-dark: cung noi dung xep doc, chu sang tren nen toi doc ro. ngan-ca-nhan-360-light/dark: ngan mo, nhom «Ca nhan» ba muc dung thu tu, cung kieu, khong so; nhom «San» ben duoi.
    giao-dien-1440-dark / 360-light: khung hang «Che do mau» + nhom nut Sang/Toi/Theo thiet bi. cac-san-hai-1440-light/dark, 360-dark: hai hang [San A] «Dang lam» va [San B] nut «Doi sang». cac-san-sau-chuyen-360-light: thanh tren [San B], hang A nut «Doi sang», hang B «Dang lam»; 1440-dark tuong tu (nhom San doi theo vai moi: mat Thanh vien). cac-san-mot-360-light/1440-dark: mot hang [San A] «Dang lam», khong nut, muc Cac san cua toi van co.
    ten-dai-ho-so-360 sang/toi: Ten dai xuong 2 dong, khong cat; ten-dai-cac-san-360 sang/toi: ten san dai khong dau cach tu xuong 2 dong (bat giua tu), nut «Doi sang» day du; 1440: mot dong day du. Thanh tren cat ten dai bang «…» (ngoai pham vi hang trang). Doi chieu Expected: khop.
  network_observed: n-a (driver)
  output: |
    Chay E2 (Playwright co Postgres cua day): 20 passed. Chay E4: 4 passed (AC-9, AC-10 + AC-7 cua mot-cho-cai-dat). Dev server 127.0.0.1:3470 san co (HTTP 200).
    Tam muoi frame da mo bang Read (ho-so, giao-dien, cac-san hai/mot/sau-chuyen, ngan-ca-nhan, ten-dai) o 360 va 1440, sang va toi. Tam diem hoi deu tra loi CO. Ghi chu: thanh tren cat ten san dai bang «…», thanh phan co san ngoai pham vi trang, khong tinh la loi.

- eval: E6
  run_id: minted-ho-so-va-cac-san-cua-toi-E6-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-08T01:24:33Z
  output: |
    8 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-make_check-r1
  exit_code: 2
  verified_at: 2026-12-08T01:24:33Z
  note: lệnh không gắn eval nào. Một tệp bài kiểm đỏ, tests/proof-matrix-self.test.ts, ba bài trong nhóm «the matrix check really runs on Bảng hàng (E8)». Bài ở dòng 139 và 147 đòi cổng ma trận trả 0 sau khi sửa hồ sơ, nhưng nhận 1. Tổng cộng 3 bài đỏ, 3914 bài xanh, 261 tệp xanh.

- cmd: npm run build
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-08T01:24:33Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-ho-so-va-cac-san-cua-toi-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 2
  verified_at: 2026-12-08T01:24:33Z
  note: lệnh không gắn eval nào. Một bài đỏ ở khổ 1440, «vùng hiệu chuẩn, phá vùng loc-dau-cot: chỉ còn khung đầu». Bài phá chờ quá 90 giây (page.waitForTimeout) thay vì ra thông điệp «loc-dau-cot: bo sot dong khop». 1916 bài xanh, 1935 bị bỏ qua, chạy 25,5 phút.

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên bản chạy lẫn baseline), chứng minh khung kiểm chứ không phải tính năng:
- E6 (khuôn thiết kế `design-floor-khuon.mjs --kiem`): xanh cả hai phía. Chấp nhận làm bảo vệ hồi quy cho khuôn nhóm trang-cai-dat.

Lệnh fail không gắn eval: `make check` và `DATABASE_URL= make e2e`. Cả hai nằm ngoài sáu eval nên `failed_evals` để trống; verdict REJECT đến từ hai lệnh suite này. Người cần xét: các bài đỏ nằm ở `tests/proof-matrix-self.test.ts` và bài phá vùng loc-dau-cot của bộ e2e khuôn, không nằm trong tệp của tính năng. Chưa xác định bài đỏ có phải do thay đổi của nhánh hay có sẵn từ trước.

Baseline khong do:
- bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E1: bo qua baseline: tep _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E2: bo qua baseline: tep _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E3: bo qua baseline: tep _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh E4: bo qua baseline: tep _acceptance/ho-so-va-cac-san-cua-toi/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 769290f93846f3c8769b2361c71d1a674fe1e417 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — every multi-run eval is uniform

## Iterations

Round 1: hai lệnh suite không gắn eval đỏ (`make check`: 3 bài trong tests/proof-matrix-self.test.ts; `DATABASE_URL= make e2e`: 1 bài phá vùng loc-dau-cot ở khổ 1440). Sáu eval E1-E6 xanh. Trả về để xử lý.
