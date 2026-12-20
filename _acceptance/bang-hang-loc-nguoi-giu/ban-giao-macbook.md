# BH-6 — bàn giao sang MacBook (20/12)

Người giao: dãy U, Studio. Người nhận: dãy V, MacBook; V nhận trọn hàng. G chuyển hàng sang MacBook vì nền của BH-6 là BH-5, và mã cùng bài đo của BH-5 đều ở máy ấy.
Nhánh: `claude/bh6-bang-hang-loc-nguoi-giu`, đỉnh `a9fb3fefa` khi giao. Kế hoạch: `plan.md` cùng thư mục.

## Cổng

- Cổng Phạm vi đã duyệt ở `f35a53191`, do Phan Le Manh, ngày 20/12. Contract `status: approved`.
- Ba câu Hỏi đều chọn (a), ghi ở `decisions.jsonl` dòng 1–3:
  - **Hỏi-1 (a):** tên cột là «Đầu chủ», cùng chữ với nút «Hỏi đầu chủ» ở đáy hồ sơ; không thêm nhãn mới.
  - **Hỏi-2 (a)** (chỗ đứng đã đổi ngày 20/12 thành ngay sau Về tay, sổ dòng 14)**:** cột đứng ngay sau cột Trạng thái, hiện sẵn với mọi vai được xem Bảng hàng, và ẩn được qua «Cột». Giá
    đã nêu: khối dán nhiều dòng theo thứ tự cũ lệch một cột.
  - **Hỏi-3 (a):** trên điện thoại, thẻ căn trong lưới có thêm một dòng «Đầu chủ · <tên hay «Chưa ai giữ»>» dưới bộ ba
    thông tin; đầu hồ sơ không đổi.
- **Nền của nhánh là 18d tại `a41bedfc0`**, gộp vào bằng commit `94ad7f7c0`. 18d chưa vào nhánh chính khi giao. Ca `sau-khi-nhan` của E4 (AC-7) cần
  18d đã vào nhánh chính. Thứ tự gộp G định: DT-7, #381, 18d, #378, rồi BH-6. Sau mỗi lần gộp trước đó, gộp nhánh chính
  vào BH-6 và giữ phần sửa ở tệp chồng thật nhỏ.

## Đã làm (S3, Task 1–6 của `plan.md`)

| Commit | Việc |
|---|---|
| `8d18cc3b9` | Task 1: cột mang nhãn theo giá trị — `valueColumn`, `valueLabels` trong `column-kind.ts`; `columnCellText` và sắp/nhóm theo nhãn trong `grid-view.ts`; `data-region.tsx`; `filter-words.ts`. Bài E11 «luoi-khac-giu-nguyen». |
| `a4043daa6` | Task 2: cột người giữ của Bảng hàng — `KEEPER_FIELD = "Listing.listAgentKey"`, `NOBODY_KEY = "nobody"`, `keeperLabels`; cột chèn sau `Listing.standardStatus`; `page.tsx` truyền `keeperColumn`. Bài E1 «o-nguoi-giu», «dan-qua-cot-nguoi-giu». |
| `845676f50` | Task 4: địa chỉ bỏ mã người giữ lạ (`filter-address.ts`). Bài E3 «dia-chi-quay-vong», «dia-chi-khong-mang-ten». |
| `fc042986e` | Task 5: dòng người giữ trên thẻ điện thoại (`listing-record.tsx`, `data-slot="listing-card-keeper"`). Bài jsdom trong `.test.tsx`. |
| `e92b21455` | Task 6: kỳ vọng cũ gặp cột mới — `tests/loc-loi-thuong.test.ts` (`FIELD_PIN` thêm `Listing.listAgentKey: "ghi"`), `tests/e2e-db/them-can-tren-luoi.spec.ts` (`CODE_TO_PRICE`, ca «cot dan»). Không dòng `expect` nào đổi nghĩa. |
| `174c49e0e` | Task 4 trên lưới thật: E2 «loc-mot-gia-tri», «loc-ket-hop» (sáu căn X, V, Y, W, P1, P2) trong `.test.tsx`. |
| `a9fb3fefa` | Task 3: bảng mẫu mang mã người giữ cố định — `sampleKeeperCodeOf` trong `sample.ts`; `sampleInventory()` trong `src/app/(app)/inventory-sample-data.ts` gắn `listAgentKey` và `listAgentFullName`. Bài E1 «bang-mau-co-ma». |

