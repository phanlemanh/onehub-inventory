# Thiết kế: don-bai-chap-chon (CM-6)

## Vì sao đỏ mà mã không sai

Bốn lớp, mỗi lớp một nguyên nhân riêng. Không lớp nào chữa bằng thử lại.

1. **Tranh cổng.** Nạp `playwright.config.ts` hay `playwright.db.config.ts` là giữ một cổng trong thư mục tạm của lượt vitest, trừ khi `E2E_PORT` hay
   `E2E_DB_PORT` đã đặt. `cong-chay.test.ts` chờ một cổng tính sẵn; bài khác trong cùng lượt đang giữ cổng ấy thì `giuCong` nhích sang cổng kế
   và bài báo «khong dung chonCong». Va chạm chỉ xảy ra trong một lượt vitest; lượt e2e thật và dãy khác dùng thư mục khác.
   Sửa gốc: bài kiểm cổng nạp cấu hình với thư mục tạm riêng. Đã thử hai chiều ngày 22/12 trên bản sao: mọi cổng bị giữ thì bản ở main đỏ 5 ca,
   bản sửa xanh 16/16. Thêm nữa, hai bài chỉ đọc `retries` và `outputDir` đặt sẵn cổng cho cả tệp, như ô cơ hội đòi. Đặt cho cả tệp chứ không
   cho từng lần nạp, vì `thu-muc-ket-qua` nạp hai cấu hình song song và lần xong trước trả môi trường về cho lần sau.
2. **E8 chụp sớm.** Đã sửa ở main (498c755f3). Hồ sơ chỉ chứng rằng bước chờ ấy là thứ giữ cho ca xanh.
3. **Ca vitest sát trần 20 giây.** #400 sửa gốc: báo cáo vòng đời thôi đọc lại một tệp hàng trăm lần. Hồ sơ chỉ đo lại cả lớp.
4. **Ca e2e sát trần 30 giây.** Mỗi ca mở trang nhiều lần, hoặc quét trợ năng nhiều trạng thái. Ví dụ `khung-luoi-3.spec.ts:259`: tám lần
   mở, mỗi lần 2–5 giây. Trên runner hai lõi tổng thời gian chạm trần dù không bước nào treo.
   Sửa: `test.setTimeout(90_000)` ở đầu thân ca.

## Bảng 13 chỗ của AC-4

Giây lớn nhất trong bốn lượt CI, và trong đường nền ngày 22/12 trên Studio (hai bộ e2e chạy cùng lúc).

| Chỗ (`tests/e2e/`, dòng ở main 2973a26ac) | Cỡ | CI | Studio | Đã đỏ |
|---|---|---|---|---|
| `sua-thong-tin-can.spec.ts:97` | 1024, 1440 | 32,0 | 22,1 | CI |
| `bang-hang-keo-gian-cot.spec.ts:1159` | 1440 | 31,2 | 29,0 | CI |
| `ghi-cuoc-goi.spec.ts:184` | 1024, 1440 | 28,7 | 15,5 | — |
| `khung-luoi-3.spec.ts:259` | 1440 | 28,1 | 31,4 | đường nền |
| `cot-thu-hai-chi-noi-chon.spec.ts:745` | 1440 | 26,0 | 17,8 | — |
| `bang-hang-keo-gian-cot.spec.ts:1077` | 1440 | 25,8 | 14,8 | — |
| `chuan-hoa-mau.spec.ts:111` | 1440 | 25,5 | 18,5 | — |
| `can-cu-tra-gia.spec.ts:136` | 1024, 1440 | 24,8 | 11,6 | — |
| `chuan-hoa-mau.spec.ts:579` | 1440 | 24,6 | 14,6 | — |
| `lien-he.spec.ts:848` (sáng, tối) | 1440 | 24,4 | 21,1 | — |
| `bang-hang-keo-gian-cot.spec.ts:630` | 1440 | 23,3 | 11,9 | — |
| `bang-hang-keo-gian-cot.spec.ts:800` | 1440 | 23,2 | 11,1 | — |
| `ho-so-can.spec.ts:1079` | 1440 | 22,9 | 13,4 | — |

Hai số 32,0 và 31,2 là lượt bị trần cắt, nên thời gian thật của hai lượt ấy không biết được; ở các lượt khác hai ca này xong trong 18–30 giây.
Vì sao 90 giây: gấp ba trần cũ, và là mức 14 chỗ khác của kho đang dùng. 13 chỗ là 22 lần chạy mỗi lượt e2e, tính theo khổ màn.
Giá phải trả: ca treo thật báo đỏ muộn hơn tối đa 60 giây mỗi lần chạy, xấu nhất 22 phút máy nếu tất cả cùng treo. `expect` giữ hạn chờ của nó, nên
phần tử không hiện vẫn đỏ như cũ; riêng một cú bấm hay một lần mở trang không bao giờ xong thì chờ tới 90 giây thay vì 30.

## Vì sao ngưỡng 20 giây

Hai phần ba của trần. Cùng một ca, lượt CI chậm nhất dài gấp tới hai lần lượt nhanh nhất, và khoảng nửa số ca trên 8 giây chênh hơn một lần rưỡi;
ca từ 20 giây trở lên không còn chỗ cho mức chênh ấy. Ngưỡng tính theo CI. Trên Studio quá tải, năm ca của `phim-dau-cot.spec.ts:108` cũng
vượt 20 giây (tối đa 25,3); hồ sơ không sửa chúng và ghi vào hạn chế đã biết.

## Phép đo

- E1 chèn một lớp ghi trước khi Node chạy bài, theo cả tiến trình con, nên không sửa bài để đo bài.
- E4, E5 đọc số đo đã chép vào `so-do/` kèm mã lượt CI; phần «có hạn riêng chưa» đọc trên mã hiện tại bằng bộ phân tích TypeScript.
- Mỗi phép đo có chiều đỏ trên bản ở main hay trên bản sao bị phá đúng một kiểu. Bản đối chứng không chạy được thì tính là đỏ.
