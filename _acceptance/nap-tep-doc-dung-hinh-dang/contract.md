---
schema_version: 1
feature: Nạp tệp đọc đúng hình dạng bảng tính — chọn sẵn trang nhiều căn nhất, tìm đúng dòng tiêu đề, ô lỗi công thức thành ô trống có dấu
slug: nap-tep-doc-dung-hinh-dang
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [nhap-tep]
status: signed-off
design_doc: docs/superpowers/specs/2026-12-10-nap-tep-doc-dung-hinh-dang-design.md
approved_by: Manh Phan
approved_at: 2026-12-10
---

# Acceptance Contract: nap-tep-doc-dung-hinh-dang

## Context

Hàng lộ trình NT-A (đợt `nap-tep-1`, mã HD1, HD2, HD3). Ngày 09/12/2026 chủ kho nạp thử bảng hàng thật của một sàn (ba trang
tính, khoảng 1.500 căn, 19 cột, trang có căn không phải trang đầu): màn Nạp tệp đọc trang đầu, lấy dòng đầu làm tiêu đề, nhận
ra 3/19 cột và hỏi 16 câu. Hàng này cho máy đọc mọi trang, chọn sẵn trang đúng, tìm đúng dòng tiêu đề, giữ ô lỗi công thức
thay vì làm mất, và sửa thanh bước của màn (`sua-loi-luot-xem-0912`). Phần màu tô, gạch ngang, dòng ẩn (HD4) dời sang NT-B.

Source input: `_acceptance/nap-tep-doc-dung-hinh-dang/opportunity.md` (hàng NT-A của `docs/plan/lo-trinh.json`; bản phạm vi
`docs/plan/pham-vi-nap-tep-1.md`).

## Criteria

- AC-1: Given Đầu chủ ở bước Chọn tệp của Nạp tệp, When người chọn một tệp .xlsx nhiều trang mà trang có căn không phải trang đầu, Then khối «Đọc từ tệp» hiện mọi trang theo thứ tự trong tệp, mỗi trang một nút mang tên và số dòng dữ liệu của nó, trang nhiều dòng dữ liệu nhất (trong trần 5.000 dòng; hoà thì trang đứng trước) đang được chọn, và bước Ghép cột đọc các cột của trang ấy; trang quá 5.000 dòng hiện mờ, không chọn được, kèm lý do.
- AC-2: Given khối «Đọc từ tệp» đã hiện, When người bấm một trang khác, Then bảng dựng lại từ trang ấy (tiêu đề và số dòng của trang ấy), lựa chọn ghép cột trở về như mới, và lần nhập ghi đúng tên trang đã chọn. (cross-layer)
- AC-3: Given hai trang trở lên có cùng danh sách tiêu đề (không kể hoa thường và dấu cách thừa) với trang đang chọn, When khối «Đọc từ tệp» hiện, Then có câu nêu tên các trang cùng tiêu đề và nút «Gộp N trang · M dòng» (mặc định chưa gộp); bấm gộp thì các dòng của các trang nối nhau theo thứ tự trong tệp, số dòng bằng tổng, lần nhập ghi tên các trang nối bằng « + »; bấm «Bỏ gộp» trở về một trang.
- AC-4: Given một trang có dòng tên tài liệu, dòng trống hay dòng nhóm phía trên dòng tiêu đề, When máy đọc trang, Then máy chọn dòng tiêu đề trong mười dòng có chữ đầu tiên (dòng có nhiều ô chữ nhất — không phải số, ngày hay phần trăm, không lặp trong dòng; hoà thì dòng trên), các dòng phía trên tiêu đề không thành dòng dữ liệu; tệp có tiêu đề ở dòng có chữ đầu tiên đọc ra y như hôm nay.
- AC-5: Given khối «Đọc từ tệp» hiện bản xem nhanh mười dòng có chữ đầu tiên của trang với dòng tiêu đề mang huy hiệu «Dòng tiêu đề», When người bấm (chuột hoặc bàn phím) nút «Lấy làm tiêu đề» của một dòng khác trong bản xem nhanh, Then dòng ấy thành dòng tiêu đề, các dòng phía trên nó mờ đi, bảng và bước Ghép cột dựng lại theo dòng mới.
- AC-6: Given dòng tiêu đề có ô gộp trùm nhiều cột, hoặc dòng ngay trên tiêu đề có ô gộp trùm nhiều cột (dòng nhóm), When máy dựng tiêu đề, Then chữ của ô gộp ở dòng tiêu đề phủ mọi cột của vùng gộp; chữ của ô gộp ở dòng nhóm ghép trước tên mỗi cột bên dưới thành «Nhóm · Cột», cột bên dưới không tên thì lấy chữ nhóm — không cột nào của vùng gộp thành cột không tên.
- AC-7: Given một tệp (.xlsx hay .csv) có ô lỗi công thức #REF!, #N/A, #VALUE!, #DIV/0!, #NAME?, #NULL!, #NUM!, When người đi tới Xem trước rồi Áp, Then mỗi ô lỗi hiện trống trong lưới xem trước với dấu «Giữ nguyên — ô lỗi trong tệp», không sinh câu hỏi, không chặn Áp, có dòng «N ô lỗi trong tệp — để trống, giữ chữ gốc»; sau Áp, tin không mang giá trị nào từ ô lỗi, bản ghi lần nhập giữ chữ gốc của từng ô lỗi với lý do «ô lỗi trong tệp», và số ô giữ chữ gốc màn hiện bằng số bản ghi giữ; ô lỗi ở cột mã căn làm dòng ấy không thành tin, được đếm riêng kèm lý do (theo Hỏi-4 ở Cổng Phạm vi). (cross-layer)
- AC-8: Given bộ tệp thử có đáp án giả theo hình dạng tệp thật (ba trang, trang hàng đứng thứ ba với 1.500 dòng và 19 cột, dòng tên tài liệu, dòng trống, dòng nhóm có ô gộp, ô lỗi công thức, một trang khác cùng tiêu đề; dữ liệu `[Tên]`, `0900 000 0xx`), When máy đọc tệp, Then máy chọn đúng trang, đúng dòng tiêu đề, đủ 19 cột đúng tên đáp án và đúng số dòng; mọi ô có chữ trong vùng dữ liệu của trang đã chọn có mặt ở đúng hàng và cột của bảng, và sau xem trước mỗi ô ấy hoặc thành giá trị hoặc được giữ chữ gốc — không ô nào mất (trừ cột người đã bỏ, như số chủ nhà). (cross-layer)
- AC-9: Given màn Nạp tệp ở 1024 và 1440 px, When người nhìn thanh năm bước, Then bước cuối «Xong» không giãn: mép phải của bước 5 trùng mép phải của hàng (lệch không quá 1 px) và bốn đường nối giữa các bước dài bằng nhau (lệch không quá 1 px).

