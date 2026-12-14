# Bước Ghép cột nói rõ cột nào bị chặn và vì sao

Hàng nối của NT-B, mã đợt GC-2, 13/12/2026. Hồ sơ: `_acceptance/ghep-cot-noi-ro-ly-do-chan/`.

## Vì sao

Ở bước Ghép cột, người nạp đổi cột cho một dòng thì cột cũ về nhóm «giữ làm trường riêng». Có ba lối dẫn tới đó: đổi cột ở
một dòng, bấm «Không phải», bấm «Giữ làm trường riêng». Máy chủ từ chối trường mới khi tên đã có chỗ khác dùng hay sàn đã
đủ 20 trường riêng. Lúc ấy màn vẫn ghi «Giữ nguyên», vẫn nói «Không còn câu nào», và tới bước Xem trước thì nút Áp bị chặn mà
không nói cột nào, vì sao. Chủ kho chọn mở hàng này để sửa, kèm hai chỗ cùng họ phát hiện ở lượt chấm NT-B.

## Gốc lỗi

1. Màn đặt tên trường riêng bằng đúng tên cột, không biết tên ấy còn trống không. Máy chủ mới biết.
2. Máy chủ trả «bị từ chối» mà không nói luật nào. Màn xếp cột vào nhóm theo nơi nó muốn tới, không theo dấu của nó.
3. Ba cột trùng tên: máy đặt tên cho cột đầu và cột thứ hai («… (tệp)»), cột thứ ba thành câu hỏi. Bấm giữ thì cột ấy lấy mất
   tên của cột khác, và câu hỏi chuyển sang cột khác. Bấm thêm lần nữa thì hai cột cùng một tên, cả hai bị chặn.
4. Cùng họ, tìm thấy khi dựng: hai cột trùng tên một trường riêng sàn đang dùng cũng bị chặn mà không có dòng nào nói.

## Các lối đã xét

| Lối                                 | Người nạp thấy gì                                                                  | Giá                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| A. Hỏi từng cột                     | Cột trùng tên thành dòng «Chặn» với nút «Giữ với tên «Giá chào (tệp)»» và «Bỏ cột» | Thêm một câu cho mỗi cột; ba cột trùng tên bị hỏi lần lượt          |
| **B. Máy tự đặt tên khác (khuyên)** | Không thêm câu nào; nhóm cột giữ lại ghi «lưu tên «Giá chào (tệp)»»                | Sàn có thêm trường tên «… (tệp)» nếu người nạp không để ý           |
| C. Chỉ hiện lý do, không có nút giữ | Dòng «Chặn» với một nút «Bỏ cột»                                                   | Mất cột giá cũ; trái lời đã ký «cột cũ về nhóm trường riêng» — loại |

Ca sàn đủ 20 trường là Hỏi-3: khuyên chỉ có «Bỏ cột». Lối kia là thêm nút «Giữ chữ gốc», như máy đang làm với cột chưa rõ vượt trần;
nó cần một lựa chọn mới ở cửa nhận tệp và ở mẫu nhập đã nhớ. Giá của lối khuyên: chữ của đúng cột ấy không vào hệ thống, trừ khi
Quản trị sàn bỏ bớt một trường ở Cài đặt rồi nạp lại. Đây là ngoại lệ của lời đã ký «cột cũ về nhóm trường riêng».

Cả A và B đều có dòng «Chặn» cho cột mà tên khác cũng không cứu được (sàn đã đủ 20 trường riêng) và cho cột bị trùng vì sàn
vừa thêm trường lúc đang nạp. Ảnh hai lối trên màn thật: `evidence/cong-pham-vi/`. Chọn A hay B là Hỏi-1 của Cổng Phạm vi.
Câu gập của cột chủ nhà đổi chữ là Hỏi-2.

## Cách dựng

- `src/modules/imports/mark.ts`: cột bị từ chối mang danh sách luật nó phạm (`problems`, lấy thẳng từ `checkFieldDraft`). Mỗi cột
  có tên đã bị dùng mang tên kế tiếp còn trống (`freeName`: «X (tệp)», «X (tệp 2)»…, cắt để vừa 40 ký tự); tên phát theo thứ tự cột
  nên hai cột không bao giờ nhận cùng một tên. Cột bị từ chối thôi kéo cột khác vào lỗi «hai cột một chỗ».
- `src/modules/imports/ui/column-mapping.tsx`: cột bị chặn vì trường riêng ra khỏi nhóm «giữ», vào khuôn dòng vàng đã có, kèm lý do
  riêng và nút xử; tính vào «Còn N câu». Nhóm giữ ghi tên sẽ lưu khi khác tên cột. Khi có cột vượt trần, dòng gập chỉ ghi câu ấy, bỏ
  gợi ý «tên lấy theo cột…»: hai câu một dòng làm trang tràn ngang ở 1024 (thấy khi chụp ca đủ 20 trường).
- `src/modules/imports/ui/import-wizard.tsx`: bấm Áp khi có cột bị chặn thì câu báo gọi tên cột.
- `src/modules/imports/ui/copy.ts`: «trường riêng», «chủ nhà», «sàn» lấy từ bảng nhãn; số 20 lấy từ hằng số luật.
- Không đổi: cửa `/api/v1/imports`, cơ sở dữ liệu, `ontology/`, luật chặn trường thứ 21.

