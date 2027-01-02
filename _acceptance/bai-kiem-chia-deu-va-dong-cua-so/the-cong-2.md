# Thẻ ký Cổng Bằng chứng · CI chia `e2e-db` thành 16 phần, bài kiểm bớt đỏ oan

> Hồ sơ `bai-kiem-chia-deu-va-dong-cua-so`, chủ kho duyệt phạm vi ngày 31/12/2026. PR: https://github.com/phanlemanh/onehub-inventory/pull/491
> Bản được chấm: `7a1aaca90`. Vòng một, 1/1/2027, 17:41 tới 19:02. Kết luận của máy: **CHỜ ANH QUYẾT**. Mọi phép xanh, còn một chỗ hở trong tiêu chí AC-12.

## Cần anh một dòng, rồi một cú bấm

**Câu hỏi: ghi chỗ hở ấy thành giới hạn rồi ký, hay trả lại để máy sửa?**

**Khuyến nghị: ký.** Hàng này không phạm điều mà phép canh bỏ sót. Trả lại thì phải chấm lại trọn một vòng, khoảng 80 phút máy.

Các ô đã điền theo khuyến nghị; anh thay `___` bằng `ký` hoặc `trả lại: sửa phép canh AC-12`. Gõ `ký` nghĩa là nhận chỗ hở của AC-12 làm giới hạn đã biết.

```text
/acceptance-gate:signoff bai-kiem-chia-deu-va-dong-cua-so Ngoài-1: ghi Known limits; Ngoài-2: ghi Known limits; Ngoài-3: ghi Known limits; Ngoài-4: ghi Known limits; Ngoài-5: ghi Known limits; cắt/hoãn: đồng ý cắt; Treo: phê hết; gộp: chưa; ký hay trả: ___
```

**Sau khi ký, anh tự bấm gộp trên GitHub.** PR này đổi `.github/workflows/ci.yml` nên máy không được gộp; vì vậy dòng trên ghi `gộp: chưa`. Máy báo anh khi CI đủ xanh.

## Chỗ hở trong hợp đồng (AC-12, mức vừa)

Lời anh lúc 16:43 ngày 1/1: «cho phép đúng năm dòng nêu trên trang; mọi dòng khác vẫn bị chặn». **Phép canh hôm nay chưa làm trọn lời ấy.**

- **Ba cách nới giờ lọt qua nó:** `test.setTimeout(…)`, `test.slow()`, và hạn viết cùng dòng với bài. Hai bên soát của vòng chấm cùng nêu, nên báo cáo đếm là hai mục.
- **Hàng này không dùng cách nào trong ba cách ấy.** Hai phiên đã đọc riêng toàn bộ phần đổi: dãy K và giám sát.
- **Phép canh này chỉ thuộc hồ sơ này.** Sau khi hàng vào `main`, nó chỉ xét phần `ci.yml` của hàng, không canh bài kiểm của hàng khác. Chỗ hở vì thế không làm yếu việc canh các hàng sau.

| Lối | Được gì | Giá |
| --- | --- | --- |
| **Ghi giới hạn rồi ký** (khuyến nghị) | Đi tiếp ngay: đẩy, chờ CI, anh gộp | Lời hứa của AC-12 dựa vào hai lần đọc bằng mắt ở ba cách ấy |
| **Trả lại để máy sửa** | Máy chặn cả ba cách; bản sửa 12 dòng đã thử ở nháp, không đổi bài kiểm hay `ci.yml` | Khoảng **80 phút máy**, cộng thời gian chờ khe Mini |

**Vì sao sửa một tệp mà tốn cả vòng:** bộ công cụ chấm thấy tệp đo của hồ sơ đổi thì chạy lại cả 12 phép, và luôn chạy lại ba bộ chung. Máy đã tính thử: không phép nào được mang sang. Vòng này mất 81 phút, riêng `make e2e` 57 phút.

## Hàng này làm gì

Người dùng sản phẩm không thấy gì đổi. Hàng này chữa năm chỗ làm bài kiểm đỏ oan ngày 31/12: chạm trần giờ, trình duyệt dồn bộ nhớ, một ca quá hạn, đọc màn khi còn khung chờ, và lệnh đếm mất dòng cuối.

**Vì sao cần:** ở lượt `main` ngày 1/1, một phần mất 148 phút trên trần 150. Phần bị cắt thì cả lượt CI không cho kết luận.

## Bằng chứng chính

| | Trước | Sau |
| --- | --- | --- |
| Số phần của CI | 15 | **16** |
| Phần dài nhất có đăng nhập, khổ 1440 | `co-phien-1440-3`: 148,3 phút | `co-phien-1440-1`: **65,8 phút** |
| Phần dài nhất của cả lượt | `co-phien-1440-3`: 148,3 phút | `bai-db-4`: **97,4 phút** |
| Đỉnh bộ nhớ trình duyệt, 74 bài, cùng MacBook | 11.166 MB | **1.730 MB** |
| Số tiến trình node máy chủ mở, cùng lượt đo | 3.293 | **1.043** |

- **Hai lượt CI:** trước là `main` `f9d60217f`, lượt 53066516979, lần chạy thứ hai. Sau là `5101880da`, lượt 53103493112, chạy đúng một lần, không ai bấm chạy lại.
- **Không mất bài nào, không thêm bài đỏ:** báo cáo có 10.173 bài. 3.229 bài không đạt hay bị bỏ qua, bài nào cũng như thế ở `main`.
- **Trình duyệt thôi chậm dần:** các bài từ `hop-hoi` trở đi chạy bằng 0,83 lần thời gian các bài trước nó; quá 1,3 mới phải báo anh.

## Đọc trước khi ký

