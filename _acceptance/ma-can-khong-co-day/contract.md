---
schema_version: 1
feature: Đầu chủ nạp danh mục và tìm căn của dự án thấp tầng không có cấp dãy, có mã căn ngoài khuôn dãy-số, và mỗi căn ấy vào đúng dự án, mở được như căn thấp tầng có dãy
slug: ma-can-khong-co-day
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, config]
screens: [inventory, company-layer]
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-22
design_doc: _acceptance/ma-can-khong-co-day/design.md
---

# Acceptance Contract: ma-can-khong-co-day

## Context

Hàng DT-9 của lộ trình, mốc «Đưa hàng vào» 25/12. Danh mục chung bắt mỗi căn có dãy và tệp danh mục chỉ nhận mã dãy-số, nên
dự án thấp tầng không chia dãy không nạp được, và căn chờ khớp của nó không khớp. Hợp đồng viết theo khuyến nghị của bốn câu
hỏi trên thẻ; câu trả lời khác thì sửa đúng tiêu chí ghi ở Notes.

Source input: `docs/plan/lo-trinh.json` hàng DT-9 · `opportunity.md` · bản nháp của Mac Studio 22/12.

Dữ liệu mẫu mang nhãn [MAU], mã dạng `MauThoiDai-LK-9M-101`; không dùng mã, giá hay tên thật của sàn nào.

## Criteria

- AC-1: Given tệp danh mục có căn không dãy, căn có phân khu lẫn không phân khu, When chạy lệnh nạp danh mục, Then mỗi căn
  vào danh mục đúng dự án, đúng phân khu, dãy trống, số căn và loại nhà đúng tệp, mã gốc giữ nguyên chữ; số dãy của danh mục
  không tăng; nạp lần hai không thêm dòng nào. Tệp nói khác về dãy của căn đã có thì căn giữ nguyên và lệnh nêu căn ấy.
- AC-2: Given tệp sai (số căn không phải phần cuối của mã, mã trùng kể cả chỉ khác hoa thường, mã trùng một căn có dãy, phân
  khu lạ, mã có «/», cột ngoài khuôn), When chạy lệnh nạp, Then lệnh từ chối cả tệp trước khi nối cơ sở dữ liệu, nêu chỗ và
  lý do. Given căn đã có mà tệp sau chỉ viết khác hoa thường, When nạp, Then không sinh căn thứ hai. Given khoá căn đã thuộc một dự án khác, When nạp, Then lệnh từ chối cả lần nạp và nêu hai dự án. Danh mục không
  đổi ở mọi ca.
- AC-3: Given bảng danh mục sau migration, When ghi thẳng một căn hộ không toà, một căn chỉ có một trong hai cột dãy, một căn
  không dãy có trục, một căn không dãy trỏ dự án không có, hay một căn không dãy trỏ phân khu của dự án khác, Then cơ sở dữ
  liệu từ chối từng ca; mọi căn có trước migration giữ nguyên từng giá trị.
- AC-4: Given cùng một mã trọn ở hai dự án, When tra kèm dự án, Then ra đúng căn của dự án ấy, dù gõ chữ thường, có khoảng
  trắng quanh gạch hay gạch dài; When tra không kèm dự án, Then không ra căn nào và nói cần dự án, kể cả khi mã ấy cũng là một
  căn hộ của dự án khác. (cross-layer)
- AC-5: Given bảng ca mã căn hộ và mã dãy-số đang có, không trùng mã căn không dãy nào, When tra, Then từng mã ra đúng kết cục cũ; `LK-101` và `LK9M-101` là căn
  không dãy của một dự án thì tra trong dự án ấy ra đúng căn.
- AC-6: Given căn chờ khớp của sàn mang mã ngoài khuôn và đã có dự án, When gán dự án, nạp tệp có mã ấy, hay sau một lần nạp
  danh mục, Then căn tự khớp khi danh mục có đúng một căn trong dự án ấy, kể cả mã trông giống căn hộ của dự án khác; căn chưa
  có dự án vẫn chờ; dòng nạp mang mã có ở cả căn hộ lẫn căn không dãy thì hỏi người, không tự gắn; sàn khác không đổi dòng
  nào. (cross-layer)
