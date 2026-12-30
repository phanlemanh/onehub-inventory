# Thẻ ký Cổng Bằng chứng · CI chia `e2e-db` thành 15 phần

> Hồ sơ `ci-e2e-db-muoi-lam-phan`, chủ kho duyệt phạm vi và kế hoạch ngày 30/12/2026. PR: https://github.com/phanlemanh/onehub-inventory/pull/477
> Bản được chấm: `01d3d6641`, tức commit `c3c4b3770` của anh cộng số liệu lượt CI. Kết luận của máy: **ĐẠT**, vòng chấm một, 30/12, 20:03 tới 21:11.

## Cần anh một dòng, rồi một cú bấm

**Dòng ký.** Các ô đã điền theo khuyến nghị; anh thay `___` bằng `ký` hoặc `trả lại: <lý do>`.

```text
/acceptance-gate:signoff ci-e2e-db-muoi-lam-phan Ngoài-1: ghi Known limits; Ngoài-2: ghi Known limits; Ngoài-3: ghi Known limits; Ngoài-4: ghi Known limits; Ngoài-5: ghi Known limits; Ngoài-6: ghi Known limits; Ngoài-7: ghi Known limits; Ngoài-8: chấp nhận, không sửa; Ngoài-9: chấp nhận, không sửa; Ngoài-10: chấp nhận, không sửa; cắt/hoãn: đồng ý cắt; Treo: phê hết; gộp: chưa; ký hay trả: ___
```

**Rồi anh tự bấm gộp trên GitHub,** khoảng 50 phút sau khi ký. PR này đổi quy trình CI nên máy không được gộp; vì vậy dòng trên ghi `gộp: chưa`.

**Khuyến nghị: ký.** Việc chia phần đạt trên lượt CI thật. Mười mục còn lại là chỗ hở của phép đo và bài kiểm, không mục nào chạm người dùng hay dữ liệu.

## Hàng này làm gì

Trên CI, bài trình duyệt có đăng nhập và bài cơ sở dữ liệu chạy trong **15 phần** thay cho 11. Khổ 1440 từ hai thành bốn phần, bài cơ sở dữ liệu từ hai thành bốn phần. Trần 150 phút giữ nguyên. Không bớt bài, không nới bài nào. Người dùng sản phẩm không thấy gì đổi.

**Vì sao cần:** phần dài nhất đã chạm trần. Một phần bị cắt thì cả lượt CI không cho kết luận, phải chạy lại từ đầu.

## Bằng chứng chính: lượt CI thật

| | Trước, 11 phần (`b62b38b55`, lượt 52656444810) | Sau, 15 phần (`c3c4b3770`, lượt 52733034419) |
| --- | --- | --- |
| Dài nhất trong nhóm cơ sở dữ liệu | `bai-db-1`: 148 phút | `bai-db-1`: **89,9 phút** |
| Dài nhất ở khổ 1440 | `co-phien-1440-2`: 136 phút | `co-phien-1440-2`: **85,9 phút** |
| Số phần bị cắt | 0 ở lượt này; `bai-db-1` bị cắt ở lượt `main` kế tiếp | **0**, cả 15 phần xanh |

Hợp đồng đòi: đủ 15 phần, không phần nào bị cắt hay quá 120 phút. **Đạt, còn cách 30 phút.** Lượt này chạy đúng một lần, không ai bấm chạy lại; mỗi bên mới đo một lượt.

- **Không bài nào đỏ, không bài nào mất.** Mọi bài của kho có mặt đủ ở từng khổ của nó.
- **2.625 lượt bài bị bỏ qua có chủ ý,** ở lượt `main` đối chiếu cũng bị bỏ qua. Trong đó 48 bài không chạy ở đâu trong CI; dãy C đếm là 41 bài chỉ chụp ảnh và 7 bài khác. Trước khi chia đã như vậy.
- **Hai ca trượt lần đầu, đạt khi CI tự chạy lại:** một ca của `hom-nay-quyen.spec.ts` và ca E7 của `goi-y-tra-loi-cong-tac.spec.ts`. Giám sát đánh giá không do việc chia phần.
- **Dãy C đọc độc lập báo cáo gốc:** đủ 324 tệp bài, số ca từng tệp giống hệt lượt 11 phần của PR 472.

## Đọc trước khi ký

