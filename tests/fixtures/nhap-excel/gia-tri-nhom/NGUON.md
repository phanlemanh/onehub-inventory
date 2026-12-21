# Nguồn bộ tệp thử của hàng NT-C2 (nap-tep-gia-tri-theo-nhom)

Không dữ liệu người: chỉ mã căn giả `GN-001…GN-053` và chữ pháp lý, hoàn thiện.

- `nguon.csv` — gõ tay: 53 cách viết pháp lý (mỗi cách một dòng) và 26 cách viết hoàn thiện (lặp theo dòng). Danh sách lấy
  từ phép đo nháp ở bước thiết kế (cùng 53 và 26 cách viết của hợp đồng, mục Đường đo).
- `phap-ly-hoan-thien.xlsx` — `nguon.csv` đổi một lần bằng `npx tsx tests/fixtures/nhap-excel/gia-tri-nhom/tao.ts`; kịch bản
  chép ô nguyên văn, không biết gì về nhóm.
- `dap-an.json` — đáp án viết tay theo luật nhóm của Hỏi-1, không sinh từ mã: 20 nhóm pháp lý, 13 nhóm hoàn thiện, và trường
  «Hoàn thiện» bốn lựa chọn của sàn B (9 nhóm ngoài bốn lựa chọn). Cách viết đầu là cách viết nhiều ô nhất của nhóm, hoà thì
  cách viết gặp trước.
