# Review findings: bang-hang-keo-gian-cot (round 3)

## Trong hợp đồng

- **Một cột cuộn đã kéo rộng hơn 640 px bị thu lại khi kéo cột bên trái nó rộng ra** — `src/components/candidate/column-sizes.ts:123` · medium · AC: AC-1
  Trần của cột cuộn là `max = Math.max(COLUMN_MAX_PX, share)`. `share` là phần chỗ còn lại sau các cột bên trái, nên trần này đổi mỗi khi một cột bên trái đổi bề rộng.  Khi đã ẩn nhiều cột, cột cuối được giãn quá 640 px. Mép của nó báo trần bằng đúng số đang giãn, nên người dùng đặt và lưu được một bề rộng lớn hơn 640. Sau đó họ kéo một cột bên trái rộng ra thì `share` giảm, và dòng 127 `Math.min(max, ...)` kẹp cột đã kéo xuống, dù họ không chạm vào nó.  Tôi đã chạy `layOut` thật với lưới 1640 px, các cột # 40, Căn 78, Toà 134 (hai cột đứng yên) và Giá 100: - Kéo Toà -300: Toà 324, Giá giãn 766,2 (trần báo 766). - Kéo Giá -16: lưu 750, hiện 750. - Kéo Toà +100: Toà 424, Giá tụt từ 750 xuống 666,2, trong khi chỗ nhớ vẫn ghi 750.  Ca thứ hai, năm cột trên cùng lưới 1640 px: cột cuối đã kéo tới 651 tụt về 640 khi cột liền trước rộng thêm 100 px.  Điều này trái AC-1 («cột khác giữ bề rộng», phần dư chỉ vào «các cột chưa kéo») và trái chú thích của `layOut` rằng cột đã kéo giữ bề rộng đã kéo. Bài `sweepEdges` trong tests/column-resize.test.ts có phép «gave way» cho đúng lỗi này, nhưng bảng EARLIER không có ca nào mà cột cuộn mang số đã kéo lớn hơn 640, nên bài vẫn xanh.
- **Có cột ghim bên phải đã kéo: kéo Căn tới mức rộng nhất làm cột ghim ấy tự hẹp lại** — `src/components/candidate/column-sizes.ts:104` · low · AC: AC-1
  Vòng cuối của `layEach` hứa «An edge goes no further than the frozen columns dragged before leave it: they keep their widths». Phần chừa cho các cột đứng yên lại tính bằng `needs(column)`. Với cột đứng yên bên trái chưa kéo, hàm này trả `column.own`, không phải bề rộng đã giãn mà cột đó thật sự được vẽ (`share`). Vì vậy trần báo cho mép Căn cao hơn chỗ thật còn lại. Khi kéo tới trần ấy, tổng các cột đứng yên vượt 80 % và phần vượt bị trừ vào cột ghim bên phải, là cột được xếp sau cùng.  Tôi đã chạy `layOut` thật với lưới 1160 px, các cột # 40, Căn 78, Toà 134 (đứng yên), ba cột cuộn 120, 110, 130, và Giá 150 ghim bên phải: - Kéo Giá rộng hết mức: lưu 406, hiện 406. Lúc này mép Căn báo trần 327. - Kéo Căn tới 327: Toà chưa kéo được vẽ 147,5 chứ không phải 134, và Giá tụt từ 406 xuống 392,6.  Cột Giá đã kéo, người dùng không chạm vào, mà mất 13,4 px và mép trái của nó dịch đi. Điều này trái AC-1 («cột khác giữ bề rộng»). Bài `sweepEdges` không bắt được vì các bộ PINNED không có ca nào cột ghim phải đã kéo rộng còn Toà thì chưa kéo: EARLIER chỉ đặt `e: 60`.