1. **`bai-db-4` chỉ còn cách mức 120 phút 23 phút.** Hàng này không chia lại bài cơ sở dữ liệu. Ở lượt `main` đối chiếu phần ấy mất 61,2 phút, và bài loại này còn tăng. Gần chạm thì chia tiếp bằng một việc riêng.
2. **AC-12 thêm sau lời duyệt phạm vi,** để canh câu «không bớt bài, không nới hạn». Ngày 1/1 anh cho nó một ngoại lệ gồm đúng năm dòng; chúng được kê từng dòng theo tệp, tên bài và nội dung.
3. **AC-6 đã vào `main` từ PR 488.** Ở đây nó chỉ được đo lại.
4. **Bảng giờ có một dòng lấy số lớn hơn của hai lần đọc:** `bam-quay-lai.spec.ts`, 1.069 giây; các dòng khác lấy số nhỏ nhất của ba lượt. Bảng cần đo lại khi có thêm nhiều bài mới.
5. **Hai hồ sơ đã ký thành bằng chứng cũ,** không phải một như lúc anh nhận: `mot-hop-doi-nguoi-giu` và `han-gio-bai-trinh-duyet-dai`. Không cần đo lại để gộp.
6. **Phép E9 của hồ sơ `ci-e2e-db-muoi-lam-phan` sẽ đỏ nếu chạy lại,** vì nó đòi `ci.yml` y như bản vá cũ. AC-12 canh thay.
7. **Máy gắn cờ vàng cho E12:** sau khi gộp, nó có thể xanh mà không so gì, vì tự tính điểm rẽ nhánh. Tôi đánh giá là vô hại: E12 có nhánh riêng cho lúc đã vào `main`, kèm phép phá cho đủ 16 phần.
8. **Không so được với mã cũ.** Cả 12 phép đều chạy bằng tệp mới của hồ sơ này, mã cũ không có. Bù lại, E12, E11 và E5 tự phá thử ở mỗi lần chạy.
9. **Lượt chạy thử trước vòng không phải bằng chứng.** Báo cáo chỉ dùng lượt chấm này, lượt CI ở trên và số đo bộ nhớ đã lưu.

## Kết quả

| Phép | Đo điều gì | Kết quả |
| --- | --- | --- |
| E1 | Mỗi tệp bài ở đúng một phần, cả khi bảng giờ sai hay vắng | đạt |
| E2 | Phần nặng nhất không quá 1,1 lần trung bình | đạt |
| E3 | Ba khổ khác và cách chia cũ giữ nguyên | đạt |
| E4 | Cảnh xanh thì đóng mọi cửa sổ nó mở | đạt |
| E5 | Bộ nhớ và số tiến trình đều giảm | đạt |
| E6 | Ca cách ly tách làm ba, đủ khẳng định cũ | đạt |
| E7 | Chờ khung chờ mất rồi mới đọc | đạt |
| E8, E9 | Lệnh đếm và danh sách bài đỏ không mất dòng | đạt |
| E10 | `ci.yml` có đúng 16 phần, trần 150 phút giữ nguyên | đạt |
| E11 | Lượt CI thật: đủ phần, không quá 120 phút | đạt |
| E12 | Không bớt bài, không nới hạn ngoài năm dòng | đạt; có chỗ hở ở trên |
| `make check`, `npm run build`, `make e2e` | Ba bộ chung | đạt |

## Mục ngoài hợp đồng

Năm mục này chưa qua bước phản bác của máy.

| Mục | Mức | Nói gì | Khuyến nghị |
| --- | --- | --- | --- |
| Ngoài-1 | nhẹ | Hai chỗ trong một tệp bài kiểm còn ghi 11 phần trình duyệt, đúng là 12. | ghi giới hạn |
| Ngoài-2 | nhẹ | Dòng hướng dẫn của bộ đo bộ nhớ gọi sai tên tệp. | ghi giới hạn |
| Ngoài-3 | nhẹ | Bộ đo bộ nhớ chết giữa chừng thì không báo, đỉnh có thể thấp giả. Không có dấu hiệu hai lượt đã lưu bị như vậy, nhưng từ số đã lưu cũng không loại trừ được. | ghi giới hạn |
| Ngoài-4 | vừa | E12 chỉ đếm bài và phép so bị mất ở sáu tệp kê tay; xoá bài ở tệp khác thì nó vẫn xanh. Hàng này không xoá tệp bài nào, và máy đã soát riêng mọi tệp bài nó sửa: không mất bài hay phép so nào. | ghi giới hạn |
| Ngoài-5 | nhẹ | E7 thử phép chờ trên trang mô phỏng, không phải màn thật. | ghi giới hạn |

## Cắt, hoãn

- Khoảng 17 tệp bài khác cũng mở cửa sổ mà không đóng đủ: đo lại sau hàng này.
- Không nâng trần 150 phút, không bớt bài, không cho chạy lại thêm.
- Không đo lại các hồ sơ đã ký dựa vào những tệp này.

## Giới hạn đã biết

- Chưa chứng minh được vì sao trình duyệt chậm dần từ `hop-hoi` trên máy GitHub.
- Chưa chứng minh lần đỏ «mong 'Bảng hàng', thay []» ở MacBook là do khung chờ; lần ấy không giữ vết.
- Mỗi lượt CI đầy đủ dùng thêm một máy GitHub.
- Tệp bài mới chưa có trong bảng giờ được tính 180 giây, nên các phần lệch dần tới khi đo lại.

## Sau chữ ký

1. Máy ghi chữ ký và các giới hạn, rồi đẩy lên PR đúng một lần.
2. CI chạy lại các mục bắt buộc. `gate` đang đỏ vì chưa có chữ ký.
3. Máy báo khi đủ xanh, anh bấm gộp.
