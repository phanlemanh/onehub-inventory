# NT-D · Tệp này nói về đâu, và máy bổ sung trường tệp không có — thiết kế

> Bản nháp 2026-12-22, phần dữ liệu và luật. Phần màn (mục «Màn») chờ bản mẫu chủ kho chốt 09/12 (G-0912-37), đang ở máy
> MacBook; tới 02:45Z ngày 22/12 chưa có thì vẽ mới từ BC1–BC6 và ghi rõ trên thẻ là bản vẽ mới. Đọc trên main `d2639df8a`.

## Câu giao

Đầu chủ chốt một lần «Tệp này nói về đâu?» mà máy đã đoán sẵn, và thấy trường chuẩn tệp không có đã được máy bổ sung: ô
trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất sửa.

## Hiện trạng quyết định thiết kế

- Danh mục thấp tầng chưa có căn: ba tệp trong `db/danh-muc/` chỉ có tên dự án, `rows` rỗng. Vậy hôm nay mã căn thấp tầng
  không nói được dự án; máy đoán được từ tên tệp, tên trang, dòng phía trên tiêu đề và vùng làm việc. Căn hộ cao tầng thì
  mã căn đoán được dự án. Chốt dự án chưa làm căn thấp tầng nào khớp ngay; nó làm căn mang đúng dự án và khớp được khi danh
  mục có căn (`TT3`).
- Mỗi sàn chỉ có một căn chờ khớp còn dùng cho mỗi mã (`company_pending_units_one_live`, migration 010), không kể dự án. Hai
  dự án trong một tệp cùng có mã `A1-01` hôm nay sẽ dính vào một căn.
- `CompanyWorkArea.propertyType` chỉ có `Residential`, `Land`. Hàng 3i và DT-7 chờ loại hình của từng căn
  (`propertySubType`), nên hai giá trị ấy không đủ.
- Giá trị danh mục được mượn lúc đọc (`effectiveAttributes`), không chép vào tin.

## Phương án

**1. Bối cảnh.** `ImportRun.contexts` là danh sách `ImportContext`: dự án, phân khu, loại hàng, đơn vị giá, kèm tầm áp. NT-F
đã chốt ba tầm: cả tệp, một trang, một cột. Hàng này cần thêm tầm thứ tư, một nhóm dòng, cho dòng tiêu đề nhóm (`BC3`).
Xét từng trường, tầm hẹp thắng: dòng → nhóm dòng → cột → trang → tệp. Danh sách ghim lúc mở lần nhập và vào `table_hash`,
vì mỗi lượt ghi chỉ đọc lát 200 dòng của nó: dòng nhóm ở lượt trước phải còn hiệu lực ở lượt sau.

**2. Đoán.** Một hàm thuần nhận các bằng chứng và trả về đoán kèm lý do. Thứ tự: mã căn khớp danh mục của một dự án → tên dự án
trong tên tệp, tên trang hay dòng phía trên tiêu đề → vùng làm việc khi sàn chỉ có một. Hai bằng chứng trái nhau thì để
trống và nói vì sao; không chọn đại. Người bấm «Tiếp» là chốt. Để trống vẫn nạp được như hôm nay.

**3. Dòng nhóm.** Dòng dưới tiêu đề có đúng một ô mang chữ (tính cả ô gộp), chữ ấy không đọc được là mã căn, và cột mã căn trống
→ bối cảnh của các dòng dưới tới dòng nhóm kế. Nó không thành căn và không tính vào số căn; chữ của nó giữ nguyên ở bản ghi
lần nhập. Chữ không khớp dự án, phân khu hay loại hình nào thì hỏi, không đoán.

**4. Dự án của căn.** Căn chờ khớp mới tạo kèm dự án và phân khu của bối cảnh. Căn chờ khớp đã có mà chưa có dự án thì nhận dự
án (`onlyWithout`). Căn đã có dự án khác thì dòng ấy mang dấu «cần người»: không đổi dự án và không gộp hai căn. Nới khoá duy
nhất theo dự án chạm mọi lối tra mã, nên để ngoài hàng này.

