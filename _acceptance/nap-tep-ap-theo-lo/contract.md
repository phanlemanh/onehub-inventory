---
schema_version: 1
feature: Bước «Áp» của lần nạp tệp tra căn chờ theo mã một lần mỗi lô và ghi giá trị trường riêng mới một lần, nên tệp thật hơn nghìn dòng áp xong trong vài chục giây thay vì vượt ba phút trên máy CI; kết quả áp và cách ly theo sàn giữ nguyên
slug: nap-tep-ap-theo-lo
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [api]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-14
design_doc: _acceptance/nap-tep-ap-theo-lo/design.md
---

# Acceptance Contract: nap-tep-ap-theo-lo

## Context

Bài `tests/e2e-db/nhap-excel.spec.ts:1293` nạp tệp thật `dang-that.xlsx` (1.515 dòng) tới bước «Áp» và chờ tối đa 180 giây.
Trên máy CI bước ấy mất 2,2–3,1 phút nên bài đỏ ngắt quãng trên PR #310 và trên main. Gốc: mỗi lô 200 dòng tra căn chờ
của sàn từng mã một; mỗi lần tra đọc cả bảng căn chờ của sàn dưới luật theo dòng, nên thời gian tăng theo bình phương số
dòng. Lô cuối còn ghi giá trị trường riêng mới từng ô một. Bản sửa đã viết trước khi mở hồ sơ (nhánh
`fix/nap-tep-ap-theo-lo`, commit a410b24a và e1357cf0); hồ sơ đo nó.

Source input: việc G-1412-1 của giám sát đợt macbook, chủ kho «Cho GC-2 làm»; hồ sơ mở theo G-1412-4 (T2, vòng gọn, không
thêm hàng vào lộ trình). Vùng: `src/modules/company-config/{server,store}.ts`, `src/modules/imports/store.ts`,
`tests/db/nap-tep-ap-*.db.test.ts`, `tests/fixtures/nhap-excel/ap-giong-truoc.json`, `wiki/log/2026-12-14-02-*`,
`_acceptance/nap-tep-ap-theo-lo/**`.

## Criteria

- AC-1: Given một lần nạp 1.000 dòng (nửa mã có trong danh mục, nửa mã chưa ai có, hai cột thành hai trường riêng mới) gửi
  thành năm lô qua `/api/v1/imports`, When đếm câu truy vấn của từng lô, Then mỗi lô đọc căn chờ theo mã nhiều nhất một lần,
  và lô cuối ghi giá trị trường riêng mới đúng một lần; cả 1.000 dòng thành tin rao, tin rao nào cũng mang đủ hai trường
  mới. Trên ba tệp mã của 9f331403 bài đỏ với «pending units read by code: expected 168»; bản ghi trường riêng từng tin rao
  đỏ với «custom field writes of the last batch: expected 1000 to be 1»; bản gom giữ ô cuối mỗi tin rao đỏ với «listings
  carrying both new fields».
- AC-2: Given cùng lần nạp ấy, When đo thời gian chờ câu đọc căn chờ theo mã của từng lô, Then ở mọi lô thời gian ấy dưới
  một nửa tổng thời gian của lô 1 — lô chỉ có mã danh mục, không đọc căn chờ nào, chạy sau khi lô 0 đã làm nóng kết nối —
  dù lô 2–4 đọc tới 500 căn chờ của sàn (đo 14/12: lô 1 814 ms; câu đọc căn chờ lô 2, 3, 4: 0,6 · 13,8 · 27,9 ms). Bản dùng
  truy vấn con theo mã đỏ với «batch 3: ms reading pending units by code … expected 2418 to be less than 402».
- AC-3: Given một tệp 225 dòng, hai lô, năm cột (hai trường riêng mới và «Hạng riêng», trường sàn đã có từ một lần nạp
  trước), đặt mọi dạng mã lên mọi chỗ mã sống theo bảng ở mục Coverage, When xem trước cả tệp rồi áp phần không bị chặn,
  Then kết quả giống hệt kết quả ghi trên mã trước bản sửa (`tests/fixtures/nhap-excel/ap-giong-truoc.json`, ghi trên ba tệp
  mã của 9f331403, hai lần trùng từng byte): cùng dấu và số phận của từng dòng, cùng các tin rao với cùng căn, giá và trường
  riêng theo thứ tự dòng, cùng các căn chờ được tạo; câu tra gộp trả cho từng mã đúng như câu tra từng mã. Bản coi căn chờ đã
  khớp là chưa khớp ở bước Áp, và bản gom giữ ô cuối, đều đỏ ở phép so với tệp mẫu; lệnh so từ chối chạy khi biến ghi mẫu
  được đặt.