## Vai × Màn

Hàng này không đổi vai nào vào màn nào: khối «Đọc từ tệp», dòng ô lỗi và thanh bước nằm trong màn Nạp tệp, mở cho đúng
những vai có `importListings` như hôm nay.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — chọn trang, đổi dòng tiêu đề, gộp trang, thấy dòng ô lỗi | chặn — không có mục Nạp tệp | được — chọn trang, đổi dòng tiêu đề, gộp trang, thấy dòng ô lỗi | chặn — không có mục Nạp tệp |

## Coverage

- Trục hình dạng sổ: một trang · nhiều trang, trang hàng ở đầu · nhiều trang, trang hàng ở giữa/cuối · trang quá trần · hai trang cùng tiêu đề · mọi trang quá trần [thước CE: bộ tệp thử `tests/fixtures/nhap-excel/` + ma trận của E1] → AC-1, AC-2, AC-3, AC-8.
- Trục vị trí tiêu đề: dòng có chữ đầu tiên · sau dòng tên tài liệu · sau dòng trống · sau dòng nhóm gộp · ngoài mười dòng đầu (không tìm, người bấm cũng không tới) [thước CE: ma trận của E1] → AC-4, AC-5, AC-6.
- Trục ô gộp: không gộp · gộp ngang ở dòng tiêu đề · gộp ở dòng nhóm trên tiêu đề · gộp dọc từ dòng nhóm xuống dòng tiêu đề [thước CE: ma trận của E1] → AC-6.
- Trục ô lỗi: bảy chữ lỗi × (.xlsx `t="e"` · .csv chữ thường) × (cột giá trị · cột mã căn · cột đã bỏ · cột chỉ giữ chữ gốc) [thước CE: ma trận của E1, E3, E4] → AC-7.
- Trục lớp: đọc tệp (trình duyệt) · màn (jsdom) · máy chủ xem trước và ghi (Postgres của dãy) · trình duyệt thật 1024 và 1440 [thước CE: E1–E6] → mọi AC.
- Trục đường đọc: bộ đếm sớm (hàng 11b) → đọc sổ → chọn trang và dòng tiêu đề → xem trước → ghi [thước CE: E2 ca trang quá trần cạnh trang nhỏ, E3 ca không ô nào mất trên nhieu-trang.xlsx, E4] → AC-1, AC-7, AC-8.
- Trục trang quá trần × vị trí: trang quá trần đứng trước trang nhỏ · đứng sau · mọi trang quá trần (vẫn báo tệp quá dài) [thước CE: E1 ca (4), E2] → AC-1.
- Trục cách ghi tệp: XML tự viết (chữ ngay trong ô, mọi dòng có thẻ) · thói quen của Excel (chữ dùng chung, dòng trống không có thẻ, ô lỗi kèm công thức) [thước CE: E1 ca (14), (19)] → AC-7, AC-8.
- Trục tương thích: mọi tệp thử cũ của hàng 11, 11b đọc ra y như trước [thước CE: bài cũ `tests/nhap-excel-*.test.ts`, `tests/nhap-tep-qua-nhieu-dong*.test.ts*`] → AC-4.

