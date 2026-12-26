# Review findings — phi-va-truong-rieng-khong-de-len-nhau (round 3)

## Trong hợp đồng

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): bài quét cửa sửa của E9 bỏ qua im lặng một tệp route viết `export * from`** — `tests/cua-sua-so-ban.test.ts:80` · low · AC: AC-8
  Chú thích dòng 75 tuyên «Every writing method a route file exports, however it is written», và AC-8 hứa cửa mới không khai thì bài đỏ. Dòng 80 đòi `n.exportClause && ts.isNamedExports(...)`, mà `export * from "./x"` không có exportClause. Đã chạy nguyên hàm `writes`: `export * from "./x";` trả `[]`, còn `export { PUT } from "./x"` trả `["PUT"]`. Một route như vậy không sinh cửa nào, và `doorsOf` không báo DO-HONG vì các route khác vẫn có cửa, nên bài xanh. Năm mẫu ở dòng 153-159 là danh sách điểm-case thiếu đúng dạng này. Chiều đỏ «thêm một phần mới» (dòng 171-182) cũng chỉ thử ở PATCH, không thử ở POST/ADD. Hiện chưa có route nào trong src/app/api dùng `export *`.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật mới «Phí môi giới đã gỡ được vào lại dưới đúng mã cũ» chỉ có trong mã, chưa có ở ontology và wiki**
  Người dùng thấy gì: Người dùng chưa thấy gì khác. Rủi ro là tài liệu nghiệp vụ vẫn nói mã khoản không dùng lại, nên người sửa sau có thể bỏ ngoại lệ này và làm máy tính lúc gọi hiện sai mức phí.
  Căn cứ: Hiện không sai và không mất dữ liệu; chỉ thiếu vài dòng tài liệu, bổ sung rẻ, nên ghi lại là hạn chế đã biết để không quên.
  file: `src/modules/company-config/fee-store.ts`
  severity: medium
  Đề xuất: known-limits

- **Trạng thái xung đột mới của màn company-layer không được khai trong sổ màn**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Danh mục trạng thái của màn Tuỳ chỉnh sàn còn thiếu trạng thái báo người khác vừa sửa.
  Căn cứ: Chỉ là bản mô tả nội bộ thiếu một dòng, không đụng dữ liệu hay màn thật, bổ sung sau rất rẻ.
  file: `design/screens/company-layer.yaml`
  severity: low
  Đề xuất: known-limits

- **ConflictNote là bản viết tay thứ ba của cùng khối câu báo xung đột, chép lại chữ hai nút và không dùng TouchTarget**
  Người dùng thấy gì: Hôm nay người dùng thấy câu báo và hai nút như màn khách. Về sau nếu đổi chữ hay cách bấm ở một nơi mà quên nơi khác, các màn có thể lệch nhau.
  Căn cứ: Không gây mất dữ liệu hay sai hành vi hiện tại; gộp thành một khối chung đụng nhiều màn nên để làm riêng khi có dịp.
  file: `src/modules/company-config/ui/conflict-note.tsx`
  severity: low
  Đề xuất: known-limits

