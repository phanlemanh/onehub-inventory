---
schema_version: 1
feature: Bài kiểm «rời khi đang sửa» của hồ sơ căn không còn đỏ oan khi hồ sơ đóng đúng lúc bài đang đọc; không nới giờ chờ, không đổi câu khẳng định nào
slug: roi-ho-so-doc-mot-lan
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ci]
status: machine-cleared
approved_by: Phan Le Manh
approved_at: 2026-12-25
design_doc: _acceptance/roi-ho-so-doc-mot-lan/design.md
---

# Acceptance Contract: roi-ho-so-doc-mot-lan

## Context

Giám sát giao dãy K ngày 24/12 (luật 49, mục 1). `tests/e2e/sua-ca-ho-so.spec.ts` có sáu ca «rời khi đang sửa». Sau khi
bấm Đóng mà chưa đổi gì, bài gọi `leftEdit` lặp lại tới khi hồ sơ đã rời. Hàm ấy hỏi trang bốn, năm lần liền nhau. Hồ sơ
tự đóng giữa hai lần hỏi thì lần hỏi mã căn đứng chờ một khung không còn nữa, tới hết 5 giây. Người dùng không gặp gì;
CI của `main` thì đỏ và phải chạy lại khoảng 2 giờ 10 phút (số của giám sát).

Hồ sơ chỉ đổi thân một hàm trong một tệp bài kiểm, không đổi mã sản phẩm.

## Criteria

- **AC-1** — hồ sơ đóng giữa lúc bài đang đọc thì bài vẫn nhận ra
  - Given: một trang có khung hồ sơ đang sửa, và khung bị gỡ ngay sau lần đọc nói nó còn hiện (với hàm cũ:
    giữa `isHidden` và `getAttribute`, đúng khoảng hở trong vết của CI).
  - When: chính hàm `leftEdit` của tệp bài, lấy từ cây đang chấm, được gọi trong đúng phép chờ «left after …» của bài.
  - Then: phép chờ kết thúc với câu trả lời «đã rời».
    - Cùng trang ấy, hàm cũ hết 5 giây mà không trả lời gì, đúng câu lỗi đã thấy ở CI.
    - Ở mười trạng thái đứng yên của trang (đang sửa · hộp «Bỏ thay đổi?» đang hỏi · hộp đang hỏi mà khung đã gỡ · không
      còn khung · khung bị ẩn · khung giữ chỗ mà không thấy · căn khác · đã về dạng đọc · đang đóng ở điện thoại · đang đóng
      ở máy tính), hàm mới và hàm cũ trả lời như nhau. Trang có hai khung thì cả hai hàm đều báo lỗi.
    - Trên màn thật, sáu lối rời ở 1440 và hai lối («Đóng», «Thôi») ở 360, mỗi lối 20 lần, không thử lại: 160/160 lượt xanh.
- **AC-2** — hồ sơ không đóng thì bài vẫn đỏ
  - Given: màn thật ở 1440 và 360, nút Đóng bị giữ không cho đóng hồ sơ sau bước «Ở lại».
  - When: chạy ca «Đóng» không thử lại.
  - Then: bài đỏ ở cả hai khổ, lời báo có câu «left after Đóng», hạn chờ 5 giây như hôm nay và
    «Received: false».
- **AC-3** — chỉ thân hàm ấy đổi
  - Given: nhánh so với chỗ nó tách khỏi `origin/main`.
  - When: phép soi bỏ `leftEdit` và chú thích của nó khỏi hai bản tệp bài rồi so phần còn lại.
  - Then: phần còn lại giống nhau từng byte; thân hàm mới không có giờ chờ, không nuốt lỗi, không thử lại; nhánh không
    đổi tệp nào khác ngoài hồ sơ này và `wiki/log/`.

## Coverage

Bài toán một chiều: một hàm đọc, nguyên nhân đã đo từ vết của lượt đỏ. Bỏ quét hình thái: dòng sổ `bỏ coverage-scan`.

| Chỗ | Trong hồ sơ | AC |
|---|---|---|
| Khung đóng giữa hai lần đọc | có, dựng tất định | AC-1 |
| Mọi câu trả lời khác của hàm | có, mười trạng thái và ca hai khung, so với hàm cũ | AC-1 |
| Các lối rời trên màn thật | có, 160 lượt: sáu lối ở 1440, hai lối ở 360 | AC-1 |
| Bài còn biết báo đỏ | có, trên màn thật | AC-2 |
| Câu khẳng định, giờ chờ, danh sách ca | có, giống từng byte | AC-3 |
| Bài khác cùng dạng lỗi | đã quét (`rang/quet-lop.mjs`), không thấy chỗ nào chờ một thứ biến mất (design.md) | — |

## Out of scope

- Đổi mã sản phẩm, kể cả hoạt ảnh đóng hồ sơ.
- Đổi 13 chỗ khác cũng hỏi trang nhiều lần trong một phép chờ: chúng chờ một thứ ở lại, không chờ nó biến mất.
- Nâng giờ chờ, thêm thử lại hay đổi cấu hình Playwright.
- Các ca chập chờn khác trên `main`.

## Notes

- Hồ sơ đã ký `khuon-tao-moi-va-luat-truong` (04/12) gọi đích danh tệp bài này ở E5, E6, E7, E8, nên thành cũ khi hàng này
  vào `main`. Phần hồ sơ ấy đo không đổi. Kho chỉ đòi ghim lại hồ sơ mà một PR chạm vào; hàng này không chạm nó.
- Ngoài-1 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Câu «đã quét, không thấy chỗ nào tương tự» rộng hơn phạm vi đã quét thật, nên vẫn có thể còn bài kiểm khác thỉnh thoảng báo đỏ oan và phải chạy lại. — `_acceptance/roi-ho-so-doc-mot-lan/rang/quet-lop.mjs`
- Ngoài-2 (máy định tuyến 2026-12-25, đề xuất S4 known-limits): Người dùng sản phẩm không gặp gì. Phép soi tự động có thể không nhận ra nếu sau này bài kiểm bị làm cho che lỗi hoặc đọc lặp, nên phần lời hứa đó còn phải dựa vào người đọc lại. — `_acceptance/roi-ho-so-doc-mot-lan/rang/kiem-ham.mjs`
