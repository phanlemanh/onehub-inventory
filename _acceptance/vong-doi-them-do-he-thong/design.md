# Thiết kế — vong-doi-them-do-he-thong (hàng 1x)

## Bối cảnh

Phép kiểm vòng đời của hàng 1t (`tools/coverage_matrix/lifecycle.py`) đòi mỗi thực thể một màn hiện có khối `vong_doi`
đủ bốn ô thêm · xem · sửa · gỡ. Mỗi ô là một trong ba dạng: `co` (một thao tác của bảng quyền, là nút trên màn), `hang`
(một hàng lộ trình sẽ làm), `khong` (không ai làm, trỏ dòng cổng có tên người ký). Hàng 19 thêm dạng thứ tư cho ô thêm và
gỡ: `qua_luu` — thứ được thêm hay bỏ trong một lần lưu cả bảng, dùng lại thao tác ở ô sửa của chính thực thể.

Hàng 19b «Lịch sử mức thuế phí» thêm `FeeScheduleVersion`: một mức mới chỉ sinh ra khi người Lưu thuế phí (thao tác
`setFeeSchedule` của `FeeItem`), và mức đã áp không bao giờ sửa hay xoá (chủ kho ký ở Cổng Phạm vi 19b,
`lich-su-muc-thue-phi#d-20261129T121623Z-48`). Không dạng ô nào nói được «hệ thống thêm nó trong lần lưu của thực thể
khác»: `co` đòi thao tác tạo của chính nó, `qua_luu` đòi thao tác sửa của chính nó. Nên 19b bỏ khối, và ghi chú trong
`ontology/entities/FeeScheduleVersion.yaml` nói vì sao.

## Lựa chọn

1. **Dạng ô mới, chỉ ở ô thêm:** `them: { luu_cua: <Thực thể>, ly_do: <lý do> }`. Dạng đứng một mình — không kèm
   `co`, `hang`, `khong`, `qua_luu`, `chan`; thiếu `ly_do` là đỏ; trỏ chính nó là đỏ. Ô xem, sửa, gỡ và ô riêng không
   nhận dạng này (sửa và gỡ đã có `khong` cho việc không ai làm).
2. **Cửa lưu (Hỏi-1, khuyến nghị):** thực thể được trỏ phải là thực thể của `ontology/entities/`, có khối `vong_doi`, và
   ô thêm hoặc ô sửa của nó là `co` một thao tác đang chạy (không `hang`) là nút ở ít nhất một màn hiện chính thực thể
   ấy (bảng nút hàng 9b). Thiếu vế nào thì ô thêm đỏ đúng một dòng: `<X>.them: luu_cua <Y> khong co cua luu tren man nao`.
   Nhận cả ô thêm để một thực thể sinh ra khi tạo thực thể cha cũng khai được; lối khác là chỉ ô sửa, như tiền lệ
   `qua_luu` của hàng 19.
3. **Khối của thực thể không màn nào kê vẫn được kiểm (Hỏi-2, khuyến nghị).** Hôm nay công cụ chỉ đọc khối của thực thể có trong `hien` của
   một màn. `FeeScheduleVersion` hiện ở phần «Các mức đã áp» của Thuế phí qua `FeeItem` (ghi chú 19b trong sổ màn),
   không màn nào kê nó. Từ hàng này, mọi thực thể đã khai `vong_doi` đều được kiểm; thực thể ấy không có màn nên không
   có nút: ô `co` ở thêm, sửa, gỡ hay ô riêng của nó đỏ như thường, ô xem không bị đòi nút (như hôm nay), và phép
   «vai mở màn thì xem được» không có màn nào để xét. Bảng `--json` ghi `man: []` cho thực thể ấy; `--report` in
   «màn: (không màn nào kê)». Lối khác: chỉ kiểm khối ấy khi nó có ô `luu_cua` — giá: khối khai sẵn cho thực thể chưa
   lên màn không ai đọc tới khi có màn. Giá của lối khuyên: dãy nào khai sẵn khối cho thực thể chưa lên màn sẽ đỏ ngay
   (hôm nay không thực thể nào như thế — kịch bản AC-5 chứng).
4. **Báo cáo:** `--report` thêm nhóm «## Thêm trong lần lưu của thực thể khác», mỗi ô một dòng
   `- <X>.them: lưu <Y> qua <thao tác cửa lưu> — <ly_do>`, cạnh nhóm «Qua lưu cả bảng» có sẵn.
5. **FeeScheduleVersion khai lại khối:**
   ```
   vong_doi:
     them: { luu_cua: FeeItem, ly_do: "A version is added by the system inside the one save of the whole fee schedule." }
     xem: { co: readFeeSchedule }
     sua: { khong: "...", duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48" }
     go: { khong: "...", duyet: "lich-su-muc-thue-phi#d-20261129T121623Z-48" }
   ```
   Ghi chú «carries no vong_doi block» bỏ đi.
6. **Các khối đang có không đổi:** không tệp mô hình nào khác đổi; bảng `--json` của công cụ mới và công cụ trên nhánh
   chính chạy trên cùng cây giống nhau, trừ đúng mục `FeeScheduleVersion` thêm vào.

## Lối đã loại

- Kê `FeeScheduleVersion` vào `hien` của màn Tuỳ chỉnh của sàn: sửa sổ màn — tệp ngoài vùng của hàng, tệp trục của đợt —
  và trái ghi chú 19b của chính sổ màn. Không cần: lựa chọn 3 đã làm khối được đọc.
- Cho `luu_cua` ở ô sửa, gỡ: thao tác người không làm được trông như có cửa.
- Nhận mọi thao tác của thực thể được trỏ làm cửa lưu: một nút xem hay gỡ cũng qua.

## Đo

Mọi ca nằm trong `tests/vong-doi-thao-tac.test.ts`, chạy công cụ trên bản sao không `.git` và ghim đúng dòng công cụ in
(theo khuôn hàng 1t). Phép «khối cũ không đổi» là kịch bản của hồ sơ `rang/khong-doi.sh`: lấy công cụ của gốc nhánh
(`git merge-base origin/main HEAD`) ra thư mục tạm, chạy cả hai bản `--json` trên cây hiện tại, so; rồi phá bản mới
(bỏ một thực thể khỏi bảng) để chứng kịch bản đỏ đúng câu.

Không màn, không dữ liệu, không migration. Không chạm luật sản phẩm nào (SP-1, SP-3, SP-4: dấu hiệu nằm ở `src/**`,
`db/**`; hàng không đổi tệp nào ở đó).
