# Thiết kế: ngăn gọi hỏi trước khi bỏ chữ (NQ-A)

## Cách làm

1. **Hỏi trước khi bỏ.** `call-result.tsx` dùng `useLeaveAsk` của `record-panel.tsx`, chính hộp hỏi của hồ sơ căn, vẽ bên
   trong ngăn với nền riêng (`nested`). Mọi lối rời đi qua một hàm `leave(go)`. Câu chữ lấy từ `FRAME_COPY.discard`.
   Không dùng `useRecordAsk`: mở từ đáy hồ sơ căn thì nó mượn hộp của hồ sơ, nằm ngoài ngăn, dễ bị ngăn che và coi cú bấm
   là bấm ra ngoài.
2. **«Đã gõ» là gì.** Giá mới hay giá chốt khác rỗng, hoặc ngày chốt khác ngày lúc mở. Máy chủ từ chối vì vai thì coi như
   không còn gì để giữ, đúng ngoại lệ của `leave-unsaved-asks`. Đang lưu thì đóng ngay, như `FormDialog`: chữ đã được gửi
   đi nên câu «chưa được lưu» sẽ sai. Hộp hỏi che nút «Lưu», nên không có lần lưu nào bắt đầu khi hộp đang mở.
3. **Phím tắt.** Khi hộp đang hỏi, bộ nghe phím của ngăn bỏ qua mọi phím.
4. **Lưu.** `disabled` chỉ còn `busy`. Chưa chọn thì dùng câu `no-outcome`, ô giá trống dùng câu `price` của
   `call-mode-copy.ts`. Dòng báo mang `role="alert"`.

   | Thiếu gì | Câu báo | Con trỏ |
   |---|---|---|
   | chưa chọn kết quả | Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu. | ở nút «Lưu» |
   | «Đã cọc / bán», chưa chọn lối | Chọn một trong ba (phím 1–3). | ở nút «Lưu» |
   | giá mới trống | Cần giá mới để ghi «Hạ giá». | ô giá mới |
   | giá mới không đọc được | Chưa hiểu «…» — gõ như 4,65 tỷ hoặc 950 triệu. | ô giá mới |
   | giá chốt trống hoặc không đọc được | Cần giá chốt để ghi. | ô giá chốt |
   | ngày chốt trống | Cần ngày bán để ghi. (chữ «Ngày bán» là nhãn của ô ấy trong bảng nhãn) | ô ngày chốt |

5. **Ngày.** `contacts-grid.tsx` gọi `formatDate` thay `toLocaleDateString`.
6. **Sổ màn.** Hai trạng thái `goi-bo-thay-doi` và `goi-con-thieu` của màn Hôm nay chưa có trong sổ. Thêm chúng vào
   `design/screens/today.yaml` cùng lúc viết mã (`design/screens.yaml` là tệp máy vẽ từ đó).
7. **Bài canh.** `tests/ap-0312/nut-gui.test.tsx` thêm hai nút của ngăn (6 thành 8). Bài mới
   `tests/ngan-goi-hoi-truoc-khi-bo.test.tsx` và `tests/e2e/ngan-goi-hoi-truoc-khi-bo.spec.ts`, viết đỏ trước.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->
### 1. Luồng

- Suôn sẻ: Hôm nay → «Ghi cuộc gọi» → chọn kết quả, gõ giá → «Lưu» → ngăn đóng, căn rời danh sách.
- Biên: gõ rồi lỡ đóng → «Bỏ thay đổi?» → «Ở lại» về ô đang gõ, hoặc «Bỏ thay đổi» đóng ngăn.
- Lỗi & quay lại: bấm «Lưu» khi còn thiếu → câu báo dưới các lựa chọn → chọn hay gõ tiếp thì câu báo mất.

### 2. Kiểm kê màn

| Màn | MỘT việc của màn | Vào từ / ra tới |
|---|---|---|
| Today (today) | Gọi các căn tới hạn và ghi kết quả | thanh bên / ngăn kết quả rồi về danh sách |
| Inventory (inventory) | Đọc và sửa một căn trong hồ sơ | dòng của lưới / ngăn kết quả ở màn hẹp rồi về hồ sơ |
| Contact (contacts) | Đọc hồ sơ một liên hệ | dòng của lưới / về lưới |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->
| Trạng thái | Màn | Hiển thị gì | Người làm gì tiếp |
|---|---|---|---|
| ST-today-goi-bo-thay-doi | today | «Bỏ thay đổi?» · «Chữ bạn vừa gõ chưa được lưu; bỏ thì mất, ở lại thì còn nguyên.» | «Ở lại» hay «Bỏ thay đổi» |
| ST-today-goi-con-thieu | today | «Chọn kết quả cuộc gọi (H, G, B hay K) rồi lưu.» | chọn một kết quả |
| ST-inventory-ho-so-bo-thay-doi | inventory | cùng hộp, nằm trên ngăn; hồ sơ căn còn phía dưới | «Ở lại» hay «Bỏ thay đổi» |
| ST-inventory-loading | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-empty | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-error | inventory | không đổi trong hàng này | như hôm nay |
| ST-inventory-no-results | inventory | không đổi trong hàng này | như hôm nay |
<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Esc ở ngăn thì hỏi; Esc ở hộp hỏi là «Ở lại». Nút có tiêu điểm đầu tiên của hộp là «Ở lại».
- «Ở lại» trả con trỏ về ô nhập cuối cùng.

### 5. Xuất xứ component

| Component | Nấc (dùng / ghép / mở rộng / tạo) | Vì sao (1 dòng) |
|---|---|---|
| Hộp «Bỏ thay đổi?» của hồ sơ căn | dùng | cùng việc, cùng chữ |
| Ngăn kéo `BottomSheet` | dùng | giữ nguyên, không thêm thiết lập |
| Hàm viết ngày chung | dùng | lưới đã dùng |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: một-cột-cuộn
Căn cứ: ngăn giữ nguyên bố cục đang có; hàng chỉ thêm câu hỏi và câu báo, không có khuôn nào để chọn lại.

### 7. Thẻ việc

| Trường | Giá trị |
|---|---|
| Ai dùng | Đầu chủ |
| Việc chính | Ghi kết quả cuộc gọi với chủ nhà mà không mất chữ đã gõ |
| Tần suất | mỗi ngày nhiều lần |
| Số bản ghi | một |
| Thiết bị | cả hai |
<!-- UX-SPEC-TEMPLATE>>> -->