- **Hình 5 (tuyên quét LỚP nhưng chỉ có điểm-case): AC-7 hứa bảy bảng chưa khai kéo cột, bài chỉ đo hai, và so bề rộng với chính bản mới chứ không với main** — `tests/e2e/bang-hang-keo-gian-cot.spec.ts:1487` · medium · AC: AC-7
  Bài «AC-7 · untouched: no edge on a phone, nor on a table that names none» chạy `for (const path of ["/sent", "/contacts"])`. Hợp đồng AC-7 hứa cho cả lớp: «bảng chưa khai kéo cột (hôm nay là bảy bảng ở «Màn cùng khối») không có mép kéo và bề rộng cột không đổi». Bảng «Màn cùng khối» liệt kê Liên hệ, Đã gửi, Nhãn riêng, Trường riêng, Từ điển giá trị, Căn chờ khớp, Mẫu nhập. Năm bảng sau (dựng từ layer-screen.tsx và import-wizard.tsx) không có phép đo nào. Bài không có ma trận bảy phần tử viết trước và không có assertCount cho số bảng, nên thiếu năm bảng mà vẫn xanh.  Ngay ở hai bảng có đo, dòng 1499-1501 chỉ so bề rộng lúc chỗ nhớ có số với lúc chỗ nhớ trống (`own`, dòng 1490) trên cùng bản mới. Hàng này viết lại cách khung chung data-region.tsx tính bề rộng và ghim cột (`ownColumns`, `sizes`, `shownPinning`) cho mọi bảng. Nếu việc viết lại làm lệch cột ở một bảng không khai tên thì cả hai lần đọc lệch như nhau và bài vẫn xanh. Phép so với main (`checkUntouched`, `main_widths` trong rang/chay.sh) chỉ đọc /inventory. Bài đơn vị AC-10 ở bảng «ba» cũng chỉ so bản mới với chính nó.
- **Hình 4 (phép «không đổi» đứng một mình, thiếu đối chứng dương): ca «few columns» không đòi cột đã thật sự đổi bề rộng** — `tests/e2e/bang-hang-keo-gian-cot.spec.ts:353` · low · AC: AC-1
  Vòng lặp ở dòng 348-357 kéo Dự án -40, Phân khu -40, Toà +30, rồi chỉ gọi `checkLanded(last, after, title, "left")`. Phép này đòi hai điều: mép cách vạch không quá 2 px, và các cột bên trái không đổi. Không có `checkHeld` (vạch phải đứng ở con trỏ) và không có `checkTook` (cột phải đổi đúng số px).  Nếu mức của mép bị kẹt (`box.min` hoặc `box.max` bằng bề rộng đang vẽ) thì `held()` trả lại bề rộng cũ. Khi đó vạch hiện ngay tại mép cũ (right - 1), cột không nhúc nhích, mép cách vạch 1 px và mọi cột bên trái chênh 0 px. Cả ba lần kéo đều xanh dù không kéo được gì. Đây đúng là loại lỗi mức kẹp sai khi ẩn bớt cột mà lượt chấm trước đã gặp.  Chính tệp này ghi luật ở dòng 229: «A drag that did nothing keeps every width too: what comes after it says something only once the column moved». Các ca kéo ở nhóm «drag where the grid moves» gọi `checkTook`, còn ca này thì không. Chiều đỏ của ca (dòng 358-363) chỉ bẻ cột Căn, không thử trường hợp kéo không có tác dụng. E1 hứa ca này kéo «hẹp 40 px», nhưng không phép so nào trong bài đọc số 40 ấy.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Cách kéo đổi rộng mới trái Quyết định 0031, trang quyết định chưa được bổ sung ngoại lệ**
  Người dùng thấy gì: Người dùng không thấy gì khác. Chỉ là tài liệu nội bộ còn ghi một luật cấm mà mã đã làm khác, nên người đọc sau có thể hiểu nhầm.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu, chỉ gây hiểu nhầm cho người đọc tài liệu, và thêm một dòng ngoại lệ vào trang quyết định sau này rất rẻ.
  file: `src/components/candidate/column-resize-handle.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình 5 (tuyên quét LỚP nhưng chỉ có điểm-case): bài ô bị cắt hứa «numbers, dates and statuses» nhưng CELLS chỉ có money, status, count**
  Người dùng thấy gì: Khi cột bị kéo hẹp, ngày, diện tích hay số điện thoại có thể bị cắt mà chưa có bài nào bảo đảm rê chuột vẫn đọc được trọn giá trị. Phần giá, trạng thái và số đếm thì đã được kiểm.
  Căn cứ: Chưa thấy lỗi thật, chỉ là phép kiểm còn thiếu vài loại giá trị, người dùng vẫn kéo rộng cột lại để đọc được, và bổ sung bài kiểm sau rất rẻ.
  file: `tests/column-resize-cell.test.tsx`
  severity: low
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
