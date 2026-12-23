---
type: note
title: Thử câu đọc LATERAL cho trạng thái của Hôm nay (nhánh nháp, không gộp)
---

# Thử câu đọc LATERAL cho trạng thái của Hôm nay

Nhánh nháp cục bộ `nhap/e10-lateral` (5264b86b5, không đẩy, không gộp — lệnh G 21/12: `today-read.ts` ngoài vùng, trúng OOS-2).
Câu `STATUS_EVENTS` viết lại: `unnest($1::uuid[])` rồi `cross join lateral` một `distinct on` theo từng căn; kết quả và thứ tự
giữ nguyên.

## Vì sao cần

Sau 063, phần «dùng listing_events_listing_idx» của E10 (bài đã ký của DT-3) chập chờn: bộ lập kế hoạch lật sang
`listing_events_company_idx` — 2/6 lần trên Studio, lần đầu trên Mini. Gốc: vế `change ? 'standardStatus'` mang độ chọn lọc
mặc định 0,1% nên planner ước 1 dòng, hai đường gần ngang giá; trước 063 cái giá app.allowed từng dòng che dao động ấy.
Đã thử và loại: statistics 1000 trên listing_id (vẫn 2/6), chỉ mục (company_id, listing_id, …) (4/8).

## Số đo

| Nơi | Câu | Dùng chỉ mục theo căn | Trung vị E10 |
|---|---|---|---|
| Mini M6 | trước 063 | có | 238 ms |
| Mini M6 | 063, câu cũ | lật ngay lần đầu | 64 ms |
| Studio | 063, câu cũ | 4/6 (và 4/6, 4/8 khi thử cách khác) | 15–25 ms |
| Studio | 063, câu LATERAL | 6/6 | 30–83 ms |
| Mini M6 | 063, câu LATERAL | **10/10** | **67–72 ms** |

Bài so kết quả (`tests/db/nhap-lateral-so.db.test.ts` trên nhánh nháp): câu LATERAL ra đúng các dòng và đúng thứ tự của câu cũ
trên các ca khó — một căn qua nhiều trạng thái, hai việc cùng thời điểm (seq phân xử), việc khác loại, việc thiếu
standardStatus, đích trạng thái rỗng, căn của sàn B, mã căn không có. Đạt trên Studio và Mini.

## Kết quả từng lần trên Mini M6

```text
so-ket-qua:       Tests  1 passed (1)
lan 1: Tests  1 passed trung vị 68 ms
lan 2: Tests  1 passed trung vị 68 ms
lan 3: Tests  1 passed trung vị 68 ms
lan 4: Tests  1 passed trung vị 69 ms
lan 5: Tests  1 passed trung vị 72 ms
lan 6: Tests  1 passed trung vị 71 ms
lan 7: Tests  1 passed trung vị 69 ms
lan 8: Tests  1 passed trung vị 67 ms
lan 9: Tests  1 passed trung vị 71 ms
lan 10: Tests  1 passed trung vị 68 ms
```