- AC-7: Given Bảng hàng có căn không dãy ở hai phân khu, ở một phân khu có cả dãy, và ở một dự án không phân khu, When Đầu chủ
  mở từng nơi trên cây, lọc và nhóm theo Toà, Then mỗi nơi mở ra đúng căn của nơi ấy và mục ấy sáng lên; căn không có toà nằm
  ở nhóm mang tên phân khu, không có thì tên dự án; hai dự án có phân khu cùng tên là hai nhóm; căn không biết dự án ở nhóm
  «Chưa ghi»; căn chờ khớp đã có dự án mà chưa ghi toà theo cùng cách nhóm ấy. Địa chỉ của nơi đã lưu trước hàng này mở ra
  đúng nơi cũ. (cross-layer)
- AC-8: Given một căn không dãy, When Đầu chủ gõ mã trọn hay số trần ở ô tìm rồi mở hồ sơ, Then hồ sơ có đủ trường của căn
  thấp tầng, không dòng Dãy, thẻ so giá nói căn không thuộc dãy nào; tóm tắt lần nạp và nhật ký gọi căn bằng mã; tin báo sai
  căn không có dòng Toà trống. (cross-layer)
- AC-9: Given một căn không dãy, When Đầu chủ mở «Gửi cho khách» rồi chép hay gửi, và khách đọc phần nhận được, Then không có mã căn, không có
  chữ rỗng hay gạch thừa ở chỗ toà. (cross-layer)
- AC-10: Given hai sàn và các vai, When chạy bộ kiểm cách ly và trọn bộ bài cơ sở dữ liệu, Then xanh; vai API vẫn không ghi
  được danh mục; bài cũ của căn hộ và căn có dãy xanh mà không sửa kỳ vọng nào.

## Vai × Màn

Hàng này không đổi quyền của vai nào; khối ghi ai gặp phần đổi. Màn nạp tệp giữ nguyên hình: câu hỏi khi mã không rõ đã có sẵn.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — cây, nhóm, tìm, hồ sơ của căn không dãy (AC-7, AC-8); phần gửi cho khách (AC-9) | được — xem và gửi cho khách như Đầu chủ (AC-7…9) | được — như Đầu chủ | được — xem như Đầu chủ (AC-7, AC-8) |
| company-layer | được — gán dự án thì căn chờ không dãy tự khớp (AC-6) | được — chỉ xem danh sách căn chờ | được — như Đầu chủ (AC-6) | được — như Đầu chủ (AC-6) |

## Coverage

Quét bằng `morphological-scan`, khuôn entity-feature trên thực thể Unit:

- Trục A — hình dạng mã: dãy-số | nhiều phần | hai phần giống dãy-số mà không có dãy | giống mã căn hộ | gõ khác hoa thường,
  khoảng trắng, gạch dài [thước CE: bảng khuôn ở mục 1 của thiết kế; `UNIT_CODE_FORMS`, `LOW_RISE_CODE`]
- Trục B — chỗ đứng: có phân khu | phân khu có cả dãy | không phân khu [thước CE: hai loại nút của `catalog_nodes`]
- Trục C — đường vào: tệp danh mục | gán dự án | nạp tệp | sau lần nạp danh mục [thước CE: các chỗ gọi `resolveUnitCode`]
- Trục D — chỗ đọc: lưới | cây | nhóm | tìm | hồ sơ | so giá | đoán loại hình | tóm tắt nạp, nhật ký | tin báo sai | phần
  chép và gửi cho khách [thước CE: grep `building_key|building_name|buildingName` trên `src`, 22/12]
- Core: A × C (AC-1, 2, 4, 5, 6), B × D (AC-7, 8, 9), ràng buộc bảng (AC-3), không đổi cái cũ và cách ly (AC-10).
- Later: OOS-1 tới OOS-6. Never: dãy giả trong danh mục; khuôn đọc mã đoán từ hình dạng chữ.

