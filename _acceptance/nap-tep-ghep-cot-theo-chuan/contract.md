---
schema_version: 1
feature: Nạp tệp ghép cột theo chuẩn — hỏi theo thứ sản phẩm cần biết, máy đoán cột theo giá trị, cột lạ tự thành trường riêng, nhớ nghĩa của màu tô
slug: nap-tep-ghep-cot-theo-chuan
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui]
screens: [nhap-tep]
status: draft
design_doc: docs/superpowers/specs/2026-12-11-nap-tep-ghep-cot-theo-chuan-design.md
---

# Acceptance Contract: nap-tep-ghep-cot-theo-chuan

## Context

Hàng lộ trình NT-B (đợt `nap-tep-1`, mã GH1–GH6, và HD4 dời từ NT-A theo lời chủ kho 10/12). Sau NT-A máy đọc đúng trang và
dòng tiêu đề của tệp thật, nhưng bước Ghép cột vẫn chỉ nhận ra 3 trên 19 cột và bày 16 câu «Tên cột lạ». Chủ kho chọn lối C
của mẫu bấm được («Chốt như mẫu», 09/12) và nhận hai chỗ sót («Nhận cả hai»): một thứ ở nhiều cột, và lần sau sàn đổi vài cột.
Hàng này đổi bước Ghép cột sang hỏi theo thứ sản phẩm cần biết, cho máy đoán cột theo giá trị, cho cột lạ tự thành trường
riêng, và đọc màu tô, gạch ngang, dòng ẩn. Không dùng AI.

Source input: `_acceptance/nap-tep-ghep-cot-theo-chuan/opportunity.md` (hàng NT-B của `docs/plan/lo-trinh.json`; bản phạm vi
`docs/plan/pham-vi-nap-tep-1.md`; mẫu bấm được của chủ kho, Artifact «Nạp tệp — mẫu bấm được (09/12)»).

## Criteria

