# Kế hoạch thi công — hom-nay-nhac-coc-va-tam-ngung (DT-3, T2)

Kế hoạch S2 của hồ sơ. Đặt trong hồ sơ vì vùng của hàng không có `docs/superpowers/plans/` (T2, không Cổng 1.5).
Hợp đồng: `contract.md` (duyệt 19/12). Phép đo: `evals.yaml` (E1–E10). Thứ tự gộp: sau DT-2 (G giữ cửa).

## Ràng buộc chung

- Hỏi-1: Đang giao dịch 7 ngày, Tạm ngừng 30 ngày, hằng số trong `today-queue.ts` (như `PRICE_HELD_DAYS`, vẫn 10).
- Hỏi-2: căn không có việc đổi sang trạng thái hiện tại trong sổ thì đếm từ `originalEntryTimestamp`.
- Hỏi-3: cuộc gọi «Không nghe máy» không là mốc; căn ở lại khung.
- Hỏi-4: khung kéo chỉ số mới «Hàng chờ đã hỏi» = số căn Đang giao dịch + Tạm ngừng đã gọi trong hạn / tổng căn ấy.
- Không nhãn mới: lý do ghép `w("StatusPending")` / `w("StatusHold")` với số ngày; tên khung, tên chỉ số là chữ của màn
  trong `today-copy.ts`. Không migration (trừ khi E10 đỏ: xin số với G, hàng lên T3).
- Bài hàng 14 (mười tệp kê ở nhóm `hang-14`) không sửa một dòng; `TodayQueue.reminders` tuỳ chọn, `afterSave` giữ chữ ký.
- Mốc đọc chỉ cho căn của người xem, trong `withCompany` của người xem.

## Giao diện (một luật, một chỗ)

`src/modules/listings/today-queue.ts` (thuần, không đồng hồ, không cơ sở dữ liệu):

- `REMINDER_DAYS: Readonly<Record<ReminderStatus, number>>` = `{ Pending: 7, Hold: 30 }`; `ReminderStatus = "Pending" | "Hold"`.
- `StatusEventMark { to: ListingStandardStatus | null; at: string }` — một việc `StatusChanged`; `to` null khi việc không đổi
  `standardStatus` (chỉ đổi giá chốt, lý do ngừng).
- `CallMark { outcome: OwnerCallOutcome; at: string }`.
- `reminderMarksOf(listing, events, calls): ReminderMarks` — `statusSince` = việc muộn nhất có `to` = trạng thái hiện tại,
  vắng thì `originalEntryTimestamp`; `answeredAt` = cuộc gọi muộn nhất khác `NoAnswer`.
- `todayReminders(listings, holders, today, marks, reveals?): ReminderFrame` — `items` (căn tới hạn: ngày từ mốc muộn hơn
  giữa `statusSince` và `answeredAt` ≥ N), `kept` (căn Pending + Hold của người giữ), `asked` (căn đếm được mà chưa tới hạn; căn không đếm được không vào `items` cũng không vào `asked`).
  Mỗi `TodayReminder { listing, status, days, revealedAt }`, `days` đếm từ `statusSince`. Sắp: chưa mở số trước, rồi
  `days` giảm dần, rồi id.
- `TodayOptions.marks?: ReadonlyMap<string, ReminderMarks>`; có `marks` thì `todayQueue` trả thêm `reminders`; vắng thì
  ra đúng như hàng 14 (không có khoá `reminders`).

`src/modules/listings/today-read.ts`: một câu cho sổ việc (`distinct on (listing_id, change->'standardStatus'->>'to')`, chỉ
việc `StatusChanged`, chỉ id căn Pending/Hold của người xem) và một câu cho cuộc gọi (`distinct on (listing_id, outcome)`),
rồi `reminderMarksOf` cho từng căn. Câu chỉ giảm số dòng, luật nằm ở hàm thuần.

