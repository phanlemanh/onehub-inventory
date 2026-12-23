---
schema_version: 2
feature_slug: danh-muc-du-an-vnre
verdict: REJECT
failed_evals: [E16]
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 5d805d4e61218bcdf384f862be521b51d3db0b18
human_signoff:
---

# Evidence Report: danh-muc-du-an-vnre

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | test | PASS |
| E2 | AC-1 | test | PASS |
| E3 | AC-2 | test | PASS |
| E4 | AC-2 | test | PASS |
| E5 | AC-3 | test | PASS |
| E6 | AC-4 | test | PASS |
| E7 | AC-4 | script | PASS |
| E8 | AC-5 | test | PASS |
| E9 | AC-5 | script | PASS |
| E10 | AC-6 | test | PASS |
| E11 | AC-7 | test | PASS |
| E12 | AC-8 | test | PASS |
| E13 | AC-8 | test | PASS |
| E14 | AC-9 | test | PASS |
| E15 | AC-9 | test | PASS |
| E16 | AC-4 | ui-check | FAIL |
| E17 | AC-9 | script | PASS |
| E18 | AC-9 | script | PASS |
| E19 | AC-9 | script | PASS |
| E20 | AC-4 | test | PASS |
| E21 | AC-10 | test | PASS |
| E22 | AC-10 | test | PASS |

## Evidence

- eval: E1
  run_id: minted-danh-muc-du-an-vnre-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    Duration  1.10s (transform 67%, import 23%, tests 10%)
    __EXIT=0

- eval: E2
  run_id: minted-danh-muc-du-an-vnre-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E3
  run_id: minted-danh-muc-du-an-vnre-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E4
  run_id: minted-danh-muc-du-an-vnre-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    Duration  21.84s (tests 97%, import 1%, transform 1%)
    __EXIT=0

- eval: E5
  run_id: r1-l5-1-20261223221725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E6
  run_id: minted-danh-muc-du-an-vnre-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    Duration  1.62s (import 37%, transform 31%, environment 25%, tests 7%)
    __EXIT=0

- eval: E7
  run_id: minted-danh-muc-du-an-vnre-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E8
  run_id: minted-danh-muc-du-an-vnre-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E9
  run_id: minted-danh-muc-du-an-vnre-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E10
  run_id: minted-danh-muc-du-an-vnre-E10-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E11
  run_id: bokqyqm4g
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E12
  run_id: r1-l12-1-20261223221725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E13
  run_id: minted-danh-muc-du-an-vnre-E13-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E14
  run_id: r1-l14-1-20261223221725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E15
  run_id: minted-danh-muc-du-an-vnre-E15-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E16
  run_id: 20261223221725
  exit_code: 1
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2026-12-23T22:17:25Z
  screenshot: evidence/E16-step1.png
  observed: |
    Da mo tung anh.
    step1 (danh sach 1440 sang): Cai dat > Du an cho khop, menu co muc rieng duoi 'Can cho khop'; 3 dong: Khu Dat Cu... 3 can '—', Khu Hoa Nang 2 '—', Vuon Sen 1 'Co trong danh muc'; 3 nut 'Noi danh muc'.
    step2 (1440 toi): cung noi dung, nen toi, doc ro.
    step3 (360 sang): danh sach the; ten dai xuong 3 dong, khong de len so can; nut sat mep phai.
    step4 (360 toi): nhu step3, nen toi.
    step5 (hop noi 1440 sang): hop 'Noi danh muc', cau '3 can cua ... se chuyen', o 'Du an' trong, Thoi/Luu.
    step6 (1440 toi): nhu step5, nen toi.
    step7 (hop noi 360 sang): hop vua man, nut Luu/Thoi xep doc.
    step8 (360 toi): nhu step7, nen toi.
    step9 (da noi 1440 sang): dong 1 co nut 'Go noi', o danh muc bi cat '[MAU] Ho Doi · [MAU] Ph...'; thong bao 'Da noi. 3 can chuyen sang [MAU] Ho Doi · [MAU] Phuong Ho · [MAU] Chu Hai.' (MAU THUAN Expected o phan 'noi voi dau' tren luoi).
    step10 (1440 toi): cung loi cat chu nhu step9.
    step11 (da noi 360 sang): dong 1 hien du '[MAU] Ho Doi · [MAU] Phuong Ho · [MAU] Chu Hai', nut 'Go noi', thong bao o duoi.
    step12 (360 toi): nhu step11, nen toi.
    step13 (hoi go 1440 sang): 'Go noi [MAU] Khu Dat Cu ... Hai?', noi ro 3 can ve lai va can nao o nguyen; Thoi / Go noi; hop khong neu du an danh muc dang noi, luoi phia sau bi lam mo.
    step14 (1440 toi): nhu step13, nen toi.
    step15 (hoi go 360 sang): hop vua man, nut xep doc, thong bao o duoi khong che hop.
    step16 (360 toi): nhu step15, nen toi.
    step17 (phan trong 1440 sang): 'Chua co du lieu o day / San chua tu tao du an nao.'
    step18 (1440 toi): nhu step17, nen toi.
    step19 (phan trong 360 sang): cung cau, khung gon trong man.
    step20 (360 toi): nhu step19, nen toi.
    step21 (o Du an 1440 sang): go 'ho doi', nhom 'Trong danh muc' co hai dong Ho Doi · Phuong Ho · Chu Mot va ... · Chu Hai, xuong dong, khong de nhau.
    step22 (1440 toi): nhu step21, nen toi.
    step23 (o Du an 360 sang): hai dong goi y xuong 3 dong, phan biet bang Chu Mot / Chu Hai, khong tran man.
    step24 (360 toi): nhu step23, nen toi.
  network_observed: n-a (driver)
  output: |
    KET QUA: FAIL, 1 assertion khong dat (A6).
    A1 du 24 anh (6 canh x 1440/360 x sang/toi), file khac rong, kich thuoc 1440x900 hoac 360x800: PASS.
    A2 ma duoc cham: git diff 41be5d5a1..HEAD (5d805d4e6) tren src, tests, playwright.db.config.ts khong co thay doi; anh commit o 557e9794e voi ghi chu chup tai 41be5d5a1: PASS. Toi KHONG tu chay lai `chay.sh anh` vi lenh do ghi vao _acceptance/.../evidence/ (bi cam); khong co log lan chup 41be5d5a1 trong .acceptance-runs cua may nay.
    A3 lenh chup do khi thieu anh: PASS theo doc ma (spec dong 605-610: danh sach anh da chup phai bang dung danh sach can, va file phai ton tai); khong chay chieu do.
    A4 bo cuc dung loi A (phan rieng 'Du an cho khop', 3 cot, nut Noi danh muc / Go noi, hop noi, hoi go, thong bao) so voi phac/a-*: PASS.
    A5 o Du an: hai du an trung ten phan biet duoc bang chu (Chu Mot / Chu Hai): PASS.
    A6 'doc duoc ngay du an nao da noi, noi voi dau' sau khi noi: FAIL o 1440 (step9, step10). O 'Du an trong danh muc' bi cat thanh '[MAU] Ho Doi · [MAU] Ph...': mat phuong va mat chu dau tu, nen khong biet da noi vao du an nao trong hai du an trung ten. Cot 'Ten san dat' con nhieu cho trong. Ban phac a-3 hien tron ten va phuong. O 360 (step11, step12) hien du. Thong bao 'Da noi...' co ten day du nhung chi tam thoi.
    A7 ten dai va phuong khong de nhau: PASS.
    A8 phan moi cung kieu voi 'Can cho khop': chi doi chieu duoc muc menu va luoi/khung dung chung (DataRegion); khong co anh 'Can cho khop' trong 24 anh.
    Ghi chu nhe (khong tinh FAIL): o 360 nut trong the sat mep phai (con khoang 4px, mep trai 16px); anh chup tren next dev (co nut 'N' cua Next, de len tab 'Tai khoan' o 360), khong phai ban build.
    Sua goi y: noi rong cot 'Du an trong danh muc' hoac cho chu xuong dong trong link-project.tsx.
    Frame da luu (ban sao cua evidence/) trong /Users/manh-macmini/dev/onehub-inventory/.claude/worktrees/reference-ho-so-can-61f382/_acceptance/danh-muc-du-an-vnre/evidence/: E16-step1.png den E16-step24.png. Thu tu: danh-sach 1-4, hop-noi 5-8, da-noi 9-12, hoi-go 13-16, phan-trong 17-20, o-du-an 21-24; trong moi nhom: 1440 sang, 1440 toi, 360 sang, 360 toi. Khong khoi dong dev server.

