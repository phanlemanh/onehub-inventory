---
schema_version: 1
feature: Danh mục dùng chung có dãy và căn thấp tầng nạp từ tệp thật; Bảng hàng lọc theo phân khu và dãy; căn chờ thấp tầng khớp vào danh mục bằng một lần bấm
slug: thap-tang-danh-muc-bang-hang
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: []
status: implemented
approved_by: Phan Le Manh
approved_at: 2026-12-10
design_doc: _acceptance/thap-tang-danh-muc-bang-hang/design.md
---

# Acceptance Contract: thap-tang-danh-muc-bang-hang

## Context

NT-G của lộ trình (TT1–TT3, quyết định 0076). Hôm nay danh mục chỉ có căn hộ trong toà, nên ba việc chưa làm được:

- nạp danh mục của một dự án thấp tầng thật;
- lọc Bảng hàng theo dãy;
- khớp một căn chờ mã `LK1-05` vào danh mục.

Dãy lưu như một toà dưới phân khu, theo định nghĩa của NT-F. Căn thấp tầng không có tầng, không có trục, loại
`Townhouse` hoặc `Single Family Residence`. Mã gốc của căn là `<dự án>/<dãy-số>`. Mọi cột ấy đã có từ migration 007, nên
hàng không có migration.

Danh mục vào bằng lệnh nạp mới `db/scripts/nap-danh-muc.ts`. Lệnh đọc một tệp theo khuôn nguồn danh mục v1
(`docs/contracts/catalog-source/`) và ghi bằng `catalogLoadStatements` của `src/modules/catalog/load-sql.ts`.

Bảng đối chiếu năm điều kiện `bat_khi` của lộ trình: `design.md` mục «Điều kiện của lộ trình và chỗ giao».

## Criteria

- AC-1: Given một tệp khuôn nguồn danh mục v1 có một dự án, hai phân khu, ba dãy và chín căn thấp tầng không có tầng
  (liền kề, shophouse, song lập, đơn lập, lô đất), When chủ kho chạy lệnh nạp trên cơ sở dữ liệu, Then:
  - danh mục có đúng ba dãy, mỗi dãy dưới đúng phân khu của nó;
  - có đúng chín căn, `floor` và `stack` trống, `property_sub_type` đúng loại của tệp;
  - mỗi căn có một mã gốc `<dự án>/<dãy-số>`;
  - lệnh thoát 0 và in số nút, số dãy, số căn, số mã gốc đã thêm.
- AC-2: Given cùng tệp ấy đã nạp một lần, When chủ kho chạy lệnh nạp lần nữa, Then:
  - không bảng danh mục nào thêm dòng;
  - lệnh thoát 0 và in số thêm bằng 0.
- AC-3: Given bảy tệp hỏng, mỗi tệp một lớp lỗi:
  - thiếu trường bắt buộc;
  - tầng sai mẫu;
  - toà trỏ tới nút không có;
  - căn trỏ tới toà không có;
  - khoá sai mẫu;
  - mục trùng khoá với dòng đã có trong danh mục mà khác giá trị;
  - mục mang trạng thái khác `active`.

  When chủ kho chạy lệnh nạp trên từng tệp, Then:
  - lệnh thoát khác 0 và nêu chỉ số mục cùng trường lỗi, hay khoá của mục trùng;
  - không bảng danh mục nào thêm dòng, kể cả các mục đúng trong cùng tệp.
- AC-4: Given danh mục mẫu căn hộ đã có, When lệnh nạp chạy tệp thấp tầng của AC-1, Then mọi dòng căn hộ, toà, trục và mã
  gốc đã có trước đó giữ nguyên, so từng cột.
- AC-5 (theo Hỏi-2): Given một sàn có tin trên căn thấp tầng của hai phân khu, When người xem mở Bảng hàng, Then:
  - cột thứ hai hiện dự án, dưới nó hai phân khu, dưới mỗi phân khu các dãy có tin;
  - bấm một phân khu thì lưới chỉ còn tin của các dãy trong phân khu ấy;
  - bấm một dãy thì lưới chỉ còn tin của dãy ấy;
  - ô lọc Toà liệt kê tên các dãy;
  - đúng ở cả bốn khổ màn.
- AC-6 (cross-layer) (theo Hỏi-1): Given sàn nhập qua `/api/v1/imports` một căn mã `LK1-05` khi danh mục chưa có căn
  ấy, When danh mục được nạp có căn `LK1-05` rồi người của sàn bấm «Khớp với danh mục», Then:
  - trước lần bấm, căn chờ vẫn chờ;
  - sau lần bấm, căn chờ khớp đúng căn danh mục ấy;
  - sàn không nhập lại tệp nào;
  - Bảng hàng xếp tin của căn ấy dưới dự án và phân khu của căn danh mục.
- AC-7: Given danh mục thấp tầng đã nạp, When sàn bấm «Khớp với danh mục», Then:
  - căn chờ mã `lk1-05 ` (chữ thường, có khoảng trắng hai đầu) khớp như `LK1-05`;
  - căn chờ mang mã có ở hai dự án vẫn chờ;
  - căn chờ mang mã không có trong danh mục vẫn chờ.
