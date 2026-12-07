# Soát chữ hồ sơ căn — việc ngoài hàng 15 (chủ kho «Chuyển giám sát», 05/12)

Nguồn: phiên hàng 15 (elated-mcnulty-34b825) chạy /design:ux-copy trên hồ sơ căn ở năm vai, theo design/language.md
và design/behaviors.md. Phần ảnh của hàng 15 đã sửa trong hồ sơ hàng 15. Dưới đây là chữ thuộc khung, dãy khác giữ —
chưa ai sửa, chủ kho giao giám sát xếp việc.

| Chỗ | Chữ nay | Đề xuất | Căn cứ |
|---|---|---|---|
| Chế độ sửa hồ sơ (VP10-4): dòng gợi ý dưới mỗi trường | «Không bắt buộc» ở mọi trường, kể cả Pháp lý, Hiện trạng, Giá chào | Bỏ ở trường không bắt buộc; ba trường quyết định Sẵn sàng bán (giá chào, pháp lý, hiện trạng) ghi «Cần để sẵn sàng bán» | Chữ nói ngược điều kiện Sẵn sàng bán (Hỏi-2 hàng 15) |
| «…» của cả căn (mục xoá, khi có removeListing) | (bản thử của hàng 15 ghi «Gỡ lần chào») | «Xoá căn» — nhãn RemoveListing sẵn có trong labels.yaml | H1, quyết định 0016 |
| Tên các phần của hồ sơ (đầu phần dùng chung) | «CĂN», «LẦN CHÀO ĐANG MỞ», «HÌNH ẢNH» — viết hoa toàn bộ bằng kiểu chữ | Chỉ viết hoa chữ đầu | design/language.md §5 «Viết hoa: chỉ chữ đầu câu»; là kiểu của khung chung, cần chủ kho xác nhận trước khi đổi |

Hai đề xuất khác của chủ kho đang chờ trả lời ở phiên hàng 15 (để giám sát biết, chưa phải việc):
- Gom mọi việc của cả hồ sơ (Sửa, Gắn sang căn khác, Chép đường dẫn, Ghim, Xoá căn) vào «…»; đầu hồ sơ chỉ «…», Trước, Sau, Đóng.
- «Sẵn sàng bán» thành nhãn trạng thái, nút đổi thành «Đưa lên Đang bán» (trong vùng hàng 15).
Ảnh: _acceptance/anh-va-san-sang-ban/figures/5,6,7-*.png ở nhánh claude/elated-mcnulty-34b825 (chưa commit).

## Trả lời giám sát (05/12)

- Mục 2: bản thử và hình 6 đã đổi sang «Xoá căn» (chụp lại 05/12).
- Mục 1: luật Sẵn sàng bán của hàng 15 sẽ sống một chỗ trong mô-đun listings, xuất qua cửa công khai `index.ts`
  (luật thuần, dùng được ở trình duyệt). Đã chốt (05/12, commit `a9f80566` trên nhánh hàng 15):
  `readyToList(listing)` → `{ ready: true } | { ready: false; missing: ReadyCondition[] }`, cùng
  `READY_CONDITIONS = ["unitNumber", "listPrice", "legalStatus", "occupantType"]` và kiểu `ReadyCondition`, ở
  `src/modules/listings/ready.ts`, xuất qua `src/modules/listings/index.ts`. Chữ trống hay chỉ có dấu cách tính là
  thiếu (dùng chung `hasValue` của `record.ts`). Máy chủ kiểm lại cùng luật khi nút gửi `via: "record-ready"`.
- Mục 3: phần «Hình ảnh» theo đầu phần chung hiện có, không đổi riêng.
- Hai đề xuất của chủ kho (gom «…», «Sẵn sàng bán» thành nhãn): chưa trả lời; có kết quả thì ghi ở đây.

## Kết quả chủ kho (05/12, Cổng Phạm vi hàng 15 duyệt)

- «Sẵn sàng bán» thành nhãn trạng thái («Sẵn sàng bán» / «Chưa sẵn sàng bán» kèm điều thiếu, mọi vai thấy); nút là
  «Đưa lên Đang bán», chỉ khi đủ điều kiện và người có quyền (Hỏi-9 lối B, trong vùng hàng 15).
