---
schema_version: 1
feature: Màn Nạp tệp — tệp quá nhiều dòng được báo ngay, màn không kẹt ở «Đang đọc tệp…»
slug: nhap-tep-qua-nhieu-dong
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: []
status: signed-off
design_doc: docs/superpowers/specs/2026-12-04-nhap-tep-qua-nhieu-dong-design.md
approved_by: Manh Phan
approved_at: 2026-12-04
---

# Acceptance Contract: nhap-tep-qua-nhieu-dong

## Context

Hàng lộ trình 11b. Màn Nạp tệp đọc tệp trong trình duyệt rồi mới đếm dòng; tệp khoảng 125.000 dòng trở lên làm trình
đọc ném `RangeError` trước chỗ đếm, và màn đứng mãi ở «Đang đọc tệp…» không câu nào nói gì. Mục Ngoài-17 của hàng 3h,
chủ kho chọn «mở hợp đồng mới» ngày 29/11/2026; Cổng Đáng chọn «làm» ngày 04/12/2026.

Source input: `_acceptance/nhap-tep-qua-nhieu-dong/opportunity.md` (hàng 11b của `docs/plan/lo-trinh.json`).

## Criteria

- AC-1: Given Đầu chủ ở bước Chọn tệp của Nạp tệp, When người chọn một tệp .csv dưới 10 MB có rất nhiều dòng ngắn (200.000 dòng; 5.000.000 dòng), Then màn thôi «Đang đọc tệp…», chỗ báo lỗi tệp hiện «Tệp có hơn 5.000 dòng. Tách tệp rồi nạp từng phần.» (role=alert) kèm «Chọn tệp khác», không còn bảng chờ, không lời gọi xem trước nào tới máy chủ, vẫn ở bước Chọn tệp.
- AC-2: Given Đầu chủ ở bước Chọn tệp, When người chọn một tệp .xlsx quá nhiều dòng (200.000 dòng; tệp gần 10 MB với 1.600.000 dòng), Then màn báo như AC-1 và không kẹt bận.
- AC-3: Given một tệp rất nhiều dòng, When máy đọc tệp, Then máy đếm trước khi đọc hết: tệp .csv không được tách quá dòng dữ liệu thứ 5.001; tệp .xlsx có hơn 50.000 dòng mang giá trị không được giao cho bộ đọc đầy đủ (`read-excel-file`) và bước đếm ngừng giải nén ngay sau khi vượt mốc ấy; tệp .xlsx từ 50.000 dòng trở xuống được bộ đọc đầy đủ đọc và đếm chính xác như hôm nay.
- AC-4: Given tệp .csv hay .xlsx có đúng 5.000 dòng dữ liệu (thêm dòng tiêu đề và dòng trống xen giữa), When người chọn tệp, Then tệp được đọc đủ 5.000 dòng như hôm nay; cùng tệp thêm một dòng dữ liệu thì báo quá nhiều dòng; tệp .xlsx có 3.000 dòng dữ liệu và 10.000 dòng chỉ mang định dạng không giá trị đọc đủ 3.000 dòng; tệp .xlsx 4.000 dòng dữ liệu và 2.000 dòng chỉ còn dấu cách đọc đủ 4.000 dòng; tệp .xlsx có trang dữ liệu 3.000 dòng và một trang phụ 200.000 dòng đọc đủ 3.000 dòng — không tệp nào bị báo.
- AC-5: Given bộ đọc tệp gặp một lỗi không lường trước (ném bất kỳ lỗi nào), When người chọn tệp, Then màn thôi «Đang đọc tệp…», chỗ báo lỗi tệp hiện «Không đọc được tệp này. Mở bằng Excel, lưu lại rồi chọn lại.» kèm «Chọn tệp khác», không còn bảng chờ.
- AC-6: Given màn đang báo quá nhiều dòng (AC-1, AC-2) hay không đọc được (AC-5), When người chọn một tệp đúng (`gon.xlsx`), Then câu báo biến mất, tệp được đọc và người đi tiếp tới các bước sau như thường.
- AC-7: Given tệp dưới giới hạn, When người chọn tệp, Then bảng đọc ra giống hệt hôm nay — bộ bài đọc tệp và bài màn Nạp tệp đã có vẫn xanh.

## Vai × Màn

Hợp đồng không khai màn sản phẩm: vòng chỉ sửa cách đọc tệp và hai trạng thái báo lỗi đã có của bước Chọn tệp trên màn
Nạp tệp (`nhap-tep`), không đổi họ, hướng, bố cục hay đường dẫn của màn. Vòng không đổi vai nào vào màn nào.

## Coverage