Đã chạy trên Studio, chỉ tệp của hàng (tới `174c49e0e`):
- bài của hàng 11/11 (.ts) và 8/8 (.tsx);
- nhóm liên quan `inventoryRows` 423/423, lưới 249/249, thẻ/hồ sơ/lưới 531/531, `loc-loi-thuong` 22/22;
- `node tools/typecheck_own.mjs` và eslint sạch.

Thử chiều đỏ: để trống ô «chưa ai giữ» thì các ca E1 và E2 đỏ đúng chỗ.

**Chưa chạy:** commit `a9fb3fefa`. Cần chạy ca «bang-mau-co-ma» cùng các bài băm bảng mẫu (`tests/sample-data.test.ts`,
`tests/link-types.test.ts`, `PINNED_DIGEST`) và bài «hôm nay». Bản trước đặt mã vào `buildSampleListings` làm đỏ băm đã ký,
nên đã đổi sang `sampleInventory()`. Bản hiện tại phải giữ băm ấy xanh.

## Kỳ vọng cũ đã đổi (`e92b21455`)

Cả hai chỗ chỉ thêm cột người giữ vào danh sách cột; không dòng `expect` nào bị bỏ hay đổi giá trị.

- `tests/loc-loi-thuong.test.ts`:
  - `FULL_COLUMNS = inventoryColumns(HEADERS, [], FEES, DETAILS, undefined, KEEPER)`, với
    `KEEPER = { header: "Đầu chủ", valueLabels: { x: "[Tên] X", [NOBODY_KEY]: "Chưa ai giữ" } }`;
  - `FIELD_PIN` thêm `"Listing.listAgentKey": "ghi"`.
  - Đã chạy: 22/22.
- `tests/e2e-db/them-can-tren-luoi.spec.ts`:
  - `CODE_TO_PRICE` thêm `"Listing.listAgentKey"` ngay sau Trạng thái;
  - ca «cot dan» ẩn thêm cột người giữ, để Giá vẫn vào đúng chỗ ô Trạng thái.
  - **Chưa chạy trên trình duyệt.**

## Chỗ nghi ngờ

1. **`a9fb3fefa` chưa chạy bài nào.** Rủi ro chính là băm bảng mẫu đã ký. Bản đặt mã trong `buildSampleListings` từng
   làm đỏ `tests/sample-data.test.ts` và `tests/link-types.test.ts` (`PINNED_DIGEST 8f29356c…`); bản hiện tại đặt mã
   trong `sampleInventory()` để tránh việc ấy. Chạy hai bài này trước tiên.
2. **`tests/e2e-db/them-can-tren-luoi.spec.ts` chưa chạy trên trình duyệt** sau khi sửa. Ca «cot dan» dựa vào thứ tự cột
   khi ẩn hai cột liền nhau.
3. **`FIELD_PIN` ghi `"ghi"` cho cột người giữ**, trong khi ô người giữ không có ô nhập
   (`use-listing-cell-edit.ts` không nhận trường ấy). Kế hoạch chọn `"ghi"` để khớp số cột của danh sách đầy đủ, như cột
   Notes. Soát lại nghĩa của chốt này trước S4.
4. **Giá của Hỏi-2:** dán nhiều dòng theo thứ tự cột cũ thì lệch một cột. Bài «dan-qua-cot-nguoi-giu» chỉ chứng ở mức
   đơn vị rằng phần xem trước bỏ cột người giữ theo tên; chưa có ca trình duyệt.
