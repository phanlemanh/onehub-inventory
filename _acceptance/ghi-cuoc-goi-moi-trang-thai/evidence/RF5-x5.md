# Review Focus 5 chạy lặp trên ba cây (21/12, lượt thử của DT-3)

Ca: `tests/e2e-db/san-sang-ban.spec.ts:166` [1440] «Review Focus 5: the keeper changed while the record is open; the next
write is refused with the frame's sentence». Lệnh trên Mini M6, mỗi cây một worktree, DB làn c (5581):
`npx playwright test -c playwright.db.config.ts tests/e2e-db/san-sang-ban.spec.ts:166 --project=1440 --repeat-each=N --workers=1`
(`DEBUG=pw:api` ở các lượt ×5 và lượt ×1).

| Cây | Lượt | Tải 1′ lúc mở | Kết quả |
|---|---|---|---|
| main `847db93ac` | ×3 | 2.14 | 3/3 xanh (cả lượt 22.6s) |
| main `847db93ac` | ×5 | 2.20 | 5/5 xanh (cả lượt 24.4s) |
| DT-2 `500f6222a` | ×5 | 1.51 | 2 xanh, 3 đỏ: 9.5s ✓, 1.5m ✘, 1.5m ✘, 2.4s ✓, 1.5m ✘ |
| DT-3 `6b5865dcf` (DT-2 + DT-3) | ×3 | 3.61 | 1 xanh, 2 đỏ (90s) |
| DT-3 `6b5865dcf` | ×1 | 1.19 | xanh |
| DT-3 `6b5865dcf` | ×5 | 2.44 | 4 xanh, 1 đỏ (cả lượt 1.9m) |
| DT-3 `6b5865dcf`, phần ci-db co-phien-1440-1 | 2 lượt | 2.67 / 3.62 | đỏ cả hai lần ở đúng ca này |
| 18d `9e237ca`, chưa có DT-2 (dãy U, M6-01) | — | tải nặng | xanh, [360] 2.1s, [1440] 2.7s |

Bước treo (nhật ký pw:api): sau khi bấm nút đổi trạng thái và nhận lời từ chối, ca gọi
`photoMenu(page, 1, "Xoá ảnh")`. Playwright tìm thấy `getByRole('menuitem', { name: 'Xoá ảnh' })`, phần tử «visible,
enabled and stable», nhưng `li.cn-toast[data-type=error]` (sonner, góc dưới phải) chặn con trỏ; Playwright bấm lại mỗi
500ms tới hết 90s. Số dòng toast chặn trong nhật ký ×5: DT-2 519, main 5. Lần xanh là lần thông báo chưa kịp che.

Nghi: AC-1 của DT-2 thêm chân hồ sơ có nút gọi ở mọi trạng thái, làm hồ sơ cao hơn, nên menu ảnh mở thấp xuống đúng
chỗ thông báo nằm. Chưa có cặp phá chứng điều này.

Nhật ký gốc giữ ở máy Studio, thư mục `rf5-x3` trong scratchpad của phiên dãy C (không vào kho).