1. **Có một mục mức nặng ở cách đo (Ngoài-6).**
   - Phép E8 không so từng bài của phần `khong-phien`, phần không đăng nhập. Mất một bài ở đó thì E8 vẫn xanh.
   - Người soát ghi mức nặng. Máy xếp ngoài hợp đồng nên không chặn kết luận, với lý do: mục này chỉ ra phép đo có chỗ hở, không chỉ ra bài nào thật sự vắng; «chưa chắc thì xếp ngoài».
   - Em đo thẳng trên báo cáo của chính lượt CI ấy: kho liệt kê 1.020 bài, báo cáo có đúng 1.020; 572 đạt, 448 bỏ qua, 0 đỏ.
   - Bản sửa phép đo đã viết và phá thử ở bản sao, được giám sát duyệt trước theo luật 54 cho ca vòng một không đạt. Vòng một đạt nên **không áp**.
2. **`e2e-db` đỏ không tự chặn việc gộp.** Nó không nằm trong các mục bắt buộc trên GitHub. Người bấm gộp phải nhìn ô ấy.
3. **Lượt `main` dùng để đối chiếu thiếu một báo cáo.** Lượt 52662468021 chốt trước khi có lượt CI của hàng này; `bai-db-1` của nó bị cắt ở phút 150. Vì vậy câu «y như ở `main`» chỉ nói về bài bị bỏ qua. Phần thiếu, 1.564 bài, dãy C so với lượt của PR 472 và thấy giống hệt.
4. **Hồ sơ đổi sau khi anh duyệt,** nhưng phạm vi và chín tiêu chí không đổi chữ nào.
   - Thêm hai giới hạn: `make bai-do` đọc lượt CI cũ thì báo thiếu báo cáo; bước đếm mới chưa từng xanh trên báo cáo thật trước lượt CI này. Ở lượt này nó xanh.
   - Phép E2 đo chặt hơn: khớp cả với danh sách bài Playwright tự liệt kê, nhờ dãy C soát ra.
5. **Một ca bấm giờ có sẵn đã đỏ một lần và được sửa.** Ca «each part has its own log, result line and seconds» đòi dưới 2 giây, đo được 2 lúc máy bận; bảy lần chạy riêng không dựng lại được, nên nguyên nhân là suy ra. Nay phần đầu ngủ 5,2 giây và mức so là 5; phá kịch bản thì bài vẫn đỏ. Giám sát duyệt theo quyền anh giao ngày 28/12.
6. **Cái giá:** mỗi lượt CI đầy đủ dùng thêm bốn máy GitHub.

## Kết quả

| Phép | Đo điều gì | Kết quả |
| --- | --- | --- |
| E1 | Mỗi tệp bài cơ sở dữ liệu ở đúng một trong bốn phần | đạt |
| E2 | Mỗi tệp Playwright liệt kê, ở mỗi khổ, chạy ở đúng một phần | đạt |
| E3 | `ci.yml` có đúng 15 phần; trần và các luật đỏ giữ nguyên | đạt |
| E4 | Thiếu hay trùng một báo cáo cơ sở dữ liệu thì đỏ, nêu tên | đạt |
| E5 | Một tệp vắng ở riêng một khổ thì đỏ, nêu tên | đạt |
| E6 | Báo cáo của bài có ảnh không trùng tên với phần nào | đạt |
| E7 | Lệnh trên máy của dãy chạy đúng 15 phần của CI | đạt |
| E8 | Lượt CI thật: đủ phần, không quá 120 phút, đủ bài | đạt; chỗ hở ở Ngoài-6 |
| E9 | Không bớt, không nới bài nào | đạt |
| `make check` | Bộ kiểm chung | đạt |
| `npm run build` | Bản dựng | đạt |
| `make e2e` | Bài trình duyệt không đăng nhập | đạt: 3.539 xanh, 3.821 bỏ qua, 0 đỏ |

- **Trước commit của anh,** `make check` trọn đã chạy ở một bản sao: 23.255 bài xanh, 8 bỏ qua, 0 đỏ.
- **Trên GitHub,** `quick` và `check` xanh ở đúng commit của anh. `gate` chỉ còn đỏ vì chưa có chữ ký; em đã chạy ba bước của nó tại máy.

## Mục ngoài hợp đồng

