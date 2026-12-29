# Hai hàng giá: phần đã chứng lại và phần chưa, khi ghép hàng này

Hàng này sửa mã mà hai hồ sơ đã ký cũng dùng: `gia-so-tran-dung-don-vi` và `gia-chua-ro-don-vi`. Lưới trước khi gộp không
đòi ghim lại hai hồ sơ ấy. Trang này nói rõ phần nào đã được chứng lại, bằng gì, và phần nào chưa.

Trang nằm ở đây, và hai hồ sơ giá không có dòng nào trỏ về. Lưới chỉ xét bằng chứng cũ của hồ sơ có tệp đổi trong PR. PR
này đổi mã mà phép của hai hồ sơ ấy đo, nên thêm một tệp hay một dòng sổ vào đó là lưới đòi ghim lại trọn hồ sơ. Vì vậy lưới
xanh không có nghĩa là hai hồ sơ giá đã được chứng lại đủ; phần còn thiếu kê ở dưới.

## So ảnh, chưa có người chấm lại

Hai phép giao diện `gia-so-tran-dung-don-vi/E6` (2 ảnh) và `gia-chua-ro-don-vi/E7` (9 ảnh) chỉ được **so ảnh**. Không ai
chấm lại chúng ở lượt này.

- Trước: `main` có hàng ZL-5, #465 và #464, chưa có hàng này. Sau: cùng bản ấy, thêm hàng này.
- Chụp ngày 2026-12-28 trên cùng một máy (MacBook Pro, Apple M4 Max, macOS 27.2.1), lệnh `rang/chay.sh anh` của từng hồ sơ,
  mỗi bản một lượt.
- Tệp hàng này sửa trong vùng E6: `src/app/(app)/proto/[slug]/them-can-tren-luoi-paste.tsx` và
  `src/modules/imports/ui/paste-add-dialog.tsx`.
- Tệp hàng này sửa trong vùng E7: `src/modules/imports/ui/paste-add-dialog.tsx`, 13 tệp dưới `src/modules/listings/ui/`, và
  bài trình duyệt `tests/e2e/gia-chua-ro-don-vi.spec.ts` (hai cú bấm giữ đúng nhịp đã đo).
- Bản #464 cuối (`0af677a0b`) chỉ khác bản đã chụp ở hồ sơ, không khác tệp mã nào, nên ảnh vẫn dùng được.
- Chiều đỏ: đổi một chữ trên màn thì ảnh mang chữ ấy khác đi. Hai lần đổi phủ đủ 11 ảnh.

| Ảnh | Mã ảnh trước | Mã ảnh sau | Kết quả |
| --- | --- | --- | --- |
| `e6-1-xem-truoc-1440.png` | `1674467c3e63c0df` | `1674467c3e63c0df` | giống |
| `e6-2-xem-truoc-768.png` | `65635c06217b39e2` | `65635c06217b39e2` | giống |
| `e7-1-doc-lai-gia-1440.png` | `ab93c871506c396b` | `ab93c871506c396b` | giống |
| `e7-1-doc-lai-gia-390.png` | `784eedf925d19909` | `784eedf925d19909` | giống |
| `e7-2-lan-dau-1440.png` | `451c8f54342f9636` | `451c8f54342f9636` | giống |
| `e7-2-lan-dau-390.png` | `a2a997ffc09e6e33` | `a2a997ffc09e6e33` | giống |
| `e7-3-hoi-lech-xa-1440.png` | `8b332d83a3151c5d` | `8b332d83a3151c5d` | giống |
| `e7-3-hoi-lech-xa-390.png` | `a04da22024616294` | `a04da22024616294` | giống |
| `e7-4-mot-cau-ca-cot-1440.png` | `a317e05932598601` | `a317e05932598601` | giống |
| `e7-4-mot-cau-ca-cot-768.png` | `933dc75df6a58018` | `933dc75df6a58018` | giống |
| `e7-5-nap-tep-tren-dien-thoai-390.png` | `0abc1f138bdbd864` | `0abc1f138bdbd864` | giống |

Mã ảnh là 16 ký tự đầu của SHA-256. Hai loạt được so bằng trọn mã.

## Phép của hai hồ sơ bị chạm mà không được chạy lại nguyên phép

| Hồ sơ | Phép | Phần được chạy lại | Phần chưa |
| --- | --- | --- | --- |
| `gia-chua-ro-don-vi` | E1, E1b, E2, E3 đến E3f, E4 | bài đơn vị, trong `make check` | các phép phá thử |
| `gia-chua-ro-don-vi` | E2b | bài trình duyệt, trong `make e2e` | không |
| `gia-chua-ro-don-vi` | E5 | bài cơ sở dữ liệu: để CI chạy | các phép phá thử |
| `gia-chua-ro-don-vi` | E7 | so ảnh như trên | người chấm |
| `gia-so-tran-dung-don-vi` | E1 đến E1f, E5, E5b | bài đơn vị, trong `make check` | các phép phá thử |
| `gia-so-tran-dung-don-vi` | E2 | bài đơn vị, trong `make check`; danh sách dòng đã đổi, chạy riêng | các phép phá thử |
| `gia-so-tran-dung-don-vi` | E4 | bài cơ sở dữ liệu: để CI chạy | các phép phá thử |
| `gia-so-tran-dung-don-vi` | E6 | so ảnh như trên | người chấm |

Các phép phá thử mới được đếm, chưa chạy: 83 và 70 mẫu, mỗi mẫu vẫn khớp đúng một chỗ trong mã. Hàng này không sửa tệp nào
mà chúng phá.

## Ba mẫu phá thử cũ của `canh-mot-khoi-mot-kieu`

Lệnh `rang/faults.py --fit` của hồ sơ ấy không còn tìm thấy câu mã cũ cho ba trong 91 mẫu:

- `3 a late answer closes the box typed in`
- `- a member's box left meanwhile says nothing of what failed`
- `- a late refusal puts the refused words over theirs`

Mẫu viết lại cho mã hôm nay, để ngoài kho, đã chạy: cả ba làm bài kiểm đỏ đúng câu. Ba điều ấy vẫn có bài canh, trong
`tests/mot-khoi-mot-kieu/saving.test.tsx`. Mẫu trong hồ sơ cũ viết lại sau 31/12.
