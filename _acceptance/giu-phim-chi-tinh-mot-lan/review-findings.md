# Review findings: giu-phim-chi-tinh-mot-lan — round 1

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Giữ Enter trên «Bỏ thay đổi» của ô lời chào dưới một chủ nhà vẫn bấm tiếp nút kế, vì phép giữ chỉ bật khi đang ghi mới hay sửa chủ nhà**
  Người dùng thấy gì: Khi bỏ lời mời kết bạn đang soạn dưới một chủ nhà mà giữ phím Enter hơi lâu, ô lời chào vừa bỏ tự mở lại.
  Căn cứ: Phiền nhưng nhẹ: theo mô tả không có gì được gửi cho khách và không mất dữ liệu đã lưu, người dùng chỉ cần đóng ô lại.
  file: `src/modules/contacts/ui/owner-part.tsx:579`
  severity: medium
  Đề xuất: known-limits

- **E4 hứa giữ nguyên các bài đã ký của cả Liên hệ nhưng lệnh `old` bỏ sót `tests/contacts-screen-ui.test.tsx`**
  Người dùng thấy gì: Người dùng chưa gặp gì trực tiếp. Phép kiểm hứa canh các bài đã ký của Liên hệ nhưng bỏ sót một phần, nên một thay đổi làm hỏng phần ấy có thể không bị phép này phát hiện.
  Căn cứ: Không lộ hay mất dữ liệu và chưa thấy hành vi nào hỏng; đây là lỗ ở khâu kiểm, bổ sung sau rẻ.
  file: `_acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh:10`
  severity: low
  Đề xuất: known-limits

- **The held-Enter guard on «Bỏ thay đổi?» is off when the question comes from the greeting box under an owner, so the box opens again by itself**
  Người dùng thấy gì: Giữ phím Enter khi xác nhận bỏ lời chào đang soạn dưới một chủ nhà thì ô lời chào tự mở lại.
  Căn cứ: Hậu quả nhẹ, không có gì tự gửi cho khách, đóng lại là xong, và tình trạng này đã có từ trước thay đổi lần này.
  file: `src/modules/contacts/ui/owner-part.tsx:579`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): danh sách vai của ô ghi mới không có ca giữ phím, nhánh mã mới không phép đo nào chạm**
  Người dùng thấy gì: Chưa có phép kiểm nào cho việc giữ Enter trong danh sách chọn vai khi ghi chủ nhà, nên nếu sau này chỗ ấy hỏng thì có thể không ai biết trước khi người dùng gặp.
  Căn cứ: Hiện chưa thấy người dùng gặp lỗi và không đụng tới dữ liệu; thêm phép kiểm sau này rẻ.
  file: `tests/giu-phim/owner.test.tsx:305`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E4 nói giữ «các bài đã ký của phím và nút» nhưng danh sách OLD bỏ sót bài trình duyệt của NQ-F**
  Người dùng thấy gì: Người dùng chưa gặp gì trực tiếp. Phép kiểm giữ nguyên cách phím chạy đã ký không chạy lại bài thử trên trình duyệt của đợt trước, nên một phím bị đổi có thể lọt qua phép này.
  Căn cứ: Chưa thấy phím nào hỏng và không đụng tới dữ liệu; đây là lỗ ở khâu kiểm, bổ sung sau rẻ.
  file: `_acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh:9`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): phép «không hỏi số» trên trình duyệt không có đối chứng dương**
  Người dùng thấy gì: Người dùng chưa gặp gì. Phép kiểm rằng giữ phím không làm hỏi số điện thoại có thể vẫn báo đạt nếu sau này cách ghi việc hỏi số thay đổi.
  Căn cứ: Hiện phép kiểm vẫn đo đúng, chỉ thiếu lớp báo động khi nó hết tác dụng; làm chắc thêm sau này rẻ.
  file: `tests/e2e/giu-phim.spec.ts:91`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/6 lỗi rơi vào file không bộ đo nào phủ (_acceptance/giu-phim-chi-tinh-mot-lan/rang/chay.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