- AC-8: Given hai sàn đã có tin, căn chờ và mã riêng, When lệnh nạp chạy tệp của AC-1, Then số dòng của mọi bảng có
  `company_id` không đổi. Lệnh chỉ ghi các bảng dùng chung của danh mục.
- AC-9 (theo Hỏi-3): Given tệp danh mục thật của một dự án thấp tầng do chủ kho đưa, ngoài kho, When lệnh nạp chạy trên
  một cơ sở dữ liệu thử dùng một lần, Then:
  - lệnh thoát 0;
  - số dãy và số căn in ra bằng số của tệp khuôn v1, và bằng số dãy, số căn của nguồn gốc mà chủ kho nêu;
  - chạy lại thì in số thêm bằng 0;
  - tệp và nội dung căn không vào kho, nhật ký hay bằng chứng; bằng chứng chỉ ghi các con số.

## Coverage

Quét bằng morphological-scan, bốn trục: lô nạp · mã căn của sàn · bề mặt · loại căn. Bảng ô và nhãn Core / Later / Never
ở `design.md` mục «Không gian phủ».

| Trục | Giá trị | AC |
|---|---|---|
| Lô nạp | mới · nạp lại · sai khuôn · trỏ hỏng | AC-1 · AC-2 · AC-3 · AC-3 |
| Lô nạp | mục trùng khoá mà khác giá trị · mục mang trạng thái merged/split/retired | AC-3 · AC-3 (lệnh từ chối, không sửa dòng có sẵn) |
| Mã căn của sàn | trùng · khác chữ hoa hay khoảng trắng · có ở hai dự án · không có | AC-6 · AC-7 · AC-7 · AC-7 |
| Mã căn của sàn | khác số 0 đầu (`LK1-5`) | Later: sàn thêm mã riêng |
| Bề mặt | bảng danh mục · lệnh nạp · cây cột hai và ô lọc Toà · nút Khớp · dữ liệu của sàn | AC-1 · AC-1–AC-3, AC-9 · AC-5 · AC-6 · AC-8 |
| Loại căn | căn hộ đang có · `Townhouse` · `Single Family Residence` · `Unimproved Land` | AC-4 · AC-1 · AC-1 · AC-1 |
| Chân ngành | `[NGÀNH: RESO Data Dictionary 2.1]` BuildingName, PropertySubType, ComplexName | AC-1 |
| Chân ngành | cấp «dãy» dưới phân khu | `[GIẢ ĐỊNH: chưa có chuẩn ngành đúng loại]`: lượt tìm sản phẩm quản lý bảng hàng có lọc theo dãy không ra tên nào; sản phẩm cận kề (Sapo) chỉ lọc theo khu vực và loại hình |

## Out of scope

- Bốn thuộc tính thấp tầng của NT-F (số tầng, hoàn thiện, vị trí lô, loại thấp tầng), luật `low-rise-type-sub-type`,
  migration 033 và phần mở rộng của khuôn nguồn danh mục. Theo Hỏi-4, các phần này sang hàng kế sau #268.
- Tự khớp căn chờ ngay trong lệnh nạp. Theo Hỏi-1, khớp bằng nút «Khớp với danh mục» có sẵn.
- Đổi tiêu đề cột «Toà» khi dòng là dãy. Sàn chọn nhãn «Dãy» qua nhãn khác mà NT-F thêm.
- Nạp danh mục lên staging hay production. Đó là bước riêng sau khi gộp, theo lời chủ kho.
- Dữ liệu mẫu MAU có thấp tầng (theo Hỏi-2).
- Khuôn đọc mã dạng dãy-số, và chuẩn hoá số 0 đầu.
- Cập nhật dòng danh mục đã có khi tệp nguồn đổi (lệnh nạp chỉ thêm và từ chối mục khác dòng có sẵn).
- Đường đẩy danh mục từ OneHub Invest, và nửa «khớp khi nhập» của Hỏi-4 hàng 7e.

## Vai × Màn

Không màn nào đổi mã, và không vai nào đổi quyền (`screens: []`). Bảng hàng vẽ cây và lọc theo phân khu, dãy bằng mã sẵn có:
hàng này chỉ thêm dữ liệu vào danh mục dùng chung qua lệnh nạp, chạy bằng tay dưới vai chủ bảng (Hỏi-5). Nút «Khớp với danh
mục» giữ nguyên quyền của hành động `matchPendingUnits` trong `ontology/actions.yaml`.

## Notes

- Lời giao của G (G-1012-38, G-1012-39, U-9, U-1012-26): vùng, tệp được duyệt và hai chỗ lệch với lộ trình đã ghi ở sổ
  quyết định.
- AC-6 đo phần Bảng hàng (dự án, phân khu của căn chờ đã khớp) dựa trên hàng `can-cho-khop-muon-du-an` của dãy C. Hàng
  ấy phải vào main trước lượt chấm S4.
- Lệnh nạp mới nối Postgres bằng vai chủ bảng nên khớp dấu hiệu của SP-1 (Hỏi-5): Cổng Bằng chứng sẽ có một câu SP-1
  cho chủ kho, AC-8 là phép giữ.
- Không có migration nào trong hàng này nếu chủ kho theo Hỏi-4. Số 033 giữ cho hàng kế.