<!-- <<<UX-SPEC-TEMPLATE -->

## Đặc tả UX

### 1. Luồng

- Suôn sẻ: Ghép cột → đổi cột của dòng Giá chào → cột cũ vào nhóm «giữ làm trường riêng», ghi «lưu tên «Giá chào (tệp)»» → Tiếp →
  Xem trước → Áp (điểm ra: Xong như hôm nay).
- Biên: ba cột trùng tên → bấm «Giữ làm trường riêng» một lần là xong; cột tên dài hơn 40 ký tự trùng phần đầu.
- Lỗi & quay lại: sàn đủ 20 trường riêng → dòng «Chặn» nói lý do, nút «Bỏ cột»; bỏ qua mà bấm Áp → câu báo gọi tên cột, nút
  «Còn N chỗ chặn» đưa về bước Ghép cột.

### 2. Kiểm kê màn

| Màn                     | MỘT việc của màn                                                  | Vào từ / ra tới                 |
| ----------------------- | ----------------------------------------------------------------- | ------------------------------- |
| ImportScreen (nhap-tep) | Đưa tệp hàng của sàn vào Bảng hàng, xem trước từng ô trước khi áp | Thanh bên «Nạp tệp» / Bảng hàng |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                 | Màn      | Hiển thị gì                                                                                                                                   | Người làm gì tiếp                                |
| -------------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| ST-nhap-tep-chua-chon      | nhap-tep | Không đổi: ô «Kéo tệp vào đây hoặc bấm để chọn»                                                                                               | Chọn tệp                                         |
| ST-nhap-tep-dang-doc       | nhap-tep | Không đổi: dòng đang đọc tệp                                                                                                                  | Chờ                                              |
| ST-nhap-tep-da-doc         | nhap-tep | Bước 2: cột giữ lại ghi «lưu tên «…»» khi tên khác tên cột; cột bị từ chối thành dòng «Chặn» với lý do và nút xử; «Còn N câu» tính cả dòng ấy | Bấm nút của dòng, hay Tiếp khi không còn câu nào |
| ST-nhap-tep-goi-y-gop      | nhap-tep | Không đổi: gợi ý gộp các trang cùng tiêu đề                                                                                                   | Gộp hay không                                    |
| ST-nhap-tep-trang-qua-tran | nhap-tep | Không đổi: trang hơn 5.000 dòng                                                                                                               | Tách tệp                                         |
| ST-nhap-tep-tep-loi        | nhap-tep | Không đổi: câu nói vì sao không đọc được tệp                                                                                                  | Chọn tệp khác                                    |
| ST-nhap-tep-o-loi          | nhap-tep | Bước 4: bấm Áp khi còn cột bị chặn → «Cột «Giá chào» chưa giữ được làm trường riêng — bạn về bước Ghép cột xem lý do và sửa trước khi áp.»    | Bấm «Còn N chỗ chặn» để về bước 2                |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Mỗi lựa chọn gọi máy chủ xem trước một lần như hôm nay; màn không tự quyết tên nào còn trống.
- Nút của dòng «Chặn» tới được bằng Tab, bấm bằng Enter hay Space.
- Khổ: 1024 và 1440 không chữ tràn khỏi ô, trang không cuộn ngang. Dưới 768 px màn vẫn nói dùng trên máy tính.

### 5. Xuất xứ component

| Component                          | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng)                             |
| ---------------------------------- | --------------------------------- | ------------------------------------------- |
| Badge (ReUI)                       | dùng                              | Dấu «Chặn», «Giữ nguyên» đã có của bảng     |
| Button (shadcn)                    | dùng                              | Hai nút xử của dòng, dòng gập               |
| Dòng «Cần người» của bảng ghép cột | dùng                              | Đã có ở NT-B cho cột chưa rõ và cột chủ nhà |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: wizard
Căn cứ: màn đã là khuôn luong-nhieu-buoc; hàng này chỉ thêm một loại dòng trong bước 2, không thêm bước — luồng hiển nhiên.

### 7. Thẻ việc

| Trường     | Giá trị                                           |
| ---------- | ------------------------------------------------- |
| Ai dùng    | Đầu chủ, Trưởng nhóm nhập cho Đầu chủ             |
| Việc chính | Đưa tệp hàng đang dùng vào Bảng hàng, ít câu nhất |
| Tần suất   | mỗi tuần                                          |
| Số bản ghi | hàng trăm trở lên                                 |
| Thiết bị   | máy tính                                          |

<!-- UX-SPEC-TEMPLATE>>> -->

## Đụng việc khác

- `tests/e2e-db/nhap-excel.spec.ts` (PR #263 đang sửa): hàng này không chạm; bài trình duyệt mới ở tệp riêng.
- `tests/nhap-tep-ghep-cot-man.test.tsx` dòng 178 ghim câu «4 cột hồ sơ chủ nhà · 1 cột số thứ tự». Câu đổi thành «… chủ nhà của
  căn …» nên dòng ghim đổi theo; phép so vẫn nguyên, không bớt.
- Hồ sơ `nhap-excel` và `nap-tep-ghep-cot-theo-chuan` đã ký sẽ hoá cũ vì chung tệp nguồn: ghim lại ở cuối hàng, xin lượt máy.