- **E4 chạy thêm fee-part.test.tsx và một chiều đỏ mà `expected` của E4 không nêu**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng. Hồ sơ nghiệm thu không ghi rõ phép kiểm nào đang giữ lời hứa về nút «Giữ bản của tôi» với Phí môi giới, nên sau này có thể bị gỡ mà không ai để ý.
  Căn cứ: Phép kiểm vẫn đang chạy và đang đo; sửa lời mô tả trong hồ sơ đã qua vòng chấm tốn công hơn lợi ích.
  file: `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **Hộp «Sửa» trường riêng báo «Đã lưu <tên cũ>» khi người khác vừa đổi tên trường, dù tên đó không được gửi và không còn đúng**
  Người dùng thấy gì: Khi người khác vừa đổi tên một trường, bạn sửa danh sách lựa chọn rồi lưu thì màn báo «Đã lưu» kèm tên cũ, trong khi bảng hiện tên mới. Dữ liệu vẫn đúng.
  Căn cứ: Chỉ câu xác nhận nêu sai tên, không mất hay lộ dữ liệu, bảng đọc lại ngay tên đúng, và chỉ xảy ra khi hai người sửa cùng một trường.
  file: `src/modules/company-config/ui/layer-dialogs.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP, thiếu ma trận): ca «hurried» của E7 chỉ đòi near > 0 gộp cho cả 15 tổ hợp, và đếm cả tổ hợp giữ Enter vốn không chạm điểm nào**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi. Phép kiểm việc bấm vội không làm mất câu báo xung đột chỉ chắc chắn đo được một phần các kiểu bấm và cỡ màn, nên một lỗi về sau ở phần còn lại có thể lọt.
  Căn cứ: Đây là độ phủ của phép kiểm chứ không phải lỗi đã thấy trên sản phẩm; ghi lại để biết mức bảo đảm thật khi ký.
  file: `tests/e2e-db/phi-truong-khong-de.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 + 4 (tuyên quét LỚP «mọi điều mong đợi», không có đối chứng dương): bai-cu.mjs của E8 chỉ đọc câu `expect(...)`, nên đổi điều mong đợi viết bằng `if … throw` thì vẫn báo 0 missing**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng ngay. Lời khẳng định rằng các bài kiểm cũ không bị nới lỏng chưa bao được mọi kiểu viết điều mong đợi, nên người ký không nên coi đó là bảo đảm trọn vẹn.
  Căn cứ: Không liên quan dữ liệu người dùng và chưa chỉ ra bài cũ nào đã bị nới; hạn chế này cần được biết khi ký hơn là mở việc mới.
  file: `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/bai-cu.mjs`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «chuỗi có mặt» trong khi lời hứa là QUAN HỆ): E7 chỉ đòi câu báo có một chuỗi HH:MM, không so với lúc lưu thật**
  Người dùng thấy gì: Chưa thấy giờ hiển thị sai. Nhưng nếu sau này câu báo người khác vừa sửa Thuế phí nêu sai giờ lưu trong cùng ngày, phép kiểm hiện tại không phát hiện.
  Căn cứ: Giờ trong câu báo chỉ để tham khảo, sai cũng không mất dữ liệu, người dùng xem lại được trong lịch sử mức.
  file: `tests/e2e-db/phi-truong-khong-de.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): thân gửi trong bài Postgres được gõ tay, trái với lời đầu tệp «never typed here»**
  Người dùng thấy gì: Chưa thấy người dùng gặp lỗi. Nếu sau này màn đổi cách gửi dữ liệu, phép kiểm việc bấm lại không bị báo nhầm có thể vẫn đạt dù người dùng thật đã gặp lỗi.
  Căn cứ: Đây là độ chắc của phép kiểm, không phải lỗi hiện có; hậu quả nếu xảy ra là một câu báo nhầm, không mất dữ liệu.
  file: `tests/db/phi-truong-khong-de.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Luật mới «Phí môi giới bị gỡ được vào lại dưới đúng mã cũ» chỉ có trong mã, chưa có ở ontology và wiki (r2)**
  Người dùng thấy gì: Người dùng hôm nay không thấy gì khác. Tài liệu mô tả nghiệp vụ vẫn nói khoản đã gỡ không bao giờ dùng lại, nên người sửa sau có thể bỏ ngoại lệ của «Phí môi giới» và máy tính lúc gọi hiện sai mức.
  Căn cứ: Trùng Ngoài-1, câu chữ của vòng hai. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `src/modules/company-config/fee-store.ts`
  severity: medium
  Đề xuất: wont-fix

- **E4 chạy thêm fee-part.test.tsx và một chiều đỏ mới mà `expected` của E4 không nêu (r2)**
  Người dùng thấy gì: Người dùng không gặp gì. Bản ghi cách kiểm chưa nói rằng có một phép kiểm cũng đang giữ hành vi «Giữ bản của tôi» với «Phí môi giới», nên sau này có thể bị gỡ mà không ai nhận ra.
  Căn cứ: Trùng Ngoài-4, câu chữ của vòng hai. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/evals.yaml`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): ca «hurried» của E7 chạy 3 kiểu tay × 5 độ cao × 4 khổ, nhưng chỉ kiểu «lệch 10 điểm ảnh» ở khổ 360 là có thể đỏ (r2)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng, nhưng phép kiểm chống bấm nhầm nút trong câu báo khi bấm «Lưu» vội hẹp hơn lời mô tả: phần lớn cỡ màn và kiểu chạm chưa thật sự được thử.
  Căn cứ: Trùng Ngoài-6, câu chữ của vòng hai. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `tests/e2e-db/phi-truong-khong-de.spec.ts`
  severity: medium
  Đề xuất: wont-fix

