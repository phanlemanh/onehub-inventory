---
schema_version: 2
feature_slug: nap-tep-khai-niem-moi
verdict: BLOCKED
failed_evals: []
reason: "Lệnh `DATABASE_URL= make e2e` chạy quá 31 phút chưa xong (bắt đầu 16:47, đến 17:18 chưa có dòng kết thúc). Eval khai long_running 30 phút (giá trị mặc định, không tìm thấy khai báo riêng). Lệnh vẫn chạy nền (ID bf1m8414b); người chạy kiểm không dừng được vì không có công cụ TaskStop. Không kết luận đạt hay hỏng. Cần kiểm tra hoặc dừng tác vụ bf1m8414b thủ công rồi chạy lại với thời hạn dài hơn."
verified_by: fresh-context verification subagent
enforcement_mode: strict
bypass_used: false
verified_commit: aae77f2ac2e301f4952a3dcb00fd9c7ef8fcb380
human_signoff:
---

# Evidence Report: nap-tep-khai-niem-moi

| Eval | Criterion | Executor | Verdict |
|---|---|---|---|
| E1 | AC-1 | script | PASS |
| E2 | AC-2 | script | PASS |
| E3 | AC-3 | script | PASS |
| E4 | AC-4 | script | PASS |
| E5 | AC-5 | script | PASS |
| E6 | AC-6 | script | PASS |
| E7 | AC-7 | script | PASS |
| E8 | AC-8 | script | PASS |
| E9 | AC-9 | script | PASS |
| E10 | AC-10 | judgment | chờ người chốt (hội đồng đề xuất FAIL) |
| E11 | AC-1 | script | PASS |

Lệnh suite `DATABASE_URL= make e2e` chưa kết thúc nên báo cáo ở trạng thái BLOCKED (xem frontmatter và mục Lệnh suite).

## Evidence

- eval: E1
  run_id: minted-nap-tep-khai-niem-moi-E1-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    on1: 3/3 khái niệm của lần nhập có ở glossary và nhãn, đều own: true; CompanyWorkArea là thực thể, companyId bắt buộc; ImportContext nói ba tầm áp, ImportRun chưa có contexts (NT-D thêm cùng cột); Supplem…

- eval: E2
  run_id: minted-nap-tep-khai-niem-moi-E2-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    on2: 6/6 khái niệm thấp tầng có ở glossary, nhãn và thực thể; reso đúng 2/2 (Stories, ListingContractDate), own 4/4; Unit 4/4 thuộc tính, Listing 6/6 thuộc tính và 4/4 nguồn; 10/10 thuộc tính mới không bắt…

- eval: E3
  run_id: minted-nap-tep-khai-niem-moi-E3-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    on3: 0 khái niệm mới mang tên RESO cấm (OriginalListPrice, Furnished, PropertyCondition, Duplex, Quadruplex); LowRiseType không có giá trị Duplex hay Quadruplex

- eval: E4
  run_id: minted-nap-tep-khai-niem-moi-E4-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    day: Building nói dãy ở glossary và nhãn (alt Dãy); Unit.buildingKey bắt buộc; không thực thể dãy riêng

- eval: E5
  run_id: minted-nap-tep-khai-niem-moi-E5-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    kieu-sinh: src/generated/ontology.ts trùng đầu ra của bộ sinh; xuất đủ 11/11 kiểu mới; 5/5 kiểu nguồn cũ có Supplemented

- eval: E6
  run_id: minted-nap-tep-khai-niem-moi-E6-r1
  exit_code: 0
  baseline: n-a
  verifier: config:executors.script.check
  verified_at: 2026-12-10T09:40:22Z
  output: |
    make check passed: upgrade lint typecheck test ontology boundaries coverage-matrix derived-untracked ledgers-check design-assembly design governance

- eval: E7
  run_id: minted-nap-tep-khai-niem-moi-E7-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    khong-cham: 0 tệp đổi trong db/migrations/, src/app/, src/modules/, src/components/, design/screens/, tests/ ngoài ngoại lệ; events.ts chỉ thêm 10/10 dòng xếp loại value, 0 dòng cũ đổi (nền f95ee7c0)

- eval: E8
  run_id: minted-nap-tep-khai-niem-moi-E8-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    nhan-giu: 235/235 mục cũ giữ pref, en, reso, own, kind; alt chỉ thêm; 21 mục mới

- eval: E9
  run_id: minted-nap-tep-khai-niem-moi-E9-r1
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    wiki: company-work-area.md có đủ mục bắt buộc của khuôn entity; unit, listing, building, import-run nói 4/4 nhóm thuộc tính mới

- eval: E11
  run_id: r1-l10-1-20261210094022
  exit_code: 0
  baseline: n-a
  verifier: _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs
  verified_at: 2026-12-10T09:40:22Z
  output: |
    hai-chieu: 10/10 ca phá đỏ đúng thông điệp ghim; vật lành xanh ở 8/8 phép đo

### Lệnh suite (hồi quy)

- cmd: npm run build
  run_id: minted-nap-tep-khai-niem-moi-SUITE-build-r1
  exit_code: 0
  verified_at: 2026-12-10T09:40:22Z

- cmd: DATABASE_URL= make e2e
  run_id: bf1m8414b
  trạng thái: chưa kết thúc — chạy nền hơn 31 phút (bắt đầu 16:47, kiểm lúc 17:18), tệp đầu ra còn rỗng, không có dòng kết thúc; không kết luận đạt hay hỏng
  verified_at: 2026-12-10T09:40:22Z