- AC-1: Given Đầu chủ ở bước Ghép cột với một tệp đã đọc, When bước hiện, Then bảng có bốn cột «Sản phẩm cần biết · Lấy từ cột · Ví dụ trong tệp · Máy đoán thế nào», mỗi dòng là một trường chuẩn có cột (cộng «Mã căn» và «Giá bán» luôn có), ví dụ là ba giá trị khác nhau đầu tiên của cột, dấu là «Máy sửa» kèm nguồn (từ điển, đọc giá trị, mẫu nhập, trang khác, ghép) hay «Cần người» (dòng vàng, nút trả lời một chạm); dưới bảng có ba dòng gập «N thông tin khác tệp không có», «N cột giữ làm trường riêng của sàn», «N cột hồ sơ chủ nhà · N cột số thứ tự — không nhập ở bước này»; đổi cột ở một dòng thì cột cũ về nhóm trường riêng.
- AC-2: Given một cột mà tên không ra trường nào, When máy đọc giá trị của cột, Then máy đoán theo luật viết trước — phần đầu của mã căn cùng dòng (phân khu, dãy), giá, trường chọn sẵn mà từ điển giá trị chung nhận ra phần lớn ô, ngày, có/không, chọn một (không quá 30 giá trị khác nhau, có lặp), số, chữ — với dấu «Máy sửa · đọc giá trị»; hai trường chuẩn ngang điểm thì thành một dòng «Cần người» kèm lựa chọn máy khuyên; cột đã ra trường chuẩn theo tên không bị cột đoán theo giá trị giành mất.
- AC-3: Given tệp có hai trang cùng dạng (cùng số cột, ít nhất nửa số cột còn lại trùng tên cùng vị trí) mà trang đang chọn có cột tên hỏng (rỗng, chỉ là số, tên máy đặt), When máy dựng bước Ghép cột, Then cột hỏng mang tên ở cùng vị trí của trang kia, dấu «tên lấy từ trang <tên trang>», và được ghép như cột mang tên ấy; trang không cùng dạng thì không lấy tên. (cross-layer)
- AC-4: Given tệp có cột không ra trường chuẩn nào, When người Áp, Then mỗi cột ấy thành một trường riêng của sàn tên theo cột, kiểu máy đoán (chữ, số, ngày, chọn một với các lựa chọn là giá trị của cột, có/không), và giá trị của từng dòng nằm trong trường ấy; tính cả trường đang dùng của sàn không quá 20 trường và không trường chọn một nào quá 30 lựa chọn; cột vượt trần giữ chữ gốc ở mọi ô với lý do «vượt trần trường riêng» và màn nói «N cột vượt trần 20 trường riêng — giữ chữ gốc». (cross-layer)
- AC-5: Given tệp không có cột mã căn mà có ba cột toà, tầng, căn, When máy dựng bước Ghép cột, Then dòng «Mã căn» nói «ghép từ <toà> · <tầng> · <căn>», ví dụ là mã đã ghép, và sau Áp mỗi tin gắn với căn của mã ghép (căn chờ khớp khi danh mục chưa có); ghép chỉ nhận khi đúng một khuôn mã của danh mục đọc lại ra đúng ba phần ở mọi dòng thử, không thì dòng «Mã căn» thành «Cần người». (cross-layer)
- AC-6: Given sàn đã nhập một tệp và máy đã học mẫu nhập, When sàn nạp tệp cùng dạng mà đổi tên hai cột và thêm một cột, Then các cột còn trùng tên dùng lựa chọn cũ với dấu «Máy sửa · mẫu nhập», không thành câu hỏi, chỉ cột đổi tên và cột mới đi luật đoán; nạp lại đúng tệp đã nhập thì bước Ghép cột không có dòng vàng nào. (cross-layer)
- AC-7: Given tệp có cột tên chủ nhà, số điện thoại, «Xác nhận chủ nhà», «Ngân hàng» và một cột số thứ tự (không tên, giá trị 1, 2, 3…), When bước Ghép cột hiện, Then các cột luật chủ nhà của hàng 11 nhận ra (tên có chữ chủ nhà, SĐT, điện thoại — gồm «Xác nhận chủ nhà» theo Hỏi-4) và cột số thứ tự nằm trong dòng gập «không nhập ở bước này», không thành câu hỏi, không chặn Áp, sau Áp không tin nào mang giá trị của chúng; «Ngân hàng» thành trường riêng như mọi cột lạ; máy chủ từ chối lời Áp đưa cột chủ nhà vào trường nào. (cross-layer)
- AC-8: Given tệp .xlsx có dòng tô màu nền (ô mã căn hay ô có chữ đầu tiên), dòng mọi ô gạch ngang, và dòng ẩn, When người tới bước Giá trị và mã, Then nhóm «Màu tô trong tệp» có mỗi dấu một dòng (ô màu hay chữ «Gạch ngang», «Dòng ẩn» · số dòng) với ô chọn nghĩa — «Không mang nghĩa» (mặc định), một trạng thái tin, hay «Ghi thành nhãn: <chữ>»; sau Áp tin của dòng mang dấu nhận đúng nghĩa đã chọn (ô trạng thái tin có chữ thì chữ thắng), và nạp lại tệp cùng dạng thì nghĩa được dùng lại không hỏi. (cross-layer)
- AC-9: Given bộ tệp thử có đáp án theo hình dạng tệp thật (dữ liệu `[Tên]`, `0900 000 0xx`), When máy dựng bước Ghép cột cho từng tệp, Then đạt ngưỡng đã ký ở Cổng Phạm vi: tỉ lệ cột ghép đúng đáp án, số cột máy tự quyết sai (không qua câu hỏi), số câu ở bước Ghép cột lần đầu và lần nạp lại; tệp tên cột chuẩn sạch ghép y như hôm nay.
- AC-10: Given mỗi tệp của bộ tệp thử đi qua cửa xem trước thật của máy chủ với lựa chọn máy đề xuất (câu hỏi trả theo đáp án), When máy chủ trả bảng, Then mọi ô có chữ của vùng dữ liệu hoặc thành giá trị của tin (trường chuẩn hay trường riêng) hoặc được giữ chữ gốc với một lý do — trừ đúng các ô của cột chủ nhà và cột số thứ tự. (cross-layer)

## Vai × Màn

Hàng này không đổi vai nào vào màn nào: bước Ghép cột và nhóm «Màu tô trong tệp» nằm trong màn Nạp tệp, mở cho đúng những vai có
`importListings` như hôm nay. Trường riêng tạo lúc Áp đi đường «Trường riêng: <tên cột>» đã có của hàng 11.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — trả lời dòng vàng, đổi cột, chọn nghĩa của màu | chặn — không có mục Nạp tệp | được — trả lời dòng vàng, đổi cột, chọn nghĩa của màu | chặn — không có mục Nạp tệp |

## Coverage