`src/modules/workspace/ui/today-state.ts`: `afterReminderCall(queue, saved, outcome, at, today): TodayQueue` — căn rời
khung khi kết quả không phải `NoAnswer`; căn về `Active` thì `todayQueue([saved])` quyết nó vào «Gọi chỉnh giá» và cộng
vào N. `afterSave` không đổi.

## Việc

| # | Việc | Tệp | Phép đo | Độc lập | Chờ DT-2 |
|---|------|-----|---------|---------|----------|
| 1 | Bài đỏ luật lời nhắc (coc-6-o, ngung-6-o, loai-3-o, thieu-moc thuần, không-mốc-như-hàng-14, chỉ số) rồi luật | `today-queue.ts`, `tests/nhac-coc-tam-ngung-luat.test.ts`, `rang/chay.sh` | E1 | có | không |
| 2 | Đọc mốc trên Postgres + bài db (thieu-moc-3-o, ai-xem-3-o) + bài giá | `today-read.ts`, `today-data.ts`, `tests/db/nhac-coc-tam-ngung*.db.test.ts` | E2, E6, E10 | sau 1 | không |
| 3 | Trạng thái màn sau một lần ghi từ khung lời nhắc | `today-state.ts` + bài trong `tests/nhac-coc-tam-ngung-luat.test.ts` | E1, E3 | sau 1 | không |
| 4 | Chữ màn: lý do, tên khung, tên chỉ số | `today-copy.ts` | E8 | sau 1 | không |
| 5 | Sổ màn và bảng khuôn | `design/patterns/trang-chu.md`, `design/structure.yaml`, `design/screens/today.yaml` | E9 | có | không |
| 6 | Hôm nay mẫu đếm từ mốc thay thế | `src/app/(app)/today/source.ts` | E7 | sau 1 | không |
| 7 | Khung lời nhắc trên màn, bảng kết quả theo trạng thái, phiên gọi | `today-screen.tsx`, `call-session.ts`, `call-result.tsx`, `call-rules.ts`, `call-copy.ts`, `tests/nhac-coc-tam-ngung-man.test.tsx` | E4 | sau 3, 4 | **có** |
| 8 | Bài trình duyệt bốn khổ + ảnh | `tests/e2e-db/nhac-coc-tam-ngung.spec.ts` | E3, E7, E8 | sau 7 | **có** |
| 9 | Đặc tả thiết kế | `docs/superpowers/specs/2026-12-19-hom-nay-nhac-coc-va-tam-ngung-design.md` | — | có | không |

Việc 1–6 và 9 làm trước. Việc 7–8 chỉ mở sau khi DT-2 gộp và main được gộp vào nhánh (lời G 19/12).

## Mỗi việc

1. Viết bài, chạy `bash _acceptance/hom-nay-nhac-coc-va-tam-ngung/rang/chay.sh luat`, thấy đỏ vì thiếu hàm.
2. Viết mã tối thiểu tới xanh; chạy lại nhóm hang-14 (chỉ vitest trong vùng khi dãy khác giữ s4).
3. `node tools/typecheck_own.mjs`; commit `feat(today): …` hay `test(today): …`.

Ca DB và trình duyệt chạy ở máy phụ qua kit (không chạy trên Studio khi dãy khác giữ s4).

## Chỗ dễ vỡ (soát thêm ngoài ma trận)

- Hai việc đổi trạng thái cùng ngày (Pending → Active → Pending): mốc là việc muộn nhất có `to` = Pending.
- Căn đổi trạng thái hôm nay: 0 ngày, không vào khung.
- Cuộc gọi «Đã nói chuyện» cũ hơn việc vào trạng thái: mốc vẫn là việc vào trạng thái.
- Căn thiếu cả `originalEntryTimestamp` lẫn việc: không đếm được, không vào khung, tính vào `kept` mà không vào `asked`.
- Mở số từ khung lời nhắc trên điện thoại: dấu «Đã mở số hôm nay» như khung «Gọi chỉnh giá».
