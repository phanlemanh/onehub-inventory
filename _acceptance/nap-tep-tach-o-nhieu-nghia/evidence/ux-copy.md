# UX copy review — nap-tep-tach-o-nhieu-nghia

Soát chữ mới của bước «Giá trị và mã» (màn `nhap-tep`) bằng skill `design:ux-copy`, theo `design/language.md` và
`ontology/labels.yaml`. Ngày soát: 21/12/2026. Plug: `decision:plug-content` (ux-copy).

## What was read

- Chữ mới của `src/modules/imports/ui/copy.ts` so với `origin/main`: `alsoWritten` (hàng NT-C2, đã có trên nhánh) và mười
  một chữ của hàng NT-C3 — `splitTitle`, `splitHow`, `partTo`, `toNote`, `toProposal`, `depositCells`, `needsPerson`,
  `proposalAsk`, `proposalWhy`, `againstRow`, `acceptProposal`, `refuseProposal`, `againstCell`.
- Chỗ dùng chúng: `src/modules/imports/ui/value-questions.tsx`.
- Bốn ảnh: `evidence/tach-o-1440-sang.png`, `evidence/tach-o-1440-p2-sang.png`, `evidence/tach-o-1024-toi.png`,
  `evidence/tach-o-360-sang.png`.
- Luật: `design/language.md` §5 (viết hoa chữ đầu câu, nút là động từ + danh từ, không dấu chấm than, không emoji, gọi
  người dùng là «bạn»), nhãn đi qua `label()`, `tests/language.test.ts` phân biệt hoa thường.

## Findings

1. **Nút.** «Nhận đề xuất», «Bỏ đề xuất» đúng công thức động từ + danh từ, ngắn, nói đúng kết quả. Không đổi.
2. **Nhãn.** Hai giá trị trạng thái trong câu hỏi đề xuất đi qua `label("StatusWithdrawn")` và
   `label("WithdrawnSoldElsewhere")`, không viết cứng. «đã bán», «đã cọc» viết thường là chữ của tệp, không phải nhãn
   «Đã bán» (`StatusClosed`) hay «Đã cọc» (`OwnerCallDeposited`); câu nào cũng có «ghi» đi trước nên người đọc hiểu là
   chữ tệp ghi. Không đổi.
3. **Dấu «Cần người».** Cùng chữ với phần «đề xuất (cần người)» ở từng nhóm tách, nên người nối được dấu với phần ô đi
   vào đề xuất. Không đổi.
4. **Câu giải thích.** «Phần đọc được vào trường của cột, phần còn lại vào ghi chú; chữ báo đã bán chỉ thành đề xuất.» và
   «Máy không tự đổi. Chưa nhận thì các dòng giữ như tệp ghi.» nói đúng luật của AC-3 (máy không tự đổi trạng thái).
   Ở 1024 tối câu đầu xuống dòng gọn, không tràn. Không đổi.
5. **Dòng ngược chiều lặp đuôi câu** (`againstRow`). Bảy dòng ở ảnh 1440 đều kết bằng «— máy không chọn bên nào.»; ở
   1024 đuôi ấy làm năm dòng xuống hàng. Đọc được nhưng lặp. Gọn hơn thì đưa đuôi lên một câu dẫn của danh sách, việc ấy
   đổi cả `value-questions.tsx` chứ không chỉ chữ, và câu khớp nguyên văn ý «không tự chọn bên nào» của AC-3. Giữ, ghi để
   cân nhắc ở hàng sau.
6. **Ô trạng thái bị tranh** (`againstCell`). «Dòng này cũng ghi đã bán — máy không chọn bên nào.» đúng với AC-3, nhưng
   không nói khi Áp ô ấy ghi gì: theo `writtenValueOf` (`src/modules/imports/table.ts`) ô giữ chữ cột trạng thái đã ghi.
   Bản xem trước (bước 4) cho thấy giá trị sẽ ghi, nên không sai; thêm vế «giữ như cột ghi» là đổi nghĩa câu của hợp
   đồng, không phải sửa chữ. Giữ, ghi để G cân nhắc.
7. **Ngoài phạm vi hàng này.** Câu «Máy chưa hiểu chữ này — gõ cách viết đúng» (`UNKNOWN_WORD`, có từ `main`) đứng trên
   các nút trả lời theo nhóm của hàng NT-C2 (ảnh 1440: «2+1 PN», «Căn hộ > 2 tỷ», «Căn hộ / Nhà phố»), nơi không có ô để
   gõ. Chữ «gõ» sai với chỗ có nút. Sửa cần một câu riêng cho nhóm có nút và đổi `value-questions.tsx` (chỗ gọi
   `C.unreadWhy`), thuộc hàng NT-C2. Không đổi ở đây.
8. **360 và 414.** Màn chỉ hiện «Màn này dùng trên máy tính.» như trước; không có chữ mới. Không đổi.

## Changed / kept

- Đổi: không chữ nào. Không có chữ mới nào sai luật hay sai nghĩa.
- Giữ: toàn bộ chữ mới. Hai điểm có thể rõ hơn (mục 5, 6) và một điểm của hàng NT-C2 (mục 7) ghi lại ở trên, không sửa
  trong hàng này vì cần đổi mã giao diện hoặc đổi câu của hợp đồng.
