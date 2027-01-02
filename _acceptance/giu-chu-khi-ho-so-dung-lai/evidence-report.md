---
schema_version: 2
feature_slug: giu-chu-khi-ho-so-dung-lai
verdict: PASS
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 553142841da439296fb40e450451d27d334918c6
human_signoff: Manh Phan 2027-01-02
---

# Evidence Report: giu-chu-khi-ho-so-dung-lai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-4 | test | PASS |
| E3 | AC-5 | test | PASS |
| E4 | AC-6 | test | PASS |
| E5 | AC-1 | test | PASS |
| E6 | AC-7 | test | PASS |
| E7 | AC-9 | test | PASS |
| E8 | AC-1 | script | PASS |
| E9 | AC-1 | ui-check | PASS |
| E10 | AC-1 | script | PASS |
| E11 | AC-1 | script | PASS |

## Evidence

- eval: E1
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E1-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh status
    __EXIT=0

- eval: E2
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E2-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh phone
    __EXIT=0

- eval: E3
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E3-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh link
    __EXIT=0

- eval: E4
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E4-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh gone
    __EXIT=0

- eval: E5
  run_id: r2-l5-1-20270101140711
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh browser
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

- eval: E6
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E6-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh people
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E7
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E7-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh kept
    __EXIT=0

- eval: E8
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E8-r2
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T14:07:11Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh faults
    29 of 29 faults turn their case red
    __EXIT=0

- eval: E9
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E9-r2
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2027-01-01T14:07:11Z
  screenshot: evidence/E9-step1.png
  observed: |
    step1 (1440 sang, truoc): ngan ho so S1.05-0503 "Dang ban", o "Gia chao" dang focus voi chu "2 ty 8", duoi la "Hieu la: 2.800.000.000 d (2,8 ty)"; nut loc ghi "Trang thai" (chua chon), danh sach 60 dong, dong 26 S1.05-0503 duoc danh dau; chan ngan co "Thoi" va "Luu".
    step2 (sau khi chon trang thai): nut loc thanh "Dang giao dich", danh sach con 7/60 dong (S1.01-0905, S1.05-0903, 1005, 1104, 1504, E1-1504, C1-1301), khong con S1.05-0503; ngan ho so van mo, o gia van con "2 ty 8" va dong "Hieu la", "Thoi"/"Luu" con; mui ten truoc/sau bi mo. Khop Expected (chu giu nguyen, danh sach theo trang thai).
    step3 (dien thoai doc 390x844, toi): ngan "Ket qua cuoc goi · S1.05-0503", chon "Ha gia", o "Gia moi" co "2 ty 8", dong "Hieu la 2,8 ty · truoc 3,83 ty · -26,9%", nut "Thoi" va "Luu" day du.
    step4 (ngang 844x390, toi): cung ngan goi, "Ha gia" van chon, o "Gia moi" van "2 ty 8" doc duoc (vien duoi cua o sat chan ngan, dong "Hieu la" nam ngoai phan nhin thay, phai cuon); "Thoi" va "Luu" hien tron ven, khong bi cat.
    step5 (1440 sang, truoc khi go): ngan goi S1.05-0503 co "Gia chao 3,83 ty · Bao phi", chon "Giu gia", muc Tinh gia, o "Ghi chu cuoc goi" co "[Ten] hen goi lai chieu mai" (27/500), nut "Luu cuoc goi"; danh sach 60 dong.
    step6 (sau khi can bi go): khung con tieu de ma can S1.05-0503, cau "Can nay da duoc go khoi kho, hoac ban khong con quyen xem.", "Chu ban go chua duoc luu. Chep lai neu can.", o chu giu "Ket qua cuoc goi: Giu gia" va "[Ten] hen goi lai chieu mai"; khong con gia, chu nha, nut luu hay nut thao tac ho so; danh sach 59 dong, khong con S1.05-0503. Khop AC-6 (khung noi ly do, khong lo gia/chu nha).
  network_observed: n-a (driver)
  output: |
    A4 ngan goi khi ngang khong cat nut luu (nut "Luu" tron ven trong 844x390): PASS
    A5 khung can bi go noi ly do, khong con gia hay chu nha: PASS
    Ghi chu cach doc Expected: cau "khung can khong con noi ly do" duoc hieu la "khung 'can khong con' noi ly do", khop AC-6 trong contract.md ("khung noi ly do nhu man Hom nay"). Neu hieu la "khung KHONG CON noi ly do" thi anh 3b se khong dat (anh co cau ly do) va mau thuan AC-6; nen sua chu trong evals.yaml cho het hai nghia.

- eval: E10
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E10-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2027-01-01T14:07:11Z
  output: |
    design-floor-s4.mjs --root .
    __EXIT=0

- eval: E11
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E11-r2
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2027-01-01T14:07:11Z
  output: |
    design-floor-khuon.mjs --kiem --root .
    54 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-make_check-r2
  exit_code: 0
  verified_at: 2027-01-01T14:07:11Z

- cmd: npm run build
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-build-r2
  exit_code: 0
  verified_at: 2027-01-01T14:07:11Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-DATABASE_URL_make_e2e-r2
  exit_code: 0
  verified_at: 2027-01-01T14:07:11Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh trên cả nhánh lẫn baseline, nên chứng minh bộ đo chứ không phải tính năng):

- E10: lưới mã màu chung của kho. Định nghĩa eval đã ghi đây không phải bằng chứng riêng cho AC-1; giữ làm lưới chống hồi quy.
- E11: bước chấm khuôn chung của kho; là lưới chống hồi quy, không phải bằng chứng riêng cho AC-1.

Baseline khong do

- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh status: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh phone: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh link: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh gone: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh browser: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh people: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh kept: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh faults: bo qua baseline: tep _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh co o cay dang kiem nhung chua co o merge-base f435e8848d72dc1823c0983c074a9571e21edc72 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mỗi eval chạy một lần, không eval nào có kết quả lẫn lộn.

## Iterations

Round 1: E1 tới E11 và ba lệnh suite đều đạt, verdict PENDING-JUDGMENT; lượt rà nêu bốn mục trong hợp đồng và bốn mục ngoài hợp đồng.
Round 2: chấm lại trọn trên bản mã mới (theo Notes của hợp đồng, có một lần chấm dừng giữa chừng không có kết luận, ghi ở luot-2-va-bang-dung-lai.md); E1 tới E11 và ba lệnh suite đều đạt, verdict PASS; lượt rà không còn mục trong hợp đồng, các mục ngoài hợp đồng nằm ở review-findings.md.