5. **Ba tệp ngoài vùng đã khai:** xem mục «Vùng đã khai».
6. **`inventory-sample-data.ts` chồng với DT-7 (#382) và DT-8.** Sau khi hai hàng ấy gộp, xung đột có thể rơi đúng vào
   `sampleInventory()`.

## Còn lại

- **Task 7:**
  - `tests/e2e/bang-hang-loc-nguoi-giu.spec.ts` (E6): bốn khổ × sáng/tối trên bảng mẫu, không cuộn ngang ngoài lưới, thẻ
    điện thoại theo Hỏi-3, axe sáng/tối.
  - `tests/e2e-db/bang-hang-loc-nguoi-giu.spec.ts`:
    - E4: tải lại trang, và chép địa chỉ sang trang của T, vẫn giữ lọc; `page.url()` không chứa tên; ca `sau-khi-nhan`.
    - E5: bốn vai thấy cùng tập; sàn khác không thấy; trang khách không có tên người giữ.
  - `design/screens/inventory.yaml`: trạng thái `loc-nguoi-giu`.
  - `rang/chay.sh E1…E11`, dựng như của 18d, có `chi-mot-ky-vong.mjs` và bộ đếm ca theo tên: mỗi tên trong bộ lọc phải có
    ca đạt. E11 của 18d từng thiếu lớp này.
- **Task 8:** chạy `make check` và build; E7 trọn e2e không DB; E1–E11 đúng đỉnh; ghi `thu-truoc-s4.md`; contract
  `status: implemented`.

## Vùng đã khai (`hang-viec.json`, 22 mục)

`src/modules/listings/ui/{inventory-rows.ts, inventory-grid.tsx, listing-record.tsx, filter-address.ts, use-filter-address.ts}`,
`src/modules/listings/{sample.ts, inventory-data.ts}`, `src/app/(app)/inventory/page.tsx`, `src/app/(app)/inventory-view.ts`,
`src/components/candidate/{column-kind.ts, grid-view.ts, data-region.tsx, filter-words.ts}`, `design/screens/inventory.yaml`,
`tests/bang-hang-loc-nguoi-giu.test.{ts,tsx}`, `tests/{e2e,e2e-db}/bang-hang-loc-nguoi-giu.spec.ts`,
`tests/loc-loi-thuong.test.ts`, `tests/e2e-db/them-can-tren-luoi.spec.ts`, `_acceptance/bang-hang-loc-nguoi-giu/**`,
`src/app/(app)/inventory-sample-data.ts`.

- Bốn tệp lưới chung của `src/components/candidate/` và `inventory-sample-data.ts` có trong vùng nhờ G cho phép theo luật
  31. Với `inventory-sample-data.ts`, G dặn sửa thật gọn, chỉ gắn mã người giữ trong `sampleInventory()`, vì tệp này
  **chồng với DT-7 (#382) và DT-8**.
- **Lệch vùng, chưa xin:** diff có ba tệp ngoài danh sách trên:
  - `src/modules/listings/ui/index.tsx`: xuất `KEEPER_FIELD`, `NOBODY_KEY`, `keeperLabels`, `KeeperColumnWords`;
  - `tests/support/luoi-khac-quan-sat.ts` và `tests/support/luoi-khac-goc.json`: bộ quan sát E11.

  Trước khi mở PR, xin G nới vùng (`hang vung`) cho ba tệp này.

## Bài đo đã soạn (`evals.yaml`, E1–E11)

E1 (AC-1), E2 (AC-2), E3 và E4 (AC-4), E5 (AC-6), E6, E7 và E8 (AC-8), E9 (AC-1, `config:executors.design.khuon`),
E10 (AC-1, ui-check), E11 (AC-10).

- E1–E6, E8 và E11 gọi `bash _acceptance/bang-hang-loc-nguoi-giu/rang/chay.sh E<n>`. **Thư mục `rang/` chưa có**; dựng nó ở
  Task 7.
- E7 là `config:executors.script.e2e`.
- Bài vitest đã có cho E1, E2, E3, E11 và Hỏi-3 nằm ở `tests/bang-hang-loc-nguoi-giu.test.ts` và `.test.tsx`. Bài trình
  duyệt cho E4, E5 và E6 chưa viết.