- Trục nguồn nghĩa của cột: mẫu nhập trọn · mẫu nhập một phần · nhãn của sàn · nhãn chuẩn · từ điển tên cột · tên lấy từ trang khác · đọc giá trị · ghép ba cột · không ra (trường riêng) · chủ nhà · số thứ tự [thước CE: ma trận của E1] → AC-1, AC-2, AC-3, AC-5, AC-6, AC-7.
- Trục loại giá trị: phần đầu mã căn · giá · từ điển giá trị chung · ngày · có/không · chọn một ≤30 · chọn một >30 · số · chữ · cột rỗng [thước CE: ma trận của E1] → AC-2, AC-4.
- Trục tranh chấp: hai cột cùng ra một trường · cột theo tên và cột theo giá trị cùng trường · hai trường ngang điểm [thước CE: ma trận của E1] → AC-2.
- Trục trần: 0 trường riêng sẵn · 18 sẵn + 3 cột lạ · 20 sẵn · cột 31 giá trị [thước CE: E1, E4] → AC-4.
- Trục dấu dòng: màu nền ô mã căn · màu ở ô khác · gạch ngang trọn dòng · gạch một ô · dòng ẩn · .csv [thước CE: E1, E5] → AC-8.
- Trục cách ghi màu: rgb · màu theme kèm tint · màu indexed [thước CE: E1, E5; tệp dựng bằng fflate theo đặc tả, chưa đi vòng qua trình ghi thật — xem gap-probe] → AC-8.
- Trục lớp: hàm thuần (trình duyệt) · màn (jsdom) · máy chủ xem trước và Áp (Postgres của dãy) · trình duyệt thật 1024 và 1440 [thước CE: E1–E8] → mọi AC.
- Trục lần nhập: lần đầu · lần hai đúng tệp · lần hai đổi vài cột [thước CE: E3, E4] → AC-6, AC-9.
- Trục tương thích: mọi tệp thử của hàng 11 và NT-A ghép ra như trước khi tên cột đã ra [thước CE: bài cũ `tests/nhap-excel-*.test.ts*`, `tests/nhap-tep-*.test.ts*`] → AC-9.

## Đường đo

- Thước: tỉ lệ cột ghép đúng, số cột máy quyết sai, số câu lần đầu và lần sau · số từ: bộ tệp thử có đáp án `tests/fixtures/nhap-excel/ghep-cot/` + `dap-an.json` · bảo đảm bởi: AC-9
- Thước: không ô nào mất · số từ: cùng bộ tệp qua cửa xem trước của máy chủ · bảo đảm bởi: AC-10
- Thước: chủ kho nạp tệp thật trên bản thử và trả lời không quá số câu của ngưỡng ở bước Ghép cột · số từ: phiên nạp thử của chủ kho (không vào kho — tệp có dữ liệu người) · bảo đảm bởi: AC-1, AC-9

## Out of scope

- Khối «Tệp này nói về đâu?» (bối cảnh dự án) và «Tệp không có, máy bổ sung theo chuẩn» của mẫu — hàng NT-D (BC).
- Gộp biến thể viết, tách ô nhiều nghĩa, ngày và số kiểu Việt ở bước Giá trị và mã — hàng NT-C (GT).
- AI đề xuất cột và giá trị — hàng NT-E; dòng mà mẫu gắn nhãn AI ở hàng này thành «Cần người» hay trường riêng.
- Trường chuẩn mới (ngày nhận hàng, phân khu và dãy của tin) — NT-F và danh mục thấp tầng NT-G; hàng này lưu vào trường riêng (Hỏi-2).
- Hoàn tác lần nhập không xoá trường riêng lần nhập đã tạo — Quản trị sàn bỏ ở Cài đặt.
- Màu chữ (không phải màu nền), viền, định dạng số — không phải dấu.

## Notes

- Một migration mới: cột `row_marks` (jsonb) của bảng mẫu nhập, nhớ nghĩa của dấu dòng (chỉ khi Hỏi-1 gồm HD4).
- Không đổi `ontology/` khái niệm: chữ mới là chữ của màn ở `src/modules/imports/ui/copy.ts`; mục ImportTemplate trong wiki ghi thêm khớp một phần và nghĩa dấu dòng.
- Trùng tệp với việc khác: `ontology/labels.yaml` và `src/generated/labels.ts` (PR #288, #268) — hàng này không định chạm, chạm thì chỉ thêm dòng; `tests/e2e-db/nhap-excel.spec.ts` (PR #263) — thêm ca cuối tệp; `docs/plan/lo-trinh.json` (PR #288) — chỉ chuyển mã HD4.