- Gom việc của cả hồ sơ vào «…»: chưa trả lời — không nằm trên thẻ hàng 15 (đầu hồ sơ thuộc khung chung).

## Việc vòng cuối của hàng 15 (ghi 05/12, theo lời giám sát)

- Lấy main (đã có hàng 13), dời `022_anh_can.sql` và `023_anh_can_cho_trong_ngan.sql` sang hai số kế tiếp; sửa mọi chỗ
  dẫn «migration 022/023» (`ontology/actions.yaml`, hồ sơ, wiki, chú thích mã).
- Thay điều kiện viết thẳng `list_agent_user_id = app.user_id` trong luật theo dòng của `listing_photos` và
  `photo_bytes` bằng `app.listing_kept_by_me(uuid)` của hàng 13 (trong migration của hàng 15, vì migration là tệp mới
  chưa vào main). Không tự định nghĩa lại hàm ấy. Bộ kiểm cách ly ghim nguyên văn luật theo dòng
  (`db/tests/cach-ly.sql`, các dòng `listing_photos` và `photo_bytes`): sửa chữ ghim cùng lúc.
- Sinh lại tệp sinh tự động và `may-giu-nut.mau.json` sau khi lấy main.
- Tách quyền quản ảnh (giám sát quyết 05/12, chủ kho thấy ở Cổng Bằng chứng): `manageListingPhotos` thành
  `addListingPhoto` (create), `updateListingPhoto` (update: đổi bìa, chuyển ngăn), `removeListingPhoto` (delete: xoá và
  hoàn tác); phạm vi y như Hỏi-7, có bài giữ cho cả ba. Sửa cùng lúc: `ontology/actions.yaml`, `design/structure.yaml`,
  `design/screens/inventory.yaml`, migration (quyền và luật theo dòng), `db/tests/cach-ly.sql`, cửa `photos-http.ts`, giao
  diện, bảng quyền trong bài kiểm, chữ eval E7; thêm khối `vong_doi` của `ListingPhoto` và bốn ô vào bảng ô đã duyệt
  (ghi «chủ kho thấy ở Cổng Bằng chứng hàng 15»). Không sửa máy kiểm vòng đời. Tám bài vòng đời đỏ đã biết tới lúc ấy.
- Trang Cổng Bằng chứng: một dòng riêng «một quyền quản ảnh nay là ba: thêm, đổi, xoá; ai được làm gì không đổi», kèm
  bốn ô vòng đời mới.