## Đường đo

- Thước: tệp nhiều trang chọn đúng trang, đúng dòng tiêu đề, không ô nào mất · số từ: bộ tệp thử có đáp án `tests/fixtures/nhap-excel/hinh-dang/nhieu-trang.xlsx` + `dap-an.json` · bảo đảm bởi: AC-8
- Thước: chủ kho nạp tệp thật trên bản thử ngày 14/12 và đi qua bước 1 không phải bấm gì · số từ: phiên nạp thử của chủ kho (không vào kho — tệp có dữ liệu người) · bảo đảm bởi: AC-1, AC-4

## Out of scope

- Màu tô, chữ gạch ngang và dòng ẩn là dữ liệu; gom dòng theo màu, hỏi một lần mỗi màu, nhớ vào mẫu nhập (HD4) — dời sang NT-B theo bản chia chủ kho duyệt 10/12 (chờ xác nhận ở Cổng Phạm vi).
- Nhớ trang và dòng tiêu đề đã chọn vào mẫu nhập của sàn cho lần sau — mẫu nhập là `company-config`, ngoài vùng; lần sau máy tìm lại theo cùng luật.
- Dòng phía trên tiêu đề (tên tài liệu, dòng nhóm) thành bối cảnh của lần nhập — BC1, BC3.
- Nhiều bảng trong một trang (DS4), tệp .xls cũ (DS5), bảng không có dòng tiêu đề (DS7), dòng tiêu đề nằm ngoài mười dòng có chữ đầu tiên.
- Trang ẩn của sổ được liệt như trang thường, không mang dấu riêng.
- Ghép cột, giá trị, AI đề xuất (GH, GT, AI) — các hàng NT sau.

## Notes

- Không migration: tên trang (hay các trang gộp) ghi vào cột `sheet_name` sẵn có của lần nhập; ô lỗi vào `kept` (jsonb) sẵn có.
- Không đổi `ontology/`: chữ mới là chữ của màn, nằm ở `src/modules/imports/ui/copy.ts` như mọi chữ của màn Nạp tệp.
- Không sửa `tests/fixtures/nhap-excel/xlsx-sinh.ts` (Mac Studio đang sửa); tệp thử mới do `tao.mjs` sinh.
- Bản `read-excel-file` giữ nguyên (dependabot #226 chờ hàng này gộp); ô lỗi và ô gộp đọc thẳng từ XML của trang.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-11:
  - Ngoài-1: Thả tệp thứ hai khi tệp lớn thứ nhất còn đang đọc thì màn có thể hiện lại tệp thứ nhất; cái hiện trên màn vẫn là cái được nhập.
  - Ngoài-4: Phép kiểm khuôn thiết kế của màn nhiều bước xanh mà không xét tệp nào của màn Nạp tệp, nên màn đi lệch khuôn về sau sẽ không bị báo.
  - Ngoài-5: Khối «Đọc từ tệp» được miễn khỏi khuôn màn nhiều bước, nên về sau các màn nhiều bước có thể lệch nhau về cách trình bày.
  - Ngoài-6: Phép thử giữ ô lỗi công thức ở cột ghi chú chưa chắc đỏ nếu ô lỗi sau này bị đưa nhầm thành chữ trong tin.
  - Ngoài-7: Phép thử tên trang của lần nhập chỉ kiểm lại chữ nó tự gửi, nên tên trang ghi sai về sau có thể không bị báo.
  - Ngoài-8: Tài liệu mô hình nghiệp vụ chưa nói lần nhập có thể mang tên nhiều trang nối nhau.
  - Ngoài-9: Còn sót trong mã một kiểu chọn trang đã bị loại; không ai thấy trên màn.
  - Ngoài-10: Kết quả chấm có thể không bị đánh dấu cũ khi khối «Đọc từ tệp» được sửa.
  - Ngoài-11: Ảnh bằng chứng của E6 có thể thiếu khi chấm trên bản đã đẩy nếu ảnh chưa vào kho.
  - Ngoài-17: Bài kiểm màn chưa đỏ được nếu bước «Tiếp» không chuyển sang Ghép cột.
  - Ngoài-18: Bài kiểm màn chưa chứng minh đổi trang xoá lựa chọn ghép cột cũ.
  - Ngoài-19: Bài kiểm màn có thể bỏ sót ca hai dòng cùng mang huy hiệu Dòng tiêu đề.
  - Ngoài-20: Bài kiểm màn chưa xác nhận mọi dòng khác đều có nút «Lấy làm tiêu đề».