## Đường đo

- Thước: câu «đạt `bat_khi` chưa» · số từ: kết quả E1–E15 trên commit của lượt chấm. Từng vế:
  - đọc mã ngoài khuôn, mã dãy-số như cũ → AC-4, AC-5;
  - nạp danh mục không bịa dãy → AC-1, AC-2, AC-3;
  - căn chờ khớp được → AC-6;
  - tìm và mở bằng mã đầy đủ → AC-7, AC-8;
  - căn hộ và căn có dãy không đổi, cách ly xanh → AC-10.

## Out of scope

- OOS-1: tạo tệp danh mục thật của dự án nào.
- OOS-2: coi dãy có gạch (`A-LK01-05`) hay số trên ba chữ số (`LK05-1234`) là dãy; các căn ấy nạp được như căn không dãy.
- OOS-3: so giá theo phân khu cho căn không dãy.
- OOS-4: tệp danh mục mang tên đường, kích thước lô.
- OOS-5: chuyển một căn đã nạp từ không dãy sang có dãy.
- OOS-6: thêm căn bằng cách chỉ vị trí (DT-6).

## Notes

- Nhánh theo câu trả lời:
  - Hỏi-1 lối khác (dãy mặc định): AC-1 bỏ vế «số dãy không tăng», AC-3 bỏ, AC-7 đổi theo mục «Không có dãy»; `bat_khi` của lộ
    trình phải sửa vì đang ghi «không bịa ra cấp dãy».
  - Hỏi-2 lối khác (đường ở phân khu): thêm cột đường cho phân khu, thêm một tiêu chí; đổi ontology `Complex`.
  - Hỏi-3 lối khác (một nhóm chung): AC-7 đổi vế nhóm, bỏ phần sửa lưới chung.
  - Hỏi-4 có danh sách thật: dùng để đối chiếu khuôn mã trước khi dựng; danh sách không vào kho công khai.
- Hàng này không đưa căn thật nào vào danh mục: lập và nạp tệp thật là việc riêng, chờ nguồn chủ kho duyệt.
- Mã đã nạp thì hàng này không có đường đổi; nạp sai khuôn mã thì mỗi căn thật thành hai căn danh mục.
- Kho chưa có trang khách; AC-9 đo phần chép và gửi đang có, dùng cùng cửa dữ liệu công khai.
- Đổi ontology: `Unit.buildingKey` và `Unit.buildingName` hết bắt buộc, thêm luật `unit-without-row`.
- E9 và E10 đo trên dữ liệu mẫu; chưa có danh mục thật để thử.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Ghi chú trong thay đổi cơ sở dữ liệu trỏ tới trang quyết định 0092 chưa có trong kho; người bảo trì chưa đọc được lý do mỗi sàn chỉ chạy một lượt khớp căn tại một thời điểm.
  - Ngoài-2: Khi sàn đang bận khớp căn, người thêm căn, sửa hồ sơ, khớp hay gán dự án có thể chờ lâu rồi nhận câu báo máy chủ lỗi, không biết chỉ cần bấm lại sau.
  - Ngoài-3: Khi sàn đặt mã riêng cho căn không dãy, tóm tắt lần nạp và nhật ký có thể gọi căn bằng mã khác mã trên Bảng hàng.
  - Ngoài-4: Một phần bài kiểm nhóm của căn chờ khớp dùng dữ liệu mà hệ thống thật không tạo ra, nên chưa chứng tỏ chắc người dùng thấy đúng nhóm.
  - Ngoài-5: Phép kiểm chống việc căn không dãy biến mất khỏi kết quả chỉ bắt được một cách viết truy vấn.
  - Ngoài-6: Bài kiểm phần gửi khách trên cơ sở dữ liệu chỉ soát mã căn, chưa soát số căn; số căn mới soát ở một căn mẫu.
  - Ngoài-7: Một ca phá thử của gợi ý tìm kiếm chưa chứng minh chắc bài đỏ đúng vì lỗi dấu ngăn thừa.