Lỗi có thật nhưng nằm ngoài chín tiêu chí. Các mục này chưa qua bước phản bác của máy.

| Mục | Mức | Nói gì | Khuyến nghị |
| --- | --- | --- | --- |
| Ngoài-1 | vừa | `make bai-do` nói «không có bài đỏ» khi mất cả bốn báo cáo cơ sở dữ liệu. Bước đếm của CI vẫn đỏ ở ca ấy. Lỗ có từ trước; giám sát đã ghi vào việc sau 31/12. | ghi giới hạn |
| Ngoài-2, Ngoài-3 | nhẹ, vừa | E8 có thể bỏ sót một bài đỏ trùng tên với một bài xanh. Lượt đang lưu có 0 dòng đỏ trên 8.963. | ghi giới hạn |
| Ngoài-4 | nhẹ | E8 có thể tính lượt bài có ảnh thay cho lượt thường ở khổ 1440. Em bỏ lượt ảnh ra đếm lại: vẫn đủ bài. | ghi giới hạn |
| Ngoài-5 | nhẹ | Lấy số liệu của một lượt CI khác mà không xoá bộ cũ thì hai bộ có thể lẫn. Lần này chỉ lấy một lượt. | ghi giới hạn |
| Ngoài-6 | **nặng** | E8 không so từng bài của phần `khong-phien`. Đo thẳng: đủ 1.020 trên 1.020. | ghi giới hạn |
| Ngoài-7 | vừa | E9 không thấy khi một bài kiểm dạng bảng mất vài hàng. Em đếm từng hàng: năm tệp có 261 ca ở `main`, nay 319, không khối nào giảm. | ghi giới hạn |
| Ngoài-8 | vừa | E3 khai đã thử ca «phần bị cắt mà coi như xanh», nhưng lệnh của E3 không chạy ca ấy. Ca ấy nằm trong bộ bài chung mà `make check` chạy. | không sửa |
| Ngoài-9 | nhẹ | Một ca phá không thử đúng lỗi mà tên nó nói. | không sửa |
| Ngoài-10 | nhẹ | Tên một bài kiểm nói quá điều nó xác nhận. | không sửa |

## Giới hạn đã biết

- **CI hằng ngày không thấy một bài lẻ bị bỏ qua thêm.** Bước đếm chỉ đòi mỗi tệp có ít nhất một ca đạt, cộng 448 bài giao nhận. E8 thấy được, nhưng chỉ chạy lúc chấm.
- Việc tổng `e2e-tong` không chạy trên PR, chỉ chạy ở `main`.
- Khổ 1440 không có cảnh báo sắp chạm trần; chỉ các phần cơ sở dữ liệu có.
- Số phút sau khi ZL-8 vào `main` là số ước. Phần nào gần trần thì chia lại bằng một việc riêng.
- Hai phép E6 và E8 của hồ sơ cũ `ci-bai-db-ba-luong`, cùng E6 của `bo-thu-dang-nhap-duoi-tran`, sẽ đỏ nếu chạy lại trên mã mới, vì chúng ghi cứng số phần cũ. Không cần ghim lại để gộp.

## Cắt, hoãn

- Không sửa bài đỏ sẵn như `hom-nay-quyen.spec.ts`.
- Không nâng trần 150 phút, không bớt bài, không cho chạy lại thêm.
- Không tự cân các phần theo số phút.
- Việc `e2e` của `main` đã chia ở PR 472.

## Treo: quyết định ghi sau Cổng Phạm vi

- Dòng 8 của sổ: kịch bản được sửa trước khi viết bài kiểm, khác bước 1 của kế hoạch anh duyệt. Bài kiểm viết ngay sau đó; mỗi điều hứa có phép phá làm bài đỏ đúng lời.
- Dòng 9: nới khoảng cách của ca bấm giờ (mục 5 ở trên).

## Sau chữ ký

1. Máy ghi chữ ký, đẩy số liệu và báo cáo lên PR đúng một lần.
2. Các mục bắt buộc trên GitHub chạy lại khoảng 50 phút: `check`, `gate`, `autonomy`, `secret-scan`, `conventional-title`, `conventional-commits`. Bài `e2e-db` dùng lại kết quả xanh vì hồ sơ không phải thứ nó đọc.
3. Em báo khi đủ xanh, anh bấm gộp. Trước lúc ấy không PR nào khác vào `main`.
