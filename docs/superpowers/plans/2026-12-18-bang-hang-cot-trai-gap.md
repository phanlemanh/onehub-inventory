# Kế hoạch — bang-hang-cot-trai-gap

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (native, main loop) to implement this plan
> task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đầu chủ mở, gập từng dự án và phân khu ở cột trái của Bảng hàng để tới đúng toà hay dãy mà không cuộn qua mọi
toà của sàn — dựng đúng như bản thử chủ kho chốt 16/12 (nhánh `claude/ban-thu-bo-cuc-bang-hang`, commit `211e91f01`
và `a1d0c1de5`).

**Architecture:** Mã của hai commit bản thử đã chép vào `src/components/templates/app-shell/second-column.tsx`
(`FoldedPlaces`, `FoldRow`, `PlaceList`), `nav-items.ts` (`foldable`, `heading`), `frame-copy.ts` (`openPlace`,
`closePlace`) và `src/modules/listings/ui/geo-tree.ts` (mỗi dự án một mục gập được). Ba điểm khác bản thử, theo chủ kho
18/12: mũi tên là `SidebarMenuAction` không nền ở cả hai trạng thái; nhóm «Tất cả hàng» giữ tên nhóm «Bảng hàng»; sàn
chưa có căn vẽ cùng kiểu. Không lấy phần dữ liệu thử của bản thử (`inventory-trial-data.ts`, `trial-layout.tsx`, chuyển
hướng `/settings`). Không đổi dữ liệu, không migration.

**Tech Stack:** React 19, sidebar shadcn của kho, Vitest jsdom, Playwright (bốn khổ) trên Postgres của dãy H
(`DB_LANE=h DB_PORT=5597`).

**Spec:** `_acceptance/bang-hang-cot-trai-gap/design.md` · hợp đồng `_acceptance/bang-hang-cot-trai-gap/contract.md`
(chủ kho duyệt 2026-12-18, Hỏi-1 giữ cách gập của bản thử, Hỏi-2 tách CT3) · phép đo `evals.yaml` và `rang/chay.sh`.

## Global Constraints

- Ranh giới hàng BH-1 cộng G-1812-25: ngoài `src/components/templates/app-shell/**`, `nav-items.ts`, khối `secondColumn`
  của `frame-copy.ts`, `geo-tree.ts` và tệp bài mới, chỉ năm tệp bài cũ được đổi — đường bấm và bước mở nhánh, không bớt
  ca, không nới phép so; riêng ca E1 của `tests/dia-ly.test.tsx` đổi dáng phép so theo G-1812-33 (đã chạy chiều đỏ).
- Không sửa `src/components/ui`, `src/components/reui`. Chữ người dùng thấy lấy từ `label()` hay `FRAME_COPY`.
- Mỗi eval có chiều đỏ ghim thông điệp; kết quả phá-thử lưu ở `rang/do/`.
- Trọn `make test` trước mỗi commit đổi `src` hay `tests`.

## Review Focus

1. Mở Bảng hàng từ đường dẫn một dãy: nhánh của dãy mở ngay ở HTML máy chủ trả về, dãy sáng và nằm trong khung nhìn
   (task 2, E4).
2. Đổi nơi trong trang (ô lọc Toà, góc nhìn, quay lại từ Liên hệ, tải lại): cột theo nơi mới, cái người tự mở trước đó
   không giữ (task 2, E5).
3. Kéo vạch «|» đổi bề rộng mà không gập; nhấn không kéo thì gập (task 2, E6).
4. Ngăn điện thoại: mũi tên không đóng ngăn, bấm toà thì đóng (task 2, E7).

## Tasks

- [ ] **1. Bài đơn vị** `tests/bang-hang-cot-trai-gap.test.tsx` — E1 (ba cấp, không số, không ô tìm), E4 (mặc định gập,
      sàn 3 × 8 × 15, sàn không phân khu, năm đường dẫn, hai nơi ở hai dự án), E5 (cột theo nơi). Hàm kiểm ném đúng thông
      điệp ghim; mỗi hàm kiểm có một ca «break» dựng lỗi ngay trong bài.
- [ ] **2. Bài trình duyệt** `tests/e2e-db/bang-hang-cot-trai-gap.spec.ts` — AC-1 … AC-9 trên Postgres dãy H, sàn mẫu và
      sàn lớn 3 × 8 × 15 dựng trong bài; khung ảnh `evidence/sau/` khi `BH1_ANH=1`.
- [ ] **3. Lệnh của hồ sơ** `rang/chay.sh E1…E9` và `rang/bai-cu.sh` (đếm ca và `expect(` của tệp bài cũ so với
      merge-base, in `old test <tệp>: cases <n>/<m>, expects <k>/<l>`).
- [ ] **4. Chiều đỏ** — mỗi chiều đỏ của evals chạy một lần trên bản phá có chủ đích, đầu ra lưu `rang/do/E<n>-<tên>.txt`,
      mã trả lại nguyên.
- [ ] **5. Ảnh trước, sau** — `evidence/truoc/` trên main, `evidence/sau/` trên nhánh, cùng sàn và khổ.
- [ ] **6. Ghi lại** — Notes của hợp đồng cho từng tệp bài cũ đổi; `make log`; `make check` xanh; commit, đẩy #350.