- AC-4 (SP-1): Given hai sàn cùng có căn chờ «ZZ-CHUNG» và cùng mã riêng «MA-CHUNG» trỏ hai căn khác nhau, sàn B có thêm căn
  chờ «CHI-B», sàn A có một căn chờ đã ngừng «DA-NGUNG», When tra gộp qua `withCompany` dưới vai API lần lượt là người của sàn
  A rồi sàn B, và người sàn A nạp một tệp ba mã ấy tới Áp, Then mỗi sàn chỉ thấy căn chờ và mã riêng của chính mình («CHI-B»
  không thấy từ sàn A, «zz-chung » có khoảng trắng vẫn khớp, căn đã ngừng không thấy), kết quả trùng câu tra từng mã; tin rao
  của sàn A đứng trên căn chờ và căn của sàn A, «CHI-B» thành căn chờ mới của sàn A, không tin rao nào trỏ căn chờ của sàn
  B. Bài Thêm căn và lớp riêng của sàn (them-can, lop-rieng) xanh như trước. Câu tra chạy bằng kết nối chủ bảng đỏ; đoạn luật
  khớp chung bỏ điều kiện «còn dùng» đỏ với «a retired pending unit».
- AC-5: Given bản dựng của nhánh và cơ sở dữ liệu của dãy, When chạy hai lần bài `nhap-excel.spec.ts:1293` ở khổ 1440, Then
  cả hai lần xanh và mỗi lần dưới một phút (14/12 cùng lượt máy: mã cũ 1,8 phút và 1,8 phút; mã mới 21,3 s và 19,3 s).

## Coverage

Bỏ quét bằng morphological-scan (sổ `descope` «bỏ coverage-scan»): bản sửa giữ nguyên hành vi; `context()` phân biệt mã
theo hai trục — cách viết (gộp bằng `fold`, giữ cách viết đầu tiên trong lô) và chỗ mã sống (bốn bước tra) — và tệp 225
dòng đặt đủ ô của hai trục ấy.

| Dạng mã \ chỗ sống | Danh mục | Mã riêng của sàn | Căn chờ đã khớp | Căn chờ chưa khớp | Chưa ai có |
|---|---|---|---|---|---|
| Lặp cùng cách viết, cùng lô | dòng 0, 1 | — | — | — | dòng 6, 7 |
| Khác hoa thường, cùng lô | dòng 10 | dòng 11 | dòng 12 | dòng 4 | dòng 14 |
| Có khoảng trắng | — | dòng 2 | — | — | dòng 14 |
| Lặp sang lô sau | dòng 217 | dòng 218 | dòng 219 | dòng 215 | dòng 216 |
| Có gạch chéo | — | — | — | — | dòng 13 |
| Trống (không tra) | dòng 8 | — | — | — | — |

| Trục | Phần tử | AC |
|---|---|---|
| Chi phí theo lô | số lần đọc căn chờ · thời gian đọc · số lần ghi trường riêng | AC-1, AC-2 |
| Trường riêng | hai trường mới · một trường đã có | AC-1, AC-3 |
| Dạng mã × chỗ sống | bảng trên | AC-3 |
| Sàn | sàn mình · sàn khác cùng mã · căn chờ đã ngừng · bước Áp thật | AC-4 |
| Câu tra từng mã | Thêm căn · lớp riêng | AC-4 |
| Đường thật | tệp thật qua màn tới Áp | AC-5 |

## Out of scope

- Các câu truy vấn từng dòng khác của bước Áp (ghi tin rao, nối căn, ghi lịch sử, đọc vai): mỗi câu dưới một mili giây ở
  máy, không tăng theo bình phương; gộp chúng là việc riêng nếu cần.
- Thêm chỉ mục cho bảng căn chờ: đã thử (migration nháp, không commit), không đổi thời gian vì luật theo dòng vẫn chạy trên
  mọi dòng; câu tra gộp là gốc.
- Giới hạn 180 giây của bài e2e và bài ấy: giữ nguyên, không nới.
- Sửa luật đọc theo dòng của bảng căn chờ (gốc chậm của Thêm căn và tìm căn ở sàn nhiều căn chờ): chạm SP-1, việc riêng nếu chủ kho chọn (Hỏi về câu tra gộp).

## Notes

- CI của PR: bài `:1293` phải xanh ở cả hai nửa e2e-db trước khi trình Cổng Bằng chứng (lời G-1412-4: hàng cơ sở dữ liệu, CI xanh trước rồi mới ký); thẻ ghi thời gian của bài ở mỗi nửa cạnh biên 180 giây. Đây là điều kiện trình ký, không phải một phép máy của hồ sơ.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-14:
  - Ngoài-1: Phép đếm số lần tra căn chờ mỗi lô chỉ chặn trên, nên nếu sau này câu tra đổi cách viết và không còn được đếm thì phép vẫn xanh; bài nạp tệp thật trên CI vẫn bắt được nếu bước Áp chậm trở lại.
  - Ngoài-3: Một số tổ hợp mã hiếm (mã có khoảng trắng ở căn chờ, mã lặp ở căn chờ chưa khớp, mã có gạch chéo ở chỗ đã có chủ) chưa có dòng thử riêng; mục Coverage nói «đủ ô» là nói quá.
