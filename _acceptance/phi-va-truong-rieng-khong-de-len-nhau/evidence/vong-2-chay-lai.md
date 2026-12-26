# Vòng 2: bốn phép chạy lại một lần (26/12)

Vòng 2 chấm commit 4ee85696f trên Mini M6-01, phán quyết TRẢ LẠI vì đúng bốn phép: E1, E2, E3 và `make check`. Phán quyết ấy giữ nguyên trong sổ chạy. Không sửa mã, không sửa bài thử giữa lần đỏ và lần chạy lại.

| Phép | Vòng 2 | Chạy lại, một lần | Nguyên nhân lần đỏ |
| --- | --- | --- | --- |
| E1 | thoát 1, chưa ca nào chạy | thoát 0, 38 giây | người vận hành gỡ Postgres `a2` (cổng 5584) sau khi chụp ảnh rồi bấm vòng mà không dựng lại |
| E2 | thoát 1, chưa ca nào chạy | thoát 0, 27 giây | như E1 |
| E3 | thoát 1, chưa ca nào chạy | thoát 0, 24 giây | như E1 |
| `make check` | thoát 2, đỏ 1 trong 16.089 bài | thoát 0, 342 giây, 16.083 đạt, 6 bỏ qua | bài thử đua với máy lúc máy bận; đỏ khi có việc phụ chạy cùng lúc |

**E1, E2, E3.** Lần đỏ in `connect ECONNREFUSED 127.0.0.1:5584`. Trước khi chạy lại đã thấy cổng 5584 mở, và ca `phi-doc-mot-ban` của E1 xanh.

**`make check`.** Bài đỏ là `src/modules/company-config/ui/fee-part.test.tsx`, dòng 512, `expect(note()).toBeNull()`. Câu báo bỏ qua cú bấm trong 600 ms đầu, tính từ lúc hiệu ứng của nó chạy. Bài thử chỉnh đồng hồ rồi bấm, không chờ hiệu ứng ấy.

- Dựng lại được: giữ bộ lịch của React chậm 300 ms từ lúc câu báo hiện thì bài đỏ đúng dòng 512, đúng câu ấy (5 ca đỏ). Không giữ thì xanh 29/29.
- Lúc máy yên, tệp ấy như ở commit được chấm chạy 30 lần, xanh 30.
- Trong lần đỏ (13:43 đến 13:48), M6-01 còn chạy bài đo hoàn tác của hàng giá do chính người vận hành mở, và hai việc nhẹ của dãy khác. Đỏ vì chạy việc phụ cùng lúc.
- Bài thử CHƯA sửa ở commit được chấm. Nó được sửa sau chữ ký, ở lần ghép `main`, rồi chạy lại cùng các phép máy: cú bấm «Lưu» trong bài chạy trong `act`. Chỉ thêm phần chờ; mức 600 ms và mọi câu đòi giữ nguyên. Bản nháp xanh 29/29, cả khi giữ chậm 300 ms, còn bản chưa sửa thì đỏ khi giữ chậm.

Căn cứ: luật 48 mục 3 của đợt, lời chủ kho 21/12 12:08Z «Luật 48 mục 3 áp cho đỏ do hạ tầng».

## Tổng số lần chạy ở commit này

Lượt ra báo cáo (14:55 đến 15:03, cùng ngày, trên M6-01) được bộ công cụ đánh số 3. Đây không phải vòng chấm thứ ba: mã không đổi, chỉ chạy lại bốn phép đỏ để bộ công cụ viết được báo cáo. E4 chạy kèm vì là cặp của E3 ở AC-3.

| Phép | Vòng 2 | Chạy lại một lần | Lượt ra báo cáo | Tổng |
| --- | --- | --- | --- | --- |
| E1 | đỏ | xanh | xanh | 3 |
| E2 | đỏ | xanh | xanh | 3 |
| E3 | đỏ | xanh | xanh | 3 |
| `make check` | đỏ | xanh | xanh | 3 |
| E4 | xanh | không chạy | xanh | 2 |

Ngoài ra, riêng tệp `fee-part.test.tsx` chạy 30 lần, xanh 30. E5 đến E10, build và `make e2e` chạy một lần ở vòng 2, xanh, rồi mang sang. Build và `make e2e` do dãy A điền tay, vì kho chưa khai phần nào của mã thuộc hai bộ ấy.
