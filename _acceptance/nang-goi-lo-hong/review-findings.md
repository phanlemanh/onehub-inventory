# Review findings: nang-goi-lo-hong (round 1)

## Trong hợp đồng

Không có.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **E4 (cai) does not clear ALL_PROXY/all_proxy, so the offline fence is bypassed and the measure goes falsely red on a machine with a SOCKS proxy**
  Người dùng thấy gì: Người dùng sản phẩm không gặp gì. Người phát triển có khai proxy kiểu SOCKS trên máy sẽ thấy phép kiểm lấy thành phần báo hỏng dù công cụ vẫn tốt, và lúc đó phép kiểm cũng không chắc chặn được việc gọi ra mạng.
  Căn cứ: Chỉ ảnh hưởng máy kiểm có cấu hình riêng, không mất hay lộ dữ liệu người dùng, gỡ được bằng cách tắt proxy rồi chạy lại.
  file: `_acceptance/nang-goi-lo-hong/rang/do.mjs:360`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét LỚP nhưng chỉ có điểm-case): E3 kê tay sáu nhóm luật, bỏ sót nhóm onehub-ui**
  Người dùng thấy gì: Hiện chưa thấy gì sai cho người dùng. Nhưng nếu nhóm quy tắc giao diện riêng của kho ngừng được áp dụng, phép kiểm của đợt này vẫn báo đạt, nên mã giao diện lệch chuẩn có thể lọt qua.
  Căn cứ: Bản chạy thật không đổi và không dính dữ liệu; hợp đồng ghi đã so toàn bộ tệp mã giữa bản cũ và bản mới ra cùng một bộ luật, còn việc bổ sung phép canh có thể làm sau.
  file: `_acceptance/nang-goi-lo-hong/rang/do.mjs:239`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» trong khi lời hứa là QUAN HỆ): E3 chỉ xét no-restricted-imports bật hay tắt, không xét lớp nào nhận lệnh cấm nào**
  Người dùng thấy gì: Hiện chưa thấy gì sai cho người dùng. Nhưng nếu các lớp thành phần giao diện nhận nhầm điều cấm của nhau, phép kiểm của đợt này vẫn báo đạt.
  Căn cứ: Chỉ là chỗ canh còn thưa trong công cụ phát triển, không đụng dữ liệu hay bản chạy thật, và hợp đồng ghi đã so bản cũ với bản mới thấy bộ luật giữ nguyên.
  file: `_acceptance/nang-goi-lo-hong/rang/do.mjs:241`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm-tính-một-mình): E4 tuyên «không hỏi ra mạng» mà không đối chứng rằng bẫy mạng đang bắt**
  Người dùng thấy gì: Hiện không ảnh hưởng người dùng. Nếu sau này công cụ lấy thành phần đổi cách đi ra mạng, phép kiểm vẫn có thể nói là không gọi ra ngoài dù thực tế có gọi.
  Căn cứ: Hậu quả nhẹ, chỉ ở máy phát triển và máy kiểm, phép canh hiện vẫn bắt đúng và có thể bổ sung đối chứng sau.
  file: `_acceptance/nang-goi-lo-hong/rang/do.mjs:395`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
