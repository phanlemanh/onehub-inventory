# Quét mọi nơi gọi hàm khớp và hàm tra mã (16/12/2026)

Đọc mã trên nhánh sau bản sửa, so với `main` ở `83c534241`. Hai hàm: `lookupManyInCompany` (tra nhiều mã) và `matchPendingIn`
(khớp căn chờ), đều ở `src/modules/company-config/store.ts`.

| Nơi gọi | Đường vào | Căn hộ chờ khớp có đổi hành vi không | Số câu truy vấn so với main |
| --- | --- | --- | --- |
| `context` của `src/modules/imports/store.ts` → `lookupManyInCompany` | xem trước, mở lần nhập, từng lô áp | Không, sau bản sửa. Trước bản sửa (`42bd4c3df`): có, căn hộ chờ khớp tự khớp lúc nhập | Căn chờ: nhiều nhất một lượt đọc mỗi lô, như main. Thêm: lô chỉ có mã hai phần mà căn hộ mang thì 1 lượt đọc, main là 0; mỗi căn chờ đã có dự án thêm nhiều nhất 3 câu tra và 1 câu ghi |
| `matchPendingUnits` → `matchPendingIn` | nút khớp của màn Tuỳ chỉnh của sàn, `POST …/pending-units/match` | Không. Mã thấp tầng chưa có dự án không khớp (AC-7) | Như main |
| `matchAfterCatalogLoad` của `db/scripts/nap-danh-muc.ts` → `matchPendingUnits` | sau mỗi lần nạp danh mục | Không với căn chưa có dự án: truy vấn chỉ lấy căn chờ có `subdivision_key` | Đường mới |
| `assignPendingUnitProject` → `matchPendingIn` | lệnh gán dự án | Chỉ các căn người dùng vừa gán | Đường mới |
| `lookupInCompany` ở `add-listing.ts`, `unit-search.ts` | thêm tin, tìm căn | Không: hàm này không khớp gì | Như main |

Số câu của một lần tra mã căn hộ được đếm trong ca «tu khop (b): an import matches only a unit that has a project»: bằng tổng
câu tra của từng mã cộng đúng một lượt đọc căn chờ. Trần trong `nap-tep-ap-theo-lo.db.test.ts` không đổi.