Bỏ quét không gian tiêu chí bằng công cụ: một chỗ đọc tệp, các trục kể đủ từ mã — dòng `descope` «bỏ coverage-scan»
trong `decisions.jsonl`. Trục kiểm: loại tệp {.csv · .xlsx} × số dòng dữ liệu {dưới giới hạn (AC-7) · đúng 5.000 ·
5.001 (AC-4) · rất nhiều dòng ngắn 200.000 · cỡ gần 10 MB (AC-1, AC-2)} × dòng không tính {dòng trống · dòng .xlsx chỉ
mang định dạng · dòng .xlsx chỉ còn dấu cách · trang phụ lớn (AC-4)} × lỗi bộ đọc {lỗi đã biết · lỗi không lường trước (AC-5)} × sau khi báo {chọn tệp đúng (AC-6)}.
Khổ {1024 · 1440} × {sáng · tối} cho trạng thái báo ở trình duyệt; 360 và 414 không có vì màn chỉ nói «dùng trên máy
tính» dưới 768 px. Ca 5.000.000 dòng .csv, ranh 5.000/5.001 và dòng chỉ mang định dạng chỉ đo ở lớp mã (E1) — dòng
`descope` trong sổ.

## Đường đo

- Ngưỡng SỐNG của ô cơ hội (tệp vượt giới hạn dòng, kể cả tệp rất nhiều dòng ngắn, được đếm trước khi đọc hết; màn báo
  «quá nhiều dòng» kèm giới hạn, không kẹt bận; tệp dưới giới hạn đọc như cũ): số từ E1 (trình đọc thật trên tệp sinh
  trong bài), E2 (màn jsdom) và E3 (Đầu chủ thật ở 1024 và 1440, câu báo hiện trong 5 giây) — đạt khi cả ba xanh; bảo
  đảm bởi AC-1, AC-2, AC-3, AC-4, AC-7. Không có đo trên người dùng thật: chưa sàn nào nạp tệp lớn như vậy.

## Out of scope

- Đọc tệp ở luồng nền để trang không đứng trong lúc đọc tệp dưới giới hạn mà lớn: việc khác.
- Chọn một tệp mới trong lúc tệp trước đang đọc: không đổi.
- Trang tính phụ rất lớn trong tệp .xlsx (trang không phải trang dữ liệu): bộ đọc đầy đủ vẫn đọc nó như hôm nay, chậm hơn
  một nhịp, không báo gì.
- Tệp .xlsx từ 5.001 tới 50.000 dòng được đọc trọn rồi mới báo quá nhiều dòng (dưới một giây theo đo).
- Đổi giới hạn 5.000 dòng hay 10 MB, hay câu báo: không đổi.
- Ô «Choose File» của trình duyệt — hàng VP13. Chỗ đặt màn Nạp tệp, đường dẫn, bố cục bước — phiên VP10-4.

## Notes

- Bước đếm sớm ở .xlsx không thấy chữ của ô, nên chỉ từ chối khi vượt 50.000 dòng mang giá trị; dưới mốc ấy bộ đọc đầy đủ
  đếm chính xác (sổ quyết định, dòng thay d-…-9).
- Câu báo khi bộ đọc gặp lỗi không lường trước: dùng lại câu «Không đọc được tệp này…» — Hỏi-1 duyệt theo khuyến nghị ở Cổng Phạm vi 2026-12-04.
- Ngoài-1 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Một tệp Excel hiếm gặp, có trang đầu chứa hơn 50.000 dòng toàn dấu cách và dữ liệu thật ở trang sau, sẽ bị báo nhầm là quá nhiều dòng. Người dùng thấy lỗi dù tệp hợp lệ. — `src/modules/imports/read-file.ts`
- Ngoài-3 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Phép thử về dòng chỉ có định dạng chưa chạm tới bước đếm sớm, nên nếu bước đó đếm nhầm các dòng này thì phép thử vẫn không báo đỏ. Tệp hợp lệ có nhiều dòng định dạng trống có thể bị từ chối nhầm mà không ai hay. — `tests/nhap-tep-qua-nhieu-dong.test.ts`
- Ngoài-4 (máy định tuyến 2026-12-04, đề xuất S4 known-limits): Phép thử trên trình duyệt cho tệp Excel quá lớn có thể vẫn xanh dù tệp Excel không được xử lý, vì màn hình đã sẵn ở trạng thái báo lỗi từ lần chọn tệp CSV trước. — `tests/e2e-db/nhap-excel.spec.ts`
- Known limits — chọn ở Cổng Bằng chứng 2026-12-05:
  - Ngoài-1: Tệp Excel có trang đầu hơn 50.000 dòng toàn dấu cách và dữ liệu thật ở trang sau bị báo nhầm là quá nhiều dòng; xoá trang thừa rồi chọn lại là đọc được.
  - Ngoài-2: Bộ thử chỉ dùng tệp Excel do máy tự viết, chưa có tệp do Excel hay Google Sheet thật lưu; bổ sung tệp thật vào bộ thử khi có.
  - Ngoài-3: Ca dòng chỉ mang định dạng nằm dưới mốc 50.000 dòng nên không chạm bước đếm sớm; bước ấy đếm nhầm các dòng này thì bộ thử không đỏ.
  - Ngoài-4: Ca trình duyệt cho tệp Excel quá lớn kiểm đúng trạng thái báo lỗi đã có từ lần chọn tệp CSV trước, nên chưa chứng tệp Excel đã được xử lý; lớp mã vẫn đo đường ấy.
