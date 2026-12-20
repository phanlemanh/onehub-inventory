# Quét cả lớp (0056 L3): lối lưu dừng mà không nói gì

Dáng lỗi: giá trị bộ đọc đã nhận nhưng luật `attributeFits` của cửa lưu từ chối, và người dùng không thấy chữ nào. Gặp ở
lượt 1 (hai mục ngoài hợp đồng) và lượt 2 (một mục), cùng tệp `src/modules/listings/ui/draft-unit-values.ts`.

Lệnh quét (tìm lại được):

```bash
grep -rn "typedAttributesFor(\|attributeFits(\|errors: {}" src --include='*.ts' --include='*.tsx' | grep -v '\.test\.'
```

| Chỗ | Khi luật từ chối | Người dùng thấy gì | Kết luận |
| --- | --- | --- | --- |
| `src/modules/listings/ui/draft-unit-values.ts:62` (bản nháp «Thêm căn») | trả `ok: false` với `errors: {}` | không gì cả | **im lặng — đã sửa**: tên trường và câu «Số quá lớn — …» dưới ô |
| `src/modules/listings/add-listing.ts:156` (cửa thêm căn, máy chủ) | trả lỗi 400 `unit-attribute` | dòng lỗi dưới ô mã căn (mục ngoài hợp đồng lượt 1, đã đề xuất known-limits) | có chữ, chỗ chưa đúng |
| `src/modules/listings/save-door.ts:256` (sửa hồ sơ, máy chủ) | trả `rule: attributes` | hồ sơ nói dưới ô bị từ chối (`listing-record-edit.tsx`, `refused`) | có chữ |
| `src/modules/listings/create.ts:53` (tạo từ nạp tệp) | ghi trống | giá trị đã qua bước đánh dấu của nạp tệp, nên không tới đây | không thuộc lớp |
| `src/modules/imports/reread.ts:134`, `src/modules/imports/mark.ts:644` (nạp tệp) | đánh dấu «hỏi» | ô hiện dấu hỏi trong bảng xem trước | có chữ |
| `src/modules/listings/ui/record-parts/draft-rules.ts:70` | trạng thái đầu của bản nháp | — | không thuộc lớp |

Đếm: 7 chỗ khớp lệnh quét, 1 chỗ im lặng, đã sửa. Bài: `tests/bo-truong-theo-loai-hinh-man.test.tsx`, nhóm «S4 round 2 · a
draft save never stops without a word», đỏ trước khi sửa (2 ca), xanh sau.
