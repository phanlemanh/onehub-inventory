# Lượt thử trước s4: hồ sơ nap-tep-gia-tri-theo-nhom vòng 5 (PR 362, dãy A)

Giờ UTC. Đây là chạy thử trên mini, không phải bằng chứng.

- Đỉnh thử: `f80bb8e61` (nhát sửa `50de58271`, sổ `f80bb8e61`; main gộp gần nhất `eb6aa942e`).
- Máy: Mac mini M6 (khe phu trống, G giao 20/12). Worktree tạm riêng của dãy A, không dùng worktree chấm dùng chung.
  Hai lane `a5u` và `a5v`, môi trường gán rỗng như CI. Chạy từ 07:06Z tới 08:16Z, rồi hạ cả hai lane.
- Kết quả, mọi lệnh thoát 0 và cây không đổi:
  - `make check`: 367 giây.
  - E1: 108 ca (`tests/nhap-tep-gia-tri-nhom.test.ts` và `rules.test.ts`), có 10 ca mới S4-r4 t1, t2: ma trận bốn biến thể
    gộp chữ (viết thường, không dấu, «đ», khoảng trắng) × hai thứ tự, và hai dòng bị bỏ ra (trùng mã căn, căn đã có).
  - E2: 4 ca.
  - E3: xanh; có ca DB mới S4-r4 t1, đỏ ở bản vòng 4 (từ điển nhớ «nguyễn văn mẫu» khi bản viết hoa nằm ở dòng bị bỏ ra
    của lô trước) và xanh ở bản sửa.
  - E4, E5: xanh. E7: 59 tệp, 2177 ca.
  - E8: không có dòng «lệch:».
  - Trọn `tests/db`: 60 tệp, 929 ca.
  - `npm run build`: biên dịch 6,8 giây, 43 trang.
  - `make e2e` (E9): 2430 ca đạt, gac-hydration 0, gac-bien-dich 0, 29,4 phút.
- Nhật ký nằm ở Mini M6, thư mục `~/do-chap-chon/ntc2-r5/chinh` và `phu`. Ca đỏ trước chạy trên M6-01, thư mục
  `~/do-chap-chon/r4/r5-do` (đỏ) và `r5-xanh` (xanh).

## Eval mang sang (G đồng ý 20/12, xét lại ở vòng 5)

- Diff từ đỉnh vòng 4 `40849b986` tới `f80bb8e61`, ngoài hồ sơ, chỉ chạm `src/modules/imports/table.ts` và hai tệp thử
  (`tests/nhap-tep-gia-tri-nhom.test.ts`, `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`).
- E6 (ui-check). Đường đo `src/modules/imports/ui/**`: diff không chạm tệp nào trong `ui/`, nên màn hỏi nhóm vẫn là màn đã
  chụp. Câu hỏi chỉ khác khi một tên người bị che có bản viết khác trong cùng cột, mà tệp mẫu của E6 không có ca ấy.
- E8 (khuôn). Đường đo `design/patterns/luong-nhieu-buoc.md`, `src/app/(app)/nhap-tep/**/*.tsx`,
  `src/modules/imports/ui/**/*.tsx`: diff không chạm tệp nào. Lượt thử vẫn chạy E8 ở đỉnh này: 0 dòng «lệch:».
