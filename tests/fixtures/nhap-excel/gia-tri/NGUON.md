# Nguồn bộ tệp thử của hàng NT-C (nap-tep-doc-dung-gia-tri)

Dữ liệu mẫu `[Tên]`, `0900 000 0xx`, không dữ liệu thật.

- `nhieu-lo.xlsx` — 260 dòng, hai lô ghi; do `tao.ts` ghi (`npx tsx tests/fixtures/nhap-excel/gia-tri/tao.ts`). Lô đầu quá
  nửa giá là số trần, lô sau riêng nó thì không. Một ô giá là ngày thật của Excel. Ba mã trùng: dòng 3 và 10, 5 và 250
  (một căn danh mục viết hai cách), 7 và 255 (khác hoa thường).
- `viet.csv` — mọi cách viết ngày và số của AC-4, viết tay.
- `khong-chac.csv` — ba dòng, viết tay: hai ô ghi chú có dãy số có thể là số điện thoại (tiền lẻ), một ô thường. E7
  đưa ô dòng 1 vào tin bằng bàn phím, để ô dòng 2 ngoài.
- `sach.csv` — không ô nào thuộc các luật mới, viết tay.
- `dap-an.json` — đáp án, viết tay từ hợp đồng trước khi có mã, không sinh từ `markTable`. Trong một cột, chữ của ô quyết định
  kết quả, nên đáp án ghi theo chữ: `[dấu, giá trị, lý do]`. Số dòng đếm từ 1, dòng ngay dưới tiêu đề.
- `sach-truoc.json` — bảng `markTable` trả cho `sach.csv` trên mã `a2c25e29b`, chụp trước khi sửa.

Giới hạn: máy dựng không có Excel; ngày trong `nhieu-lo.xlsx` là số ngày kèm kiểu ngày do `xlsx-sinh.ts` viết.
