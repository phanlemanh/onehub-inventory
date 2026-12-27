# Chiều đỏ chỉ trình duyệt mới thấy

Bốn cách phá dưới đây chạy một lần, mỗi cách trên một bản chép của cây có `node_modules` thật (`cp -cR`, vì Turbopack bỏ qua đường nối), rồi
bỏ bản chép. Không cách nào nằm trong nhánh. Các nhóm `khung-that`, `goi-that` của `chay.sh` chỉ chạy lại bài, không phá.

| Phép | Phá gì, ở đâu | Bài phải đỏ | Câu đỏ thấy được | Chạy lúc nào, trên bản nào |
| --- | --- | --- | --- | --- |
| E2 | `call-result.tsx`: gửi thay đổi giá thay vì cuộc gọi | `hom-nay-cuoc-goi` ở 360 | chờ chạy | chờ chạy |
| E7 | `bottom-sheet.tsx`: bỏ trần cao `max-h-dvh` | `hom-nay-dung-khung-chung`, ngăn đáy ở màn thấp | chờ chạy | chờ chạy |
| E7 | `record-pin.ts`: trả mốc 800 cho bề rộng vùng | `hom-nay-dung-khung-chung`, vùng 656 tới 799 | chờ chạy | chờ chạy |
| E7 | nút chữ dài không được xuống dòng | `hom-nay-dung-khung-chung`, chữ 200 % | chờ chạy | chờ chạy |
