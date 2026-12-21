# Quét cả lớp: đường đọc căn chờ đã khớp danh mục (phát hiện AC-2 lượt 3)

Dáng lỗi: căn chờ đã khớp một căn danh mục, nhưng đường đọc dựng nó lại chỉ chép vài trường, nên hồ sơ hay bản nháp thiếu
các trường theo loại (số tầng, hoàn thiện, lô, đường) mà danh mục có. Bổ sung theo lời G: quét các đường đọc khác của căn chờ.

Lệnh quét (tìm lại được):

```bash
grep -rn "company_pending_units\|readCatalogUnitsByKey(" src --include='*.ts' | grep -v '\.test\.' | grep -v '^src/generated'
```

| Chỗ | Đọc căn chờ đã khớp để làm gì | Mang trường theo loại? | Kết luận |
| --- | --- | --- | --- |
| `src/modules/listings/inventory-read.ts:179–215` | dựng căn của tin rao trên căn chờ (Bảng hàng, hồ sơ) | không (chỉ năm trường đầu) | **đã sửa** 075e732b9 |
| `src/modules/listings/unit-search.ts` lối tìm mã đúng | trả căn danh mục `kind: "unit"` kèm `pendingId` | có (`readCatalogUnitsByKey` → `kindFields`) | đúng |
| `src/modules/listings/unit-search.ts` lối tìm mã gần | trả căn chờ `kind: "pending"` kể cả khi đã khớp | không | **đã sửa**: đã khớp thì trả căn danh mục như lối mã đúng |
| `src/modules/listings/subtype-guess-read.ts` | chỉ lấy loại hình của căn khớp | không cần | không thuộc lớp |
| `src/modules/imports/store.ts:229` | so giá trị danh mục khi nạp tệp | có | không thuộc lớp |
| `src/modules/listings/listings-http.ts:251`, `src/modules/imports/store.ts:164`, `src/modules/listings/unit-search-place.ts` | luật một tin mở, lần chào trước | không đọc trường | không thuộc lớp |
| `src/modules/company-config/store.ts` (149, 449, 490, 584, 636, 669) | ghép mã, đổi dự án, danh sách căn chờ | không đọc trường | không thuộc lớp |
| `src/modules/listings/add-listing.ts:66`, `src/modules/listings/unit-codes.ts:20` | mã căn | không đọc trường | không thuộc lớp |

Đếm: hai đường dựng căn để hiện thiếu trường theo loại, cả hai đã sửa. Bài: `tests/db/bo-truong-theo-loai-hinh.db.test.ts`, nhóm
«E2 · AC-2 · a pending unit matched…», 2 ca (ghim 2 ở `rang/chay.sh`). Ca readInventory đỏ trước khi sửa ([undefined,
undefined] thay cho [4, Shell]). Ca tìm mã gần: commit bài 62771ceac đứng trước nhát sửa, để lượt chạy thử chứng đỏ ở đó.