- eval: E17
  run_id: bh7g4n19p
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E18
  run_id: minted-danh-muc-du-an-vnre-E18-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2026-12-23T22:17:25Z
  output: |
    __EXIT=0

- eval: E19
  run_id: minted-danh-muc-du-an-vnre-E19-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2026-12-23T22:17:25Z
  output: |
    61 tệp giao diện ngoài bản đồ
    __EXIT=0

- eval: E20
  run_id: bml92iuvh
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E21
  run_id: r1-l20-1-20261223221725
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

- eval: E22
  run_id: minted-danh-muc-du-an-vnre-E22-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/danh-muc-du-an-vnre/rang/chay.sh
  verified_at: 2026-12-23T22:17:25Z
  output: |
    may-phu-xuat-xu: Mini M6-01 phu-2
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-danh-muc-du-an-vnre-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2026-12-23T22:17:25Z

- cmd: npm run build
  run_id: minted-danh-muc-du-an-vnre-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-23T22:17:25Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-danh-muc-du-an-vnre-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2026-12-23T22:17:25Z

## Known limits

## Ngoài hợp đồng

## Analyst

Eval không phân biệt (xanh cả trên nhánh lẫn trên mã nền):

- E18 (chấm sàn thiết kế): không đỏ trên mã nền, nên đo bộ chấm chứ không chứng minh tính năng. Đây là chốt chống thụt lùi; người duyệt xác nhận là có chủ ý.
- E19 (chấm khuôn): như E18.

Baseline khong do

- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E1: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E2: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E3: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E4: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E5: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E6: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E7: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E8: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E9: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E10: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E11: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E12: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E13: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E14: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E15: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E17: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E20: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E21: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi
- bash _acceptance/danh-muc-du-an-vnre/rang/chay.sh E22: bo qua baseline: tep _acceptance/danh-muc-du-an-vnre/rang/chay.sh co o cay dang kiem nhung chua co o merge-base 81435d3cdbb49aa3d9f6dc857b8d7620eddcad53 — eval moi, chay tren code cu khong phan biet gi

## Variance

none — mọi eval chạy một lượt, không eval nào cho kết quả lẫn lộn.

## Iterations

Round 1: E16 failed — ở bề ngang 1440, sau khi nối, ô «Dự án trong danh mục» bị cắt chữ, mất phường và chủ đầu tư nên không biết đã nối vào dự án nào trong hai dự án trùng tên. Trả về bước làm.
