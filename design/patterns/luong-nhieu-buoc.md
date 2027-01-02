---
nhom: luong-nhieu-buoc
doi_tuong: Màn trong App Shell đưa một người qua vài bước nối nhau tới một lần ghi — nạp tệp, ghép, xem trước, áp.
khuon:
  ten: ImportWizard
  nhap: "@/modules/imports/ui"
nhan_dien:
  - "src/app/(app)/nhap-tep/**/*.tsx"
  - "src/modules/imports/ui/**/*.tsx"
mau_dang_chay:
  tep: src/app/(app)/nhap-tep/page.tsx
khe_bat_buoc: [heading, stepper, body, footer]
cam_ngoai_khuon: [Card]
ngoai_le:
  - tep: src/modules/imports/ui/paste-add-dialog.tsx
    ly_do: "Hộp xem trước khi dán vào dòng trống của Bảng hàng (hàng 12b) — một hộp thoại một lần áp mở trên lưới, không có thanh bước; nó gọi lại phép đọc và lần nhập của ImportWizard chứ không phải một màn nhiều bước."
  - tep: src/modules/imports/ui/paste-add-provider.tsx
    ly_do: "Lớp context bọc quanh lưới Bảng hàng để dòng trống mở hộp dán (hàng 12b) — không vẽ màn nào, chỉ giữ khối dán đang xem."
  - tep: src/modules/imports/ui/read-from-file.tsx
    ly_do: "Khối «Đọc từ tệp» (hàng NT-A) — một vùng trong thân bước «Chọn tệp» do ImportWizard vẽ: nút trang, nút gộp, bản xem nhanh mười dòng; chỉ có một tiêu đề vùng nhỏ cho trình đọc màn, không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai ngoại lệ này ở lượt chấm 1; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/column-mapping.tsx
    ly_do: "Bảng ghép cột theo trường chuẩn (hàng NT-B) — một vùng trong thân bước «Ghép cột» do ImportWizard vẽ: bảng bốn cột, dòng vàng và ba dòng gập; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai ngoại lệ này trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/held-columns-block.tsx
    ly_do: "Khối cột chưa vào sàn (hàng nap-tep-cot-la-cho-bam-giu) — một vùng dưới bảng ghép trong thân bước «Ghép cột» do ImportWizard vẽ: các cột chờ, mỗi cột một dòng, nút giữ và nút bỏ; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ bảng ghép cột của NT-B; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/value-questions.tsx
    ly_do: "Các câu hỏi về giá trị và mã (hàng NT-C) — một vùng trong thân bước «Giá trị và mã» do ImportWizard vẽ: câu hỏi kèm lý do, dòng dữ liệu người, nút chọn dòng của mã trùng; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A và bảng ghép cột của NT-B; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/asked-reasons.tsx
    ly_do: "Dòng tổng các ô cần người theo lý do (hàng NT-C) — một vùng trong thân bước «Xem trước» do ImportWizard vẽ: một danh sách chữ dưới bốn số đếm; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A và bảng ghép cột của NT-B; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/file-pick.tsx
    ly_do: "Khung chọn tệp (hàng NT-P) — một vùng trong thân bước «Chọn tệp» do ImportWizard vẽ: khung thả có nút «Chọn tệp», rồi một dòng tên tệp với «Đổi tệp»; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/file-context.tsx
    ly_do: "Khối «Tệp này nói về đâu?» (hàng NT-D) — một vùng trong thân bước «Chọn tệp» do ImportWizard vẽ: bốn dòng cùng dạng với bảng ghép cột, mỗi dòng một giá trị, một ví dụ, một dấu và một nguồn; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A và bảng ghép cột của NT-B; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
  - tep: src/modules/imports/ui/supplement.tsx
    ly_do: "Khối «Tệp không có, máy bổ sung theo chuẩn» (hàng NT-D) — một vùng dưới bảng ghép trong thân bước «Ghép cột» do ImportWizard vẽ, vẽ bằng chính các dòng của khối bối cảnh; không có thanh bước, tiêu đề màn hay chân bước riêng, nên nó không phải một màn nhiều bước. Máy khai trước lượt chấm, theo tiền lệ khối «Đọc từ tệp» của NT-A và bảng ghép cột của NT-B; chủ kho xác nhận hay đảo ở Cổng Bằng chứng."
nhan_viec: Đầu chủ đưa tệp hàng đang dùng vào Bảng hàng, xem trước từng ô và hoàn tác được cả lần nhập
---

Họ màn Luồng nhiều bước (`luong-nhieu-buoc` trong `design/screens/`, hàng 11). Khuôn và nhận diện ở trên do bộ đọc bản đồ
khuôn của kit đọc; bốn mục Triết lý, Màn mẫu, Khổ so, Mặt so do lưới chứng minh màn của kho đọc
(`tools/proof_gate/check.py`, quyết định 0019).

## Triết lý

Một khung, một thanh bước ngang ở trên, thân bước ở giữa, chân bước với «Quay lại» và «Tiếp» ở dưới (khối ReUI
`solution-crm-6`, chủ kho chọn lối A ở Cổng Phạm vi hàng 11 ngày 2026-11-17). Bước sau chỉ mở khi bước trước xong; con
số trên màn là con số máy chủ trả, màn không tự đếm. Dưới 768 px màn nói thẳng là dùng trên máy tính.
Khung chọn tệp ở bước đầu chỉ có nút viền: «Chọn tệp» khi chưa có tệp, «Đổi tệp» ở dòng tên tệp; nút đặc của bước là
«Tiếp» ở chân bước (chủ kho chọn ở Cổng Bằng chứng hàng NT-P, 2026-12-22).

## Màn mẫu

Màn: nhap-tep

Màn Nạp tệp (hàng 11) là màn mẫu: tệp chứng minh `_acceptance/nhap-excel/chung-minh-man.md`.

## Khổ so

360, 414, 1024, 1440

## Mặt so

- Khung và thanh bước
- Bảng ghép và lưới xem trước
- Dấu của ô và lý do
- Nút chân bước
- Mất mạng, xung đột, hoàn tác
- Điện thoại
- Chữ và nhãn

## Dùng khi

Việc phải đi qua vài bước theo thứ tự rồi mới ghi một lần, và người cần thấy trước điều sẽ ghi: nạp tệp, nhập lại cập nhật.

## Không dùng

Biểu mẫu một bước (dùng hộp biểu mẫu), sửa trên ô (dùng Lưới), cấu hình nhiều phần không theo thứ tự (dùng Danh sách
khung).

## Ví dụ sai

```tsx
<Card>
  <Tabs>…</Tabs>
</Card>
```

Dựng các bước bằng thẻ tab trong một thẻ: người nhảy bước tuỳ ý, bước sau chạy trên dữ liệu bước trước chưa xong, và mất
thanh bước của họ.