- **Trạng thái «conflict» mới của màn company-layer không được khai trong sổ màn (r1)**
  Người dùng thấy gì: Người dùng không thấy khác gì: câu báo người khác vừa sửa vẫn hiện. Chỉ sổ mô tả màn hình của đội làm còn thiếu trạng thái này, nên người làm sau có thể tưởng màn chưa có nó.
  Căn cứ: Trùng Ngoài-2, câu chữ của vòng một. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `design/screens/company-layer.yaml`
  severity: low
  Đề xuất: wont-fix

- **ConflictNote là bản viết tay thứ ba của cùng một khối câu báo xung đột, chữ hai nút cũng bị chép lại (r1)**
  Người dùng thấy gì: Câu báo người khác vừa sửa ở màn Tuỳ chỉnh sàn và ở màn khách được làm riêng, nên cách nó cư xử không hoàn toàn giống nhau, ví dụ chỉ ở Tuỳ chỉnh sàn nó mới tự cuộn vào tầm nhìn. Sau này đổi chữ hay cách chạy ở một nơi thì nơi kia có thể lệch.
  Căn cứ: Trùng Ngoài-3, câu chữ của vòng một. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `src/modules/company-config/ui/conflict-note.tsx`
  severity: low
  Đề xuất: wont-fix

- **«Giữ bản của tôi» đưa Phí môi giới vào lại dưới mã mới, làm ô «Phí môi giới %» của máy tính lúc gọi sai số và gõ không có tác dụng, không báo gì (r1)**
  Người dùng thấy gì: Nếu một quản trị bỏ Phí môi giới còn người kia bấm «Giữ bản của tôi» rồi lưu, máy tính lúc gọi của mọi môi giới trong sàn hiện 1% dù mức đang áp khác, và sửa ô ấy không làm đổi số tiền. Không có câu báo nào.
  Căn cứ: Đã sửa sau vòng một (commit f3f5023a2): Phí môi giới vào lại giữ mã cũ. E1 và E4 đo lại lúc 15:03 đều đạt, và có chiều đỏ riêng cho việc này. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất new-contract.)
  file: `src/modules/company-config/ui/fee-part.tsx`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 5 (tuyên quét LỚP, không đếm đủ phần tử): E8 hứa «đúng số ca như trước hàng» nhưng không phép nào đếm số ca đã chạy (r1)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng ngay. Phép kiểm các bài cũ có thể vẫn báo đạt dù một phần bài đã bị tắt không chạy, nên lỗi ở phần đó có thể lọt qua mà không ai biết.
  Căn cứ: Đã sửa sau vòng một: E8 đếm ít nhất 94 ca Postgres và 22 ca màn, tự thử trước rằng nó thấy khi thiếu một ca. E8 đạt ở vòng hai. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `_acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/chay.sh`
  severity: medium
  Đề xuất: wont-fix

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc): ca «bam-lai» gửi thân gõ tay, không rút từ hàm dựng gói của màn (r1)**
  Người dùng thấy gì: Hôm nay bấm «Lưu» lại sau khi mất mạng vẫn đúng. Nếu sau này màn đổi cách gửi, người dùng có thể bị báo «người khác vừa sửa» về chính lần lưu của mình mà bài kiểm không phát hiện.
  Căn cứ: Trùng Ngoài-9, câu chữ của vòng một. (Dãy A chú thích 26/12; bộ công cụ chép lại từ vòng trước và đề xuất known-limits.)
  file: `tests/db/phi-truong-khong-de.db.test.ts`
  severity: low
  Đề xuất: wont-fix

⚠ Cụm ngoài vùng phủ: 3/10 lỗi rơi vào file không bộ đo nào phủ (design/screens/company-layer.yaml, _acceptance/phi-va-truong-rieng-khong-de-len-nhau/evals.yaml, _acceptance/phi-va-truong-rieng-khong-de-len-nhau/rang/bai-cu.mjs) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
