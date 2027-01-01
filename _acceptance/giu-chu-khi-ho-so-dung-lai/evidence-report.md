---
schema_version: 2
feature_slug: giu-chu-khi-ho-so-dung-lai
verdict: PENDING-JUDGMENT
failed_evals: []
reason:
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: 2cb32d3dd2ec97b51996b97859ed7f9d310b652f
human_signoff:
---

# Evidence Report: giu-chu-khi-ho-so-dung-lai

lệnh eval chạy với môi trường của phiên chấm — kho chưa khai feature_loop.eval_blank_env

còn 4 mục trong hợp đồng chưa định đoạt — người quyết ở Cổng Bằng chứng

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
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh status
    __EXIT=0

- eval: E2
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh phone
    __EXIT=0

- eval: E3
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh link
    __EXIT=0

- eval: E4
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh gone
    __EXIT=0

- eval: E5
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh browser
    gac-bien-dich: 0 dong bien dich, 0 dong tai lai trong pha bai
    __EXIT=0

- eval: E6
  run_id: r1-l6-1-20270101111534
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh people
    gac-hydration: 0 canh bao
    __EXIT=0

- eval: E7
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh kept
    __EXIT=0

- eval: E8
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh
  verified_at: 2027-01-01T11:15:34Z
  output: |
    bash _acceptance/giu-chu-khi-ho-so-dung-lai/rang/chay.sh faults
    20 of 20 faults turn their case red
    __EXIT=0

- eval: E9
  run_id: 20270101111534
  exit_code: 0
  baseline: n-a
  verifier: config:executors.ui-check
  verified_at: 2027-01-01T11:15:34Z
  screenshot: evidence/E9-step1.png
  observed: |
    step1 (1440 sáng, đang sửa giá): ngăn hồ sơ S1.05-0503, nhãn "Đang bán", ô "Giá chào" đang focus có "2 tỷ 8", dòng "Hiểu là: 2.800.000.000 ₫ (2,8 tỷ)", nút Thôi và Lưu; bảng bên trái "60 dòng", nút lọc ghi "Trạng thái", dòng S1.05-0503 đang được tô.
    step2 (sau khi chọn trạng thái): hồ sơ S1.05-0503 đứng yên, ô Giá chào vẫn "2 tỷ 8" cùng dòng "Hiểu là"; nút lọc đổi thành "Đang giao dịch"; bảng còn 7 dòng (S1.01-0905, S1.05-0903, S1.05-1005, S1.05-1104, S1.05-1504, E1-1504, C1-1301), chân bảng "7 / 60 dòng". Căn đang mở không còn trong danh sách nhưng hồ sơ vẫn mở.
    step3 (390x844 tối): ngăn dưới "Kết quả cuộc gọi · S1.05-0503", "Hạ giá" được chọn, ô "Giá mới" có "2 tỷ 8", dòng "Hiểu là 2,8 tỷ · trước 3,83 tỷ · −26,9%", nút Thôi và Lưu; hồ sơ phía sau bị làm mờ.
    step4 (844x390 tối, đã xoay ngang): ngăn vẫn mở, "Hạ giá" vẫn chọn, ô "Giá mới" vẫn "2 tỷ 8", nút Thôi và Lưu hiện trọn ở đáy; viền dưới ô nhập bị che một chút, dòng "Hiểu là" phải cuộn mới thấy.
    step5 (1440 sáng, đang ghi cuộc gọi): hồ sơ S1.05-0503 hiện giá chào "3,83 tỷ · Bao phí", "Giữ giá" được chọn, phần tính giá có "Giá chủ báo 3,83 tỷ" và "Về tay 3,696 tỷ", ô ghi chú "[Tên] hẹn gọi lại chiều mai" (27/500), nút "Thôi" và "Lưu cuộc gọi"; bảng "60 dòng".
    step6 (sau khi người khác gỡ căn): khung chỉ còn mã S1.05-0503, câu "Căn này đã được gỡ khỏi kho, hoặc bạn không còn quyền xem.", câu "Chữ bạn gõ chưa được lưu. Chép lại nếu cần." và ô chứa "Kết quả cuộc gọi: Giữ giá / [Tên] hẹn gọi lại chiều mai". Không còn giá, phần tính giá hay thông tin chủ nhà; bảng còn "59 dòng", không còn dòng S1.05-0503; không thấy lời nhắn thứ hai ở góc.
  network_observed: n-a (driver)
  output: |
    Ghi chú, không tính fail:
    (1) Câu Expected "khung căn không còn nói lý do" đọc được hai nghĩa. Tôi hiểu là "khung 'căn không còn' nói lý do", khớp AC-6 trong contract.md ("khung nói lý do như màn Hôm nay"). Nếu hiểu là "khung không còn nói lý do" thì sẽ ngược với AC-6.
    (2) Step4 (ngang): viền dưới ô "Giá mới" bị vùng nút che một chút, dòng "Hiểu là..." nằm ngoài tầm nhìn. Chữ gõ vẫn đọc được và nút Lưu không bị cắt.

- eval: E10
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E10-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.floor
  verified_at: 2027-01-01T11:15:34Z
  output: |
    design-floor-s4.mjs --root .
    __EXIT=0

- eval: E11
  run_id: minted-giu-chu-khi-ho-so-dung-lai-E11-r1
  exit_code: 0
  baseline: green
  verifier: config:executors.design.khuon
  verified_at: 2027-01-01T11:15:34Z
  output: |
    52 tệp giao diện ngoài bản đồ
    __EXIT=0

### Lệnh suite (hồi quy)

- cmd: make check
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-make_check-r1
  exit_code: 0
  verified_at: 2027-01-01T11:15:34Z

- cmd: npm run build
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-build-r1
  exit_code: 0
  verified_at: 2027-01-01T11:15:34Z

- cmd: DATABASE_URL= make e2e
  run_id: minted-giu-chu-khi-ho-so-dung-lai-SUITE-DATABASE_URL_make_e2e-r1
  exit_code: 0
  verified_at: 2027-01-01T11:15:34Z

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

Round 1: E1 tới E11 và ba lệnh suite đều đạt, không eval nào đỏ; verdict PENDING-JUDGMENT chờ người ở Cổng Bằng chứng, các ghi nhận của lượt rà nằm ở review-findings.md.