- Cổng gộp mới của #139 (05/12): sau khi lấy main, chạy `node _acceptance/ve-sinh-bai-do-va-luat-cham/rang/kiem-vung.mjs`. Soát trước (05/12): cả 12 phép của hàng 15 đã khai `paths`, mỗi mẫu trỏ ít nhất một tệp có thật trong cây.
- Luật giám sát (05/12): «sẵn gộp» gồm cả e2e-db xanh trên CI ở đúng commit. Hàng 15 thêm bảng ảnh và đổi hồ sơ căn, nên ở vòng cuối chạy trọn bộ e2e-db tại máy trước khi đẩy (theo lượt máy: soát Playwright của thư mục khác trước).
- Sau khi lấy main (đã có #185 VP13, 9142054e): soát bài và màn của hàng 15 theo luật vùng trống mới (ba dạng: nút trong vùng; câu gọi tên nút ở đầu màn; khai «không bước tiếp» kèm dòng sổ thiết kế), công cụ khuôn e2e dùng chung, và máy quét lối sửa trang (bắt cả gán thẳng className trong bài). Việc chạy nặng chỉ khi giám sát báo lượt.

## Việc ở tệp chung, làm một lượt sau khi #187 vào main (ghi 06/12, pha A2)

Đã soạn sẵn, chưa commit (chờ trọn make test): migration 023 (ba quyền, `app.listing_kept_by_me`), cửa `photos-http.ts`
(mỗi PATCH mở đúng quyền của việc), `photos-server.ts` (người dọn byte theo `removeListingPhoto`), giao diện ba quyền
(`photo-part.tsx`, `photo-grid.tsx`, `photo-upload.tsx`, `record-parts/photo-manager.tsx`), bài `tests/anh-can-cua.test.ts`,
`tests/e2e-db/anh-can-quyen.spec.ts`, khối `vong_doi` ở `ontology/entities/ListingPhoto.yaml`, bốn ô ở
`tests/vong-doi-thao-tac.test.ts` (64 → 68), chữ E7 ở `evals.yaml` kèm dòng sổ d-20261206T143841Z-45, wiki ảnh.

Còn ở tệp chung (sau #187, đối chiếu lại với mã hàng 13 lúc ấy):
- `ontology/actions.yaml`: thay mục `manageListingPhotos` bằng ba mục entity ListingPhoto, status live, scope
  { ListAgent: own, TeamLead: company }: `addListingPhoto` kind create (POST /api/v1/listings/[id]/photos; listing_photos
  insert, photo_bytes insert, photo_bytes delete), `updateListingPhoto` kind update (PATCH /api/v1/listing-photos/[photoId]
  cover, move; listing_photos update), `removeListingPhoto` kind delete (PATCH … remove, restore; listing_photos update,
  photo_bytes delete). Sửa ba chú thích nhắc migration và người giữ căn.
- `make gen` → `src/generated/ontology.ts`, `display.ts`, `labels.ts`; `make derived` (glossary); `make design-derived`.
- `design/screens/inventory.yaml`: dòng thao tác `manageListingPhotos` → ba thao tác.
- `design/structure.yaml`: dòng ListingPhoto `task: manageListingPhotos` → `actions` là ba thao tác, giữ nguyên lời chủ kho đã
  có («thêm, sửa, xoá ảnh … ngay trong phần «Hình ảnh» …», 05/12); chạy `structure-facts.mjs --actions addListingPhoto,
  updateListingPhoto,removeListingPhoto` trước. Không viết lời mới thay chủ kho.
- `db/tests/cach-ly.sql`: chữ ghim của luật `listing_photos` (read, insert, update) và `photo_bytes` (insert, delete) chép
  lại từ pg_policies sau khi áp migration (cần cơ sở dữ liệu — pha B); chú thích dòng 158–160.
- Bảng quyền trong bài: `src/modules/identity/permissions.test.ts` (dòng ô `manageListingPhotos` → ba dòng),
  `permission-table.test.ts` (đếm live +2, chú thích), `permitted-action.test.tsx` nếu đếm, `tests/db/bang-quyen-api.db.test.ts`
  (chú thích dòng 45 và đếm cửa), `tests/db/bang-quyen.db.test.ts` nếu đếm dòng quyền.
- `tests/vai-man-nut-sinh.test.ts`: danh sách nút của inventory (`manageListingPhotos` → ba thao tác; số phần tử theo hàng 13).
- `make design-role-table` (`design/role-screen-buttons.md`); `may-giu-nut.mau.json` sinh lại ở pha B.
- `ontology/labels.yaml`, `relations.yaml`, `architecture/modules.yaml`, `db/scripts/cach-ly.sh`, `tests/e2e/ho-so-can-khuon.spec.ts`:
  hàng 15 không cần đổi thêm vì việc tách; chỉ gộp phần của hàng 13.
- Cập nhật 06/12 (sau pha A2): máy kiểm kiểu của kho chặn dừng phiên khi mã nêu ba thao tác chưa có, nên đã sửa luôn các tệp chung trừ `db/tests/cach-ly.sql`: actions.yaml (ba mục), make gen, design/screens/inventory.yaml, design/structure.yaml (ba dòng create, edit, remove, lời chủ kho 05/12 nguyên văn, ngày 2026-12-05), permissions.test.ts (465 → 495), permission-table.test.ts (31 → 33), bang-quyen-api.db.test.ts (112 → 116), vai-man-nut-sinh.test.ts (tám nút inventory). Kiểm kiểu xanh; máy kiểm vòng đời đủ ô; bảng nút khớp. Bản đo nút cũ ngoài git (design/role-screen-buttons.cho/, 05/12) dời sang thư mục tạm. Còn: cach-ly.sql (cần cơ sở dữ liệu), mau.json, và gộp với #187 ở những tệp ấy.

07/12: hai migration ảnh đổi số lần nữa, thành `026_anh_can.sql` và `027_anh_can_cho_trong_ngan.sql`. Số 024, 025 giữ cho #208, #207
(phiếu sắp lượt #214 giữa hai giám sát), số 023 để trống.
