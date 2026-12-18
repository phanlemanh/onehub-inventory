# Review findings: bang-hang-cot-trai-gap (round 3)

## Trong hợp đồng

Không có finding nào map được vào AC.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Fold arrow restyles the vendor SidebarMenuAction from the parent, getting around shadcn/no-restyle**
  Người dùng thấy gì: Mũi tên gập ở cột trái hiện đúng và bấm được. Chỉ là cách chỉnh kích thước nó đi vòng qua luật chung của hệ thiết kế, nên về sau có thể gây lệch kiểu giữa các màn.
  Căn cứ: Người dùng không thấy lỗi nào, chỉ là nợ nhất quán thiết kế; sửa cần chủ kho duyệt ngoại lệ nên để ghi nhận.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: medium
  Đề xuất: known-limits

- **The behaviour source and the wiki still describe the old second column («Tất cả» per project, one group per project)**
  Người dùng thấy gì: Màn hình chạy đúng kiểu mới, nhưng tài liệu mô tả cột trái vẫn là kiểu cũ. Người làm màn khác về sau có thể dựng theo mô tả cũ.
  Căn cứ: Không ảnh hưởng người dùng cuối ngay; sai lệch chỉ ở tài liệu, sửa rẻ và làm sau được.
  file: `design/behaviors.md`
  severity: medium
  Đề xuất: known-limits

- **geoSections keeps a dead `words.all` and puts the heading in `emptyTitle`**
  Người dùng thấy gì: Người dùng không thấy khác biệt nào; chỉ là một trường dư và một tên gọi chưa sát nghĩa trong mã.
  Căn cứ: Không có hậu quả cho người dùng, dọn lúc nào cũng được nên chấp nhận và ghi vết.
  file: `src/modules/listings/ui/geo-tree.ts`
  severity: low
  Đề xuất: wont-fix

- **New CHO_TESTS entry has no comment naming its row and reason, unlike every neighbouring entry**
  Người dùng thấy gì: Người dùng không bị ảnh hưởng; chỉ thiếu một dòng ghi chú cho người đọc mã sau này.
  Căn cứ: Chỉ là thói quen ghi chú, không có hậu quả sản phẩm và sửa bất cứ lúc nào.
  file: `tools/e2e_templates/settle.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (âm tính một mình) + 5 (tuyên quét lớp, chỉ có một điểm): AC-9 «các cột khác không đổi» chỉ đếm place-fold = 0 trên Liên hệ**
  Người dùng thấy gì: Phép kiểm cột trái của Liên hệ và Cài đặt khá lỏng, nếu hai màn này vẽ sai hoặc trống thì bài kiểm vẫn có thể báo xanh.
  Căn cứ: Màn thật hiện chưa thấy hỏng; rủi ro là sau này một lỗi lọt qua mà bài kiểm không bắt, sửa bài kiểm khá rẻ nhưng không gấp.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (đo một hằng số trong khi lời hứa là quan hệ): AC-7 «mặc định của ngăn giống máy tính» không đọc trạng thái của máy tính**
  Người dùng thấy gì: Bài kiểm chưa chắc bắt được trường hợp ngăn trên điện thoại mở khác với cột trên máy tính ở một đường dẫn có nơi cụ thể.
  Căn cứ: Chưa có dấu hiệu lỗi thật; chỉ là lưới an toàn thưa, người dùng tải lại được nếu gặp.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): AC-5 (c) và (d) chỉ kiểm «P2 không mở», không có đối chứng dương rằng cột theo nơi đang mở**
  Người dùng thấy gì: Bài kiểm việc cột trái nhớ đúng nơi đang mở sau khi đi sang màn khác rồi quay lại chưa đủ chặt; một cột trống vẫn có thể qua.
  Căn cứ: Chưa thấy lỗi hiển thị thật, rủi ro chỉ là bỏ sót lỗi về sau; sửa bài kiểm rẻ nhưng không chặn phát hành.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (âm tính một mình): «toà không có mũi tên» đo theo tên đọc được, không theo data-slot=place-fold, và thiếu thông điệp ghim**
  Người dùng thấy gì: Nếu một toà bị vẽ nhầm mũi tên mà không có tên đọc đúng, bài kiểm có thể không phát hiện.
  Căn cứ: Chưa có dấu hiệu mũi tên thừa trên màn thật; nếu có chỉ là lệch giao diện nhẹ, không mất dữ liệu.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đo có mặt trong khi lời hứa là quan hệ thứ tự): AC-1 e2e so tên dự án như một tập đã sắp xếp**
  Người dùng thấy gì: Trên màn thật, thứ tự các dự án ở cột trái không được bài kiểm trình duyệt kiểm; nếu sai thứ tự thì người dùng thấy dự án xếp lộn xộn.
  Căn cứ: Hợp đồng đã ghi nhận giới hạn này và bài đơn vị vẫn đo thứ tự; hậu quả chỉ là xếp lộn, người dùng vẫn tìm được dự án.
  file: `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 3 (đếm chuỗi trong khi lời hứa là giữ nguyên từng phép so): bai-cu.sh dùng grep -c để kết luận «giữ mọi ca và mọi expectation»**
  Người dùng thấy gì: Phép kiểm tự động rằng các bài cũ không bị nới chỉ đếm số dòng nên khó phát hiện một phép so bị làm lỏng đi.
  Căn cứ: Không ảnh hưởng người dùng trực tiếp; chỉ làm lưới bảo vệ bài cũ kém chặt, nên ghi nhận và cải thiện sau.
  file: `_acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5 (tuyên quét lớp nhưng chỉ đo một điểm): app-shell.spec chỉ kiểm «không số» khi nhánh cuối cùng đang mở**
  Người dùng thấy gì: Việc kiểm cột trái không hiện số bên cạnh mục giờ chỉ chạy trên dự án mở cuối cùng, nên số lạc ở dự án khác có thể không bị bắt.
  Căn cứ: Màn thật chưa thấy có số; nếu lạc số chỉ là lỗi hiển thị nhỏ, dễ thấy và dễ sửa.
  file: `tests/e2e/app-shell.spec.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/11 lỗi rơi vào file không bộ đo nào phủ (design/behaviors.md, tools/e2e_templates/settle.ts, _acceptance/bang-hang-cot-trai-gap/rang/bai-cu.sh) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
