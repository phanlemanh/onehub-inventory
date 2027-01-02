# Review findings: nap-tep-cot-la-cho-bam-giu, vòng 5

Commit chấm: `bb1bc0a25e5d82a49290f08cb620757a860480ff`. Tài liệu này để tham khảo, nằm ngoài hook.

## Trong hợp đồng

Không có mục nào.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Luật của ImportTemplate đổi nhưng ontology/entities/ImportTemplate.yaml và wiki/entities/import-template.md không được cập nhật (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Tài liệu mô tả việc sàn nhớ cách ghép cột chưa nói rằng cột chưa ai trả lời sẽ được đọc lại, và mẫu cũ có thể bị thay hay khôi phục.
  Căn cứ: Không mất hay lộ dữ liệu và bổ sung sau rẻ, nhưng nên ghi lại vì người làm sau đọc tài liệu có thể hiểu sai rằng mọi cột bị bỏ là do người bỏ.
  file: `src/modules/company-config/layer-types.ts`
  severity: medium
  Đề xuất: known-limits

- **personal-cell.ts đưa vào src các hàm không nơi nào của sản phẩm gọi, và lời đầu tệp nói sai điều sản phẩm đang làm (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người bảo trì sau này có thể tưởng số máy đã được chặn lúc ghi, trong khi giữ cột thì số vẫn vào.
  Căn cứ: Hành vi sản phẩm đúng như hạn chế đã ghi, sửa sau rẻ, nhưng cần ghi vết để việc che số máy sau này không bị coi là đã làm.
  file: `src/modules/imports/personal-cell.ts`
  severity: medium
  Đề xuất: known-limits

- **paths của E16 và E20 thiếu tệp mà lệnh đo phụ thuộc, nên bằng chứng cũ có thể được mang sang sau khi luật đổi (r5)**
  Người dùng thấy gì: Người dùng không thấy gì ngay. Về sau, nếu luật ghép cột đổi, vài phép kiểm có thể không được chạy lại và một lỗi có thể lọt qua.
  Căn cứ: Không ảnh hưởng dữ liệu hôm nay và bổ sung sau rẻ, nhưng nên ghi lại để lần sửa luật sau chạy lại đủ phép kiểm.
  file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
  severity: medium
  Đề xuất: known-limits

- **Thay đổi đẩy mark.ts và column-mapping.tsx qua trần 800 dòng; matchColumns dài 229 dòng và tự gọi lại chính nó (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Phần ghép cột khó đọc và khó sửa hơn cho người làm sau.
  Căn cứ: Chỉ là độ gọn của mã, không đụng tới dữ liệu, và tách lại lúc này tốn công kiểm hơn lợi ích thu được.
  file: `src/modules/imports/mark.ts`
  severity: low
  Đề xuất: wont-fix

- **Lời đầu cell-out.ts tự mâu thuẫn: nêu ba ngoại lệ rồi bảo luật dữ liệu người phải giữ ở «those two» (r5)**
  Người dùng thấy gì: Người dùng không thấy gì khác. Người làm việc che dữ liệu sau này có thể bỏ sót danh sách lựa chọn của trường mới, nơi cả sàn đọc được.
  Căn cứ: Chưa gây lộ thêm gì so với hôm nay và sửa sau rẻ, nhưng cần ghi lại để hàng che dữ liệu người không bỏ sót chỗ này.
  file: `src/modules/imports/cell-out.ts`
  severity: low
  Đề xuất: known-limits

- **Bấm «hỏi lại» một cột đã nhớ vào trường riêng thì máy quên trường ấy: «Giữ» tạo trường trùng, hoặc chặn cả hai cột (r5)**
  Người dùng thấy gì: Nạp lại tệp cũ, bỏ một cột đang vào trường riêng rồi bấm hỏi lại và Giữ: máy có thể tạo thêm một trường trùng làm dữ liệu nằm hai nơi, hoặc chặn cả hai cột trùng tên không cho nạp.
  Căn cứ: Hậu quả đáng kể vì dữ liệu của sàn có thể bị tách đôi, tốn thêm một chỗ trường và cách nhớ chung của cả sàn đổi theo, dù chỉ xảy ra khi người nạp chủ động hỏi lại nên đáng làm thành một việc riêng sớm.
  file: `src/modules/imports/mark.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 3 (assert giá trị có mặt trong khi lời hứa là QUAN HỆ): ô ghi vào tin chỉ so theo tập đã sắp xếp, không theo căn (r5)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Nhưng nếu sau này máy ghi nhầm ô của căn này sang căn khác thì các phép kiểm này không phát hiện.
  Căn cứ: Rủi ro là dữ liệu ghi nhầm căn mà không ai hay, chưa có dấu hiệu đang xảy ra, nên ghi thành hạn chế của phép đo và siết ở lần sửa sau.
  file: `tests/db/nap-tep-cot-la.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 2 (fixture viết tay đúng khuôn bên đọc, không round-trip): ma trận 1.100 tổ hợp nạp lại dùng `learned` chép tay thay cho writer thật (r5)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm diện rộng về nạp lại tệp chỉ thử trên bản mô phỏng của phần ghi nhớ, nên chỉ vài trường hợp được kiểm từ đầu tới cuối.
  Căn cứ: Vẫn có một số ca đo trọn vòng ghi rồi đọc thật, không mất dữ liệu, nên ghi nhận độ phủ hẹp hơn lời nói là đủ.
  file: `tests/nap-tep-cot-la.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): «cột đã bỏ không để lại ô nào trong import_runs» không có đối chứng dương (r5)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm rằng cột đã bỏ không để lại chữ trong lịch sử nạp có thể vẫn đạt ngay cả khi nó không nhìn đúng chỗ.
  Căn cứ: Liên quan dữ liệu người nhưng chưa có dấu hiệu lộ, thêm phép đối chứng sau rẻ, người ký nên biết mức chắc chắn này.
  file: `tests/db/nap-tep-cot-la.db.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): «no cell of the 2 dropped past the cap is on the record» thay một assert dương cũ mà không có đối chứng (r5)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Phép kiểm rằng cột vượt giới hạn không để lại chữ trong lịch sử nạp chưa chứng minh được là nó sẽ bắt được nếu có.
  Căn cứ: Chỉ là độ tin của một phép kiểm, không mất hay lộ dữ liệu theo những gì đã thấy, và bổ sung sau rẻ.
  file: `tests/db/nhap-tep-ghep-cot.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm một mình): `toBeHidden` ở khổ điện thoại xanh vì chữ không có trong trang (r5)**
  Người dùng thấy gì: Chưa thấy lỗi nào cho người dùng. Lời nói rằng điện thoại không hiện nội dung tệp chưa thật sự được kiểm.
  Căn cứ: Không đụng tới dữ liệu và sửa phép kiểm sau rẻ, chỉ cần người ký không coi điều này là đã được đo.
  file: `tests/e2e-db/nap-tep-cot-la.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Gần hình dạng 5 (tổng viết trước không khớp số được assert): E9 hứa 128 lần bấm «đúng số trên thẻ đã duyệt», bài đo ghim 126 (r5)**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng, thực tế còn ít hơn hai lần bấm. Mô tả phép kiểm ghi 128 lần trong khi số đo được là 126.
  Căn cứ: Không phải lỗi sản phẩm, nhưng người ký cần biết con số đúng là 126 khi đối chiếu với thẻ đã duyệt.
  file: `_acceptance/nap-tep-cot-la-cho-bam-giu/evals.yaml`
  severity: low
  Đề xuất: known-limits

- **Trái AC-10 và AC-3: ba nhóm cách viết số máy mà máy không hỏi (tìm thấy sau chữ ký 2/1)**
  Người dùng thấy gì: (1) Số máy bàn đủ mã vùng viết như tiền, như «024-30.120.000». (2) Số viết kiểu mũ của bảng tính hay bị chen ký hiệu lạ, như «LH 9.0000001E+8». Hai nhóm này vào thẳng tin ở trường chữ sàn đã có; ở cột mới thì vẫn chờ bấm nhưng không có cảnh báo số máy. (3) Ở trường số sàn đã có: số như «900.000.011,00», «2.839.000.011», «01690000011», có dạng vào thẳng tin, có dạng nằm ở mục «Cần người». Đã thử 26.048 ca; có thể còn cách viết khác cùng nhóm.
  Căn cứ: Là dữ liệu cá nhân và trái lời hứa đã ký, nên người ký phải biết. Bản đang chạy không hỏi cách viết nào trong ba nhóm, nên hàng này không làm tệ thêm; các cách viết thường gặp thì nay có hỏi. Ai chữa: mã của hàng NT-C4 nay hỏi ở nhóm 1, nhóm 3, số viết kiểu mũ và số thành phần trăm («90,000,001,100.00%»); đã đo bằng hàm tính, chưa qua lượt chấm của hàng ấy. NT-C4 không chữa bốn loại hiếm. Email viết rời: hàng «Che số, phần hai» nhận, chưa viết mã. Ba loại kia chưa hàng nào nhận: số nhỏ, dấu phẩy rồi chín chữ số ở trường số («1,900000011»); ký hiệu trang web chen giữa («0900&nbsp;000&nbsp;011», «0900<br>000<br>011»); vài cách viết mũ hiếm («9.0000011D+8»). Số chen ký hiệu trang web thì cửa gửi khách hôm nay cũng chưa chặn; lỗi có từ trước, không do hàng này. Khuyên ghi giới hạn với điều kiện chưa sàn nào nạp tệp thật trước khi NT-C4 lên bản thật.
  file: `src/modules/imports/held-columns.ts`
  severity: high
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
