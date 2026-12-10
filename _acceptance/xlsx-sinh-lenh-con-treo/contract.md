---
schema_version: 1
feature: Lệnh con nén của tệp mẫu .xlsx có giới hạn thời gian và không còn chờ dòng nhập, để bài kiểm nhập Excel không làm treo lượt chấm
slug: xlsx-sinh-lenh-con-treo
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-10
design_doc: _acceptance/xlsx-sinh-lenh-con-treo/design.md
---

# Acceptance Contract: xlsx-sinh-lenh-con-treo

## Context

`tests/fixtures/nhap-excel/xlsx-sinh.ts` nén phần ≥ 1 MiB trong một lệnh con Node, dữ liệu qua stdin, không giới hạn thời
gian. Lệnh con đã treo 36 phút ở 0% CPU khi đầu ghi của stdin bị một tiến trình thợ vitest giữ
(`_acceptance/pyyaml-tuy-chon/decisions.jsonl`, `d-20261207T042328Z-29`); giám sát ghi hai lần treo lượt chấm.
`execFileSync` chặn vòng lặp sự kiện nên giới hạn của ca vitest không cắt được nó. Hàng do giám sát đợt studio giao cho
dãy C; vùng: `tests/fixtures/nhap-excel/xlsx-sinh.ts`, `tests/xlsx-sinh-gioi-han.test.ts`, `_acceptance/xlsx-sinh-lenh-con-treo/**`.

Source input: hàng `xlsx-sinh-lenh-con-treo` của `hang-viec.json` đợt studio, câu giao «Đặt giới hạn thời gian cho lệnh con
ở tests/fixtures/nhap-excel/xlsx-sinh.ts; lệnh ấy đã hai lần làm treo lượt chấm».

## Criteria

- AC-1: Given một lệnh con giả ngủ 5 giây và không in gì, When gọi `deflateInChild` với giới hạn 300 ms, Then lời gọi ném
  `ChildDeflateTimeout` có thông điệp nêu `xlsx-sinh.ts`, cỡ phần và `300 ms`, và pid trong lỗi không còn sống; cùng ca mà
  bỏ giới hạn thì không lỗi nào được ném và ca đỏ với thông điệp «the child was not cut at its limit».
- AC-2: Given một phần ≥ 1 MiB, When `deflateInChild` chạy lệnh con, Then lệnh con nhận dữ liệu bằng đường dẫn một tệp có
  đúng cỡ phần và stdin của nó không phải ống; bản trả lại `input:` qua stdin thì ca đỏ với «the child read its part from
  a pipe».
- AC-3: Given một thư mục tạm riêng truyền qua `tmpRoot`, When `deflateInChild` xong, quá hạn, hay lệnh con thoát mã 3,
  Then thư mục ấy không còn tệp hay thư mục con nào; lệnh con thoát mã 3 thì lỗi ném nêu `xlsx-sinh.ts` và mã 3; bản bỏ bước
  xoá thì ca đỏ với «temporary files left behind».
- AC-4: Given một phần ≥ 1 MiB dựng từ `manyNumbers`, When nén bằng `deflateInChild`, Then đầu ra bằng từng byte đầu ra của
  `deflateSync(raw, { level: 9 })` nạp bằng `createRequire` từ đúng đường fflate lệnh con dùng; và SHA-256 của
  `xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(1600000) }])`, với trường giờ và ngày DOS của zip đặt về 0, ở HEAD bằng
  `a8baee62ba46c976c4f5c86531a843aa8a424a24d6afa871f871c08985f36d26`, băm đo trước khi sửa (cách đo này chủ kho phê ở
  Cổng Phạm vi ngày 2026-12-10 — sổ, câu về trường giờ của zip).
- AC-5: Given bài `tests/nhap-tep-qua-nhieu-dong.test.ts`, When chạy nó ở HEAD, Then mọi ca xanh và không ca nào bị bỏ
  qua, kể cả hai ca 1.600.000 dòng (4) và (11b), và thời gian của hai ca ấy được in cạnh `CHILD_LIMIT_MS`.

## Coverage

Bỏ quét bằng morphological-scan (sổ `descope` «bỏ coverage-scan»). Không gian của một hàm có ba ngả ra, kê tay:

| Trục | Giá trị | AC |
|---|---|---|
| Kết cục lệnh con | xong · quá hạn · thoát mã khác 0 | AC-4 · AC-1 · AC-3 |
| Đường dữ liệu vào | tệp tạm (stdin bỏ) | AC-2 |
| Dọn dẹp | sau mỗi kết cục | AC-3 |
| Byte đầu ra | so trong tiến trình · băm trước/sau | AC-4 |
| Người gọi | bộ kiểm cũ | AC-5 |

## Out of scope

- `tests/e2e-db/nhap-excel.spec.ts` (người gọi, không sửa).
- `tests/fixtures/nhap-excel/tao.mjs` và các tệp `.xlsx` đã có trong kho.
- Đổi thư viện nén, hay nén trong cùng tiến trình.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-10:
  - Ngoài-2: khi không ghi được tệp tạm (ví dụ đĩa đầy), lỗi của bài kiểm nói nhầm là lệnh con bị ngắt; nguyên nhân thật vẫn in ở phần sau.
  - Ngoài-3: khi bước chấm E5 đỏ vì không đọc được báo cáo, một thư mục nhỏ trong vùng chạy thử bị bỏ lại trên máy chấm.
  - Ngoài-4: phép chứng «bản hỏng phải đỏ đúng lý do» tìm thông điệp trong toàn bộ đầu ra, nên một ca đỏ ngay bên cạnh cũng khớp.
  - Mù-1: bộ bài trình duyệt không có kết quả từ tác tử chấm (bị cắt ở 30 phút); bằng chứng là lượt chạy riêng trên a5e6fe5a, 27,0 phút, thoát 0.

- Băm trước khi sửa đo 2026-12-10 trên Mac Studio (node v24.16.0, fflate 0.8.3), HEAD `c45f8ae9`, `xlsx-sinh.ts` trùng
  từng byte với `870dec6d`; hai lần liền cùng số. Băm thô không dùng được: fflate ghi giờ hiện tại vào mỗi mục zip, nên băm
  `7711020…` đo ngày 2026-12-08 không bao giờ lặp lại (design.md, mục «Bài kiểm mới»).