**5. Ba luật bổ sung.** Nguồn dùng được: bối cảnh đã chốt, danh mục, chính tệp. Câu của lộ trình thắng hai cách viết khác ở bản
phạm vi và NT-F; vùng làm việc chỉ vào qua bối cảnh người đã chốt.

| Ô | Máy làm gì | Dấu | Nhãn nguồn |
|---|---|---|---|
| Trống, bối cảnh có giá trị | Điền, xoá được | đã sửa giúp | Máy bổ sung |
| Trống, danh mục có giá trị | Không chép; hiện giá trị mượn như hôm nay | giữ | Theo danh mục |
| Sàn đã ghi, trùng nguồn | Giữ | giữ | Nhập từ tệp |
| Sàn đã ghi, trái nguồn | Giữ chữ của sàn, đề xuất sửa | cần người | Nhập từ tệp |

Không chép giá trị danh mục, vì chép là đóng băng: danh mục sửa sau này thì tin không theo. Thứ hạng nguồn: máy bổ sung <
nhập từ tệp < sàn gõ.

**6. Đơn vị giá.** Bối cảnh nói cách đọc số trần trong cột giá: tỷ, triệu hay đồng. «Triệu/m²» thì ô giá mang dấu «cần
người», máy không tự nhân với diện tích, cùng tinh thần `GT4` «không tự chia».

**7. Vùng làm việc.** Bảng `company_work_areas`, khoá sàn, cách ly theo dòng, qua một cửa `withCompany`. Ghi khi lần nhập xong;
hoàn tác lần nhập thì gỡ dòng mà chính lần ấy tạo ra.

## Dữ liệu — migration 066

- `import_runs.contexts jsonb`, cùng thuộc tính `ImportRun.contexts`. Phép đo `on1` của `nap-tep-khai-niem-moi` thôi đòi nó vắng.
- `company_work_areas` với luật theo dòng như migration 061, một ca A/B trong `db/tests/cach-ly.sql`.
- `Supplemented` trong ràng buộc của cột nguồn mà hàng này ghi (`property_sub_type_source`), không mở sẵn các cột khác.
- Chữ phân khu trên căn chờ khớp, vì hôm nay không cột nào giữ.
- Chạm luật theo dòng nên chạy trọn `tests/db`.

## Câu dự kiến ở Cổng Phạm vi

1. **Mười thuộc tính NT-F để lại** (số tầng, hoàn thiện, vị trí lô, loại hình thấp tầng, bốn cột nguồn, ngày và giá hợp đồng):
   khuyến nghị tách thành hàng riêng. Chúng không thuộc BC1–BC6, và hai hàng đứng trên NT-D trong lộ trình (NT-J, 3i) không
   nhắc tới. NT-Q chưa có trong lộ trình ở #396 nên chưa kiểm được.
2. **Ô máy bổ sung hiện trên Bảng hàng thế nào**: lộ trình để dành cho cổng này. Trình bằng ảnh từng lối.
3. **Loại hàng của vùng làm việc**: khuyến nghị giữ theo loại hình của căn, thay vì chỉ nhà ở hay đất. Đổi ontology.

## Ngoài phạm vi

- Gửi bối cảnh vào lời gọi AI (NT-J).
- Ba cột Loại hình, Tầng, Hướng trên Bảng hàng (3i).
- Hai căn chờ khớp cùng mã ở hai dự án.
- Tự tính giá từ đơn giá mỗi m².

## Màn

Chờ bản mẫu. Chỗ đặt đã rõ: bước «Chọn tệp» của `import-wizard.tsx`, ngay dưới khối đọc từ tệp (`read-from-file.tsx`).

## Phụ thuộc

Viết mã trên bản đã có `nap-tep-co-khong-giu-chu` của dãy A, vì cùng sửa `src/modules/imports/store.ts`.
