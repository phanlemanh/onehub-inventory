# Lượt thử trước s4: hồ sơ nap-tep-gia-tri-theo-nhom vòng 4 (PR 362, dãy A)

Giờ UTC. Đây là chạy thử trên mini, không phải bằng chứng.

- Đỉnh thử: `a10e1a788` (nhát sửa `3d8318481`, sổ `a10e1a788`; main `eb6aa942e`).
- Máy: Mac mini M6-01. Hai lane `m601u` và `m601v`, môi trường gán rỗng như CI. Chạy từ 04:27Z tới 05:36Z.
  Lượt đầu (04:15Z) đã dừng theo lệnh G vì C đang đo cách ly, nên không tính.
- Kết quả, mọi lệnh thoát 0 và cây không đổi:
  - `make check`: 268 giây.
  - E1: 98 ca, trong đó có 2 ca mới S4-r3 t1/t4.
  - E2: 4 ca.
  - E3: 10 ca; có ca DB mới, đỏ ở bản cũ (từ điển nhớ «nguyễn văn mẫu») và xanh ở bản sửa.
  - E4: 3 ca. E5: 2 ca. E7: 2167 ca.
  - E8: không có dòng «lệch:».
  - Trọn `tests/db`: 60 tệp, 928 ca.
  - `npm run build`.
  - `make e2e` (E9): 2430 ca đạt, gac-hydration 0, gac-bien-dich 0, 29,2 phút.
- Nhật ký nằm ở M6-01, thư mục `~/do-chap-chon/r4/thu2-chinh` và `thu2-phu`. Ca đỏ trước nằm ở `do-truoc-2`.

## Eval mang sang (G đồng ý 20/12)

- E6 (ui-check). Đường đo `src/modules/imports/ui/**`. Diff từ `bb0d4686f` tới `a10e1a788` chỉ chạm:
  - `src/modules/imports/table.ts`;
  - hai tệp thử (`tests/nhap-tep-gia-tri-nhom.test.ts`, `tests/db/nhap-tep-gia-tri-nhom.db.test.ts`);
  - hồ sơ.
  Diff không chạm tệp nào trong `ui/`, nên màn hỏi nhóm vẫn là màn đã chụp. Câu hỏi chỉ khác khi có ô tên người viết hoa và viết thường cùng cột, mà tệp mẫu của E6 không có ca ấy.
- E8 (khuôn). Đường đo `design/patterns/luong-nhieu-buoc.md`, `src/app/(app)/nhap-tep/**/*.tsx`, `src/modules/imports/ui/**/*.tsx`. Diff không chạm tệp nào trong số này. Lượt thử vẫn chạy E8 ở đỉnh này: 0 dòng «lệch:».
