# Quét lớp «chỗ hiện mức đủ mà mẫu số còn cố định» (0056 L3, S4 lượt 5)

Phát hiện lượt 5, trong hợp đồng (AC-7): đầu chế độ Gọi hiện mức đủ là `${done}/5`. Từ DT-7, mẫu số phải là `need` của
`completeness()`, tính theo loại hình. AC-7 đòi «cùng một luật ở mọi chỗ hồ sơ đếm».

Lớp lỗi: một chỗ trong sản phẩm hiện con số mức đủ với mẫu số viết tay, hoặc với mẫu số không đọc từ `completeness().need`.

Lệnh tìm lại:

- Chỗ gọi luật đếm: `grep -rn "completeness(" src --include='*.ts' --include='*.tsx' | grep -v '\.test\.'`
- Chỗ viết tay mẫu số 5: `grep -rnE '\}/5|/5`|/5"|out of 5' src --include='*.ts' --include='*.tsx' | grep -v '\.test\.'`
- Chỗ đọc khối mức đủ: `grep -rln "completeness\|Completeness\|MISSING_PART\|missingParts\|isListingPart" src --include='*.ts' --include='*.tsx' | grep -v '\.test\.'`

| Chỗ | Đọc mẫu số từ đâu | Kết luận |
| --- | --- | --- |
| `src/modules/listings/ui/listing-record-full.tsx:565` (dòng «Đủ thông tin · have/need» của hồ sơ) | `done.need` của `completeness()` | đúng |
| `src/modules/listings/ui/listing-record-full.tsx:570–577` (thanh tiến độ và số «have/need») | `done.need` | đúng |
| `src/modules/listings/ui/record-parts/call-mode-copy.ts:26` (đầu chế độ Gọi) | viết tay `5` | **lỗi lượt 5**: nay đọc `need` do `callHead()` mang theo |
| `src/modules/listings/ui/record-parts/call-mode-rules.ts:85` (`callHead`) | bỏ mất `need` | **cùng lỗi**: nay mang `{ done, need, missing }` |
| `src/app/(app)/proto/ghi-cuoc-goi/call-proto.tsx:303`, `src/app/(app)/proto/can-cu-tra-gia/call-proto-14b.tsx:318` | `5 - missing.length}/5` trên dữ liệu mẫu viết tay | ngoài lớp: trang thử thiết kế, không gọi `completeness()` và không đọc lần chào nào |
| `src/app/(app)/inventory/page.tsx:129` | chỉ là nhãn chữ, không có số | ngoài lớp |
| `src/modules/listings/ui/record-parts/order.ts`, `ready.tsx`, `ui/unit-fields.ts` | chỉ chú thích hoặc chọn dòng «Chưa có», không hiện con số | ngoài lớp |

Kết quả: hai chỗ thuộc lớp, cùng một lỗi, đã sửa ở lượt này. Mọi chỗ khác đã đọc `need` hoặc không hiện con số mức đủ.

Ca đỏ trước, xanh sau:

- `tests/bo-truong-theo-loai-hinh-man.test.tsx`, ca «E9 · the call head counts by the kind, as the record (S4 round 5)».
  Bài vẽ thật chế độ Gọi cho Căn hộ, Nhà phố và căn chưa rõ loại. Trước khi sửa, đầu Gọi hiện «5/5 · thiếu Nội thất,
  Pháp lý, Tài chính, Hiện trạng» trong khi đúng là 5/9, và «1/5» trong khi đúng là 1/6.
- `tests/bo-truong-theo-loai-hinh-du.test.ts`, «one rule for the record and the call mode». Bài nay so cả `need`. Trước
  khi sửa đỏ 19 ca.

Kết quả chạy ở `evidence/do-ca-do-luot-5.txt`.