### Judgment

- eval: E10
  judged_by: hội đồng ba lens (domain-correctness, operational-feasibility, spec-alignment), fresh context
  verdict: chưa chốt — hội đồng đề xuất FAIL, chờ người quyết ở Cổng 2
  rationale: Cả ba lens thấy điều kiện (a) «đúng một câu» không đạt ở ImportContext và LowRiseType; xem phiếu từng lens ở mục Judge dưới đây.
  required_evidence:
    - Dòng `ImportContext` trong ontology/glossary.md rút còn đúng một câu; các câu về nhiều bối cảnh và về NT-D chuyển sang trang wiki hay cột khác.
    - Dòng `LowRiseType` rút còn một câu; luật ghép với `PropertySubType` để ở ghi chú riêng hoặc ontology/entities.
    - Dòng `Building` (hoặc dòng «Dãy» riêng) nêu RESO `BuildingName` ở cột «Not to be confused with» và nói RESO không có dãy, theo bảng đối chiếu trong design.md.
    - Dòng `ListingContractDate` nêu một trường RESO gần mà bảng nêu, hoặc design.md bổ sung trường gần để có chỗ đối chiếu.
    - Dòng `CompanyWorkArea` rút còn một câu, hoặc design.md xác nhận thẻ «Riêng của ta; … NT-D dựng» không tính vào quy tắc «đúng một câu».
    - Dòng `Supplemented` / `AttributeSource` rút về một câu, hoặc chủ kho xác nhận quy ước «một câu» cho phép nối bằng dấu chấm phẩy.
  human_override:  # chi nguoi ghi

## Known limits

## Ngoài hợp đồng

## Analyst

none — mọi eval feature đều chưa đo baseline (n-a), nên chưa có eval nào được xác định là không-phân-biệt.

### Baseline khong do

- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on1: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on2: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs on3: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs day: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs kieu-sinh: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- make check: baseline vuot tran 180 giay/lenh — da dung ca cay tien trinh; BLOCKED ha tang, khong phai ket qua cua code cu
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs khong-cham: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs nhan-giu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs wiki: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi
- node _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs hai-chieu: bo qua baseline: tep _acceptance/nap-tep-khai-niem-moi/rang/khai-niem.mjs co o cay dang kiem nhung chua co o merge-base f95ee7c0dbc1b62d4b8e59a30c1166cbe0238853 — eval moi, chay tren code cu khong phan biet gi

## Judge

Đề xuất panel cho E10: ba lens, đề xuất chung FAIL; human_override để TRỐNG.

- domain-correctness: FAIL — Bảy khái niệm đạt cả ba mục (a)(b)(c): Số tầng, Hoàn thiện, Vị trí lô, Giá gốc hợp đồng, Vùng làm việc, Loại hình thấp tầng về (b) và (c), Ngày nhận hàng về (b). Nhưng `ImportContext` (glossary.md dòng 60) có ba câu, trong đó có một câu hứa hẹn về NT-D, và `LowRiseType` (dòng 64) có hai câu, nên (a) «đúng một câu» không đạt. Dòng «Dãy» (`Building`, dòng 25) không có trường RESO gần mà bảng nêu là `BuildingName` ở cột «Not to be confused with», và kết luận «RESO không có dãy» không được ghi. Dòng `ListingContractDate` (dòng 65) nêu `originalEntryTimestamp`, một trường mà bảng không nêu và không phải trường RESO.
- operational-feasibility: FAIL — Số tầng, hoàn thiện, vị trí lô, giá gốc hợp đồng và vùng làm việc đạt cả (a), (b) và (c). Ba khái niệm còn lại hụt. LowRiseType (dòng 64) có định nghĩa hai câu, câu thứ hai bắt đầu "Liền kề và shophouse đi với...". ImportContext (dòng 60) có ít nhất ba câu. "Dãy" không có dòng riêng: chỉ có một mệnh đề phụ ở dòng Building, nhãn hiển thị vẫn là "Toà", và cột "Not to be confused with" không nêu BuildingName. "Nguồn bổ sung" chỉ nằm trong dòng AttributeSource, cũng nhiều câu. Ngày nhận hàng khớp RESO, nhưng cột "Not to be confused with" nêu originalEntryTimestamp, còn bảng thiết kế không nêu trường gần nào.
- spec-alignment: FAIL — Điều kiện (b) và (c) đạt cho cả mười khái niệm. Điều kiện (a), «đúng một câu», không đạt ở hai dòng. `ImportContext` (glossary.md dòng 60) có ba câu định nghĩa: câu về hình phần tử, câu «Một tệp có thể có nhiều bối cảnh; …», câu «Danh sách `contexts` … đến cùng cột của nó ở NT-D». `LowRiseType` (dòng 64) có thêm câu luật «Liền kề và shophouse đi với `PropertySubType` Townhouse; …». Dòng `CompanyWorkArea` (dòng 59) còn câu «bảng và cửa ghi do NT-D dựng» ngoài câu định nghĩa.

## Variance

none — mọi eval nhiều lần chạy đều đồng nhất (mọi eval ở round này chạy một lần, xác định).

## Iterations

Round 1: BLOCKED — lệnh suite `DATABASE_URL= make e2e` quá thời hạn công cụ (hơn 31 phút), chưa có kết quả; các eval E1-E9 và E11 đạt, E10 chờ người chốt (hội đồng đề xuất FAIL). Cần chạy lại e2e với thời hạn dài hơn, không phải sửa mã.
