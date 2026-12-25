# Thiết kế: căn mới nạp tự khớp danh mục

Hàng `can-moi-nap-tu-khop`, dãy U, đợt studio. Mở từ câu «Gộp, ghi hạn chế» của chủ kho ở NT-D, 23/12.

## Vấn đề

Ngày 14/12 chủ kho duyệt cho máy tự khớp căn chờ ở ba lúc: lúc gán dự án, lúc áp nhập, và sau mỗi lần nạp danh mục. Phần «lúc áp nhập»
mới chạy cho căn đã chờ từ trước. Căn thấp tầng do chính lần nạp tạo ra mang đúng dự án nhưng vẫn chờ, tới khi có người bấm nút khớp hoặc
nạp tệp lần sau.

Gốc ở `placeUnits` (`src/modules/imports/store.ts`): hàm chỉ gọi `setUnitProject`, và nhờ đó mới khớp, cho căn chưa có dự án. Căn vừa tạo
(`made`) sinh ra đã có dự án nên không được tra.

## Cách làm

1. `placeUnits` đưa cả căn `made` có dự án của danh mục qua cùng bước khớp, cùng cách giữ khoá `second-offer`: căn danh mục đang có lần chào
   mở thì căn mới vẫn chờ. Không thêm luật khớp nào; tra mã sau khi đã giữ khoá, như luật hiện có của bước nạp.
2. Trước khi tra, hỏi một câu cho mỗi dự án của lượt: danh mục có căn thấp tầng nào trong dự án ấy không. Không có thì không tra mã nào. Hôm nay danh
   mục chưa có căn thấp tầng, nên lần nạp không chậm thêm cho tới khi danh mục ấy vào.
3. Danh sách «Vừa học cho lần sau» ở màn nạp xong kể mọi mã vừa tạo là «Căn chờ khớp». Bước cuối (`learnAtEnd`) đọc lại trạng thái của mọi
   căn lần nạp đã tạo, ở cả tệp chứ không chỉ lượt cuối, và chỉ kể căn còn chờ. Sổ của lần nạp (`learned.pendingUnits`) giữ đủ, vì hoàn tác đọc
   nó.
4. Hoàn tác không đổi mã: `settleUnitPlaces` đã trả lại cả lần khớp tra trong dự án của lần nạp.

## Số đo nền (23/12, main fc61af886, Postgres của dãy, danh mục có 5.000 căn thấp tầng)

| Một lượt 200 dòng | Câu lệnh |
| --- | --- |
| Ghi như hôm nay | 1.838–1.855 |
| Tra và khớp 200 căn có trong danh mục, đo bằng nút khớp | thêm 413 |
| Tra 200 mã thấp tầng không có trong danh mục | thêm 610 |
| Tra 200 mã căn hộ không có trong danh mục | thêm 410 |

Vậy khi dự án đã có căn thấp tầng trong danh mục, mỗi lượt thêm 22% tới 33% câu lệnh. Thời gian khớp 200 căn đo ở 15 lượt: 0,35–0,45 giây, trên lượt
ghi 1,61–1,85 giây. Tệp 5.000 dòng ước tính lâu thêm khoảng 10 giây; số này suy từ 25 lượt, chưa đo trọn tệp. Máy đo đang chạy việc khác,
nên bài kiểm chốt bằng số câu lệnh, không bằng thời gian.

## Lối đã bỏ

- Tra cả lượt bằng một câu lệnh: nhanh hơn, nhưng phải viết bản thứ hai của luật tra mã trong `src/modules/catalog/`. Mở lại khi đo trên bản
  thử thấy chậm.
- Gọi `matchPendingUnits` sau khi lượt ghi xong: phải mở thêm một giao dịch và giữ khoá lần hai; lỗi giữa chừng thì căn lại chờ.
- Chốt bằng tỉ lệ thời gian: phép đo tỉ lệ kiểu ấy đã đỏ oan trên CI (`hoan-tac-lan-nhap-lon.db.test.ts`).

## Đặc tả UX

Không màn nào đổi bố cục hay câu chữ (sổ quyết định, dòng «bỏ đặc-tả-UX»).
