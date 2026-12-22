# e2e-cho-tieu-diem-va-dung — thiết kế

Hàng của dãy U trong đợt «Điều phối studio», giám sát mở ngày 22/12/2026. Đầu vào là bản phân tích bằng Chrome DevTools
của giám sát (`.acceptance-runs/dieu-phoi-studio/side-session-notes/phan-tich-e2e-devtools-20261222.md`, kèm
script `…-probe.mjs`), đo trên `main` tại `ed6dea59b`. Vùng hàng: bốn tệp bài kiểm và thư mục hồ sơ này.

## Gốc rễ, theo bản phân tích

| Ca | Tín hiệu bài đang chờ | Tín hiệu đúng | Vì sao lệch |
|---|---|---|---|
| `sua-tren-o.spec.ts:278` «phim-giu-nguyen» | trình sửa ô biến mất (`toHaveCount(0)`) | bảng nhận tiêu điểm | `closeEditor` gỡ trình sửa trước, rồi mới trả tiêu điểm cho bảng trong một `requestAnimationFrame`. Space đến giữa hai khung thì rơi vào `body`. |
| `bang-hang-mot-dong-cong-cu.spec.ts:826` «AC-9» | dòng đầu của danh sách hiện ra (`waitFor()`) | dòng đầu nhận tiêu điểm | Base UI Menu đưa tiêu điểm vào dòng đầu ở khung sau lúc gắn. Hai lần ↓ đến sớm thì rơi vào nút, vùng sáng tới dòng thứ ba. |
| `dong-hop-xoa.spec.ts:482` «ảnh cổng · axe» | lời báo hiện ra (`toBeVisible()`, đúng cả khi độ mờ 0) | lời báo ở trạng thái cuối và trang đứng yên | sonner gắn lời báo với `data-mounted=false` (độ mờ 0) rồi chuyển độ mờ trong 400 ms. Chỗ chờ đứng yên nằm sau phép quét axe. |

Giả CPU chậm không làm lộ các lỗi này (15/15 xanh ở 10×). Tiêm trễ vào `requestAnimationFrame` thì làm lộ chúng tất định:
6/6 đỏ ở ca Space, 5/5 đỏ ở ca danh sách.

## Cách sửa — chỉ trong bốn tệp

1. **Space sau Escape** (`sua-tren-o.spec.ts`). Ngay sau `expect(editor(page)).toHaveCount(0)`, chờ bảng nhận tiêu
   điểm rồi mới nhấn. Bảng là phần tử `[data-slot="data-region-scroll-content"] [tabindex="0"]`, đúng chỗ
   `closeEditor` trả tiêu điểm, và cũng là bảng `openInventory` đã đòi `tabindex="0"`. Bài khai một hàm nhỏ
   `gridHasKeys(page)` trong chính tệp, dùng cho cả hai chỗ Escape rồi phím (Escape dòng 288 rồi Space, Escape dòng 309 rồi ArrowDown).
2. **Phím mũi tên sau khi mở danh sách** (`bang-hang-mot-dong-cong-cu-buoc.ts`). Thêm hàm
   `openStatusListByKey(page, key)`: đưa tiêu điểm vào nút trạng thái, nhấn phím, chờ dòng đầu hiện ra, rồi chờ dòng
   đầu nhận tiêu điểm. `openStatusList` (mở bằng chuột) giữ nguyên: mở bằng chuột không hứa đưa tiêu điểm vào dòng đầu.
   Ca AC-9 dùng hàm mới ở hai chỗ (Enter rồi ↓↓Enter; Space rồi Escape).
3. **axe trên lời báo** (`dong-hop-xoa.spec.ts`). Ngay sau bước di chuột, trước phép đo tràn và trước axe: chờ lời báo
   có `data-mounted="true"` và độ mờ tính ra là `"1"` (trạng thái hồ «hop-chua-ro» không có lời báo thì bỏ bước này),
   rồi `await dungYen(page)`. Lời gọi `dungYen` cũ trước khi chụp ảnh giữ nguyên.

Không đổi bộ lọc axe, kỳ vọng, khổ chạy hay thời hạn của ca nào.

## Bảng quét lớp viết trước (AC-4)

Luật đếm viết theo cú pháp, trước khi sửa. `kiem-lop.mjs` chạy luật trên ba tệp bài kiểm và tệp bước, ở gốc nhánh và ở
HEAD, rồi so số chỗ với bảng. Thiếu dòng, thừa dòng, hay một chỗ không có lời chờ đã định đều là đỏ có tên tệp và dòng.
Một «câu» là một câu lệnh kết thúc bằng `;` ở cùng khối ca.

- **Lớp A — phím sau Escape.** Một câu `keyboard.press("Escape")` mà câu gọi phím kế tiếp (`keyboard.press(` hay
  `.press(`) trong cùng ca chỉ cách nó bằng các câu `expect(…)`, `await expect…` hay lời gọi một hàm chờ, không có câu
  nào khác (nhấn chuột, `select(`, `typeInPrice(`, `goto`, `open(`, gọi hàm bước) chen giữa.
- **Lớp B — phím sau khi mở danh sách trạng thái bằng phím.** Ở gốc nhánh: một câu `keyboard.press("Enter")`,
  `keyboard.press("Space")` hay `keyboard.press(" ")` mà câu ngay sau là `statusLines(page).first().waitFor()` không đối
  số. Ở HEAD: mỗi lời gọi `openStatusListByKey(`; không còn cặp dạng cũ nào.
- **Lớp C — quét axe.** Mỗi `new AxeBuilder(`. Nếu nó nằm trong một hàm cục bộ, đếm từng lời gọi hàm ấy.

Số đếm trên gốc nhánh (`ed6dea59b`), chạy tay ngày 22/12 trước khi viết bảng: lớp A 3 chỗ (đều ở `sua-tren-o.spec.ts`;
các Escape khác của bốn tệp có câu khác chen giữa hoặc là câu cuối), lớp B 2 chỗ, lớp C 5 chỗ (4 lời gọi `check(` ở
`sua-tren-o.spec.ts`, 1 ở `dong-hop-xoa.spec.ts`).

| # | Lớp | Tệp | Chỗ (gốc nhánh) | Bước kế | Lời chờ phải có ngay trước bước kế |
|---|---|---|---|---|---|
| 1 | A | `tests/e2e/sua-tren-o.spec.ts` | Escape dòng 288, ca «phim-giu-nguyen» | Space dòng 290 | `gridHasKeys(page)` |
| 2 | A | `tests/e2e/sua-tren-o.spec.ts` | Escape dòng 309, cùng ca | ArrowDown dòng 313 | `gridHasKeys(page)` |
| 3 | A | `tests/e2e/sua-tren-o.spec.ts` | Escape dòng 336, ca «axe-sang-toi» | Escape dòng 337 | miễn: Escape thứ hai chỉ đóng lại cho chắc, không kiểm gì; bước kế của ca là một cú bấm chuột (`select`), không cần tiêu điểm |
| 4 | B | `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` | Enter dòng 849, ca AC-9 | ↓ ↓ Enter | `openStatusListByKey(page, "Enter")` |
| 5 | B | `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts` | Space dòng 863, ca AC-9 | Escape | `openStatusListByKey(page, "Space")` |
| 6 | C | `tests/e2e/sua-tren-o.spec.ts` | `check("giá")`, ca «axe-sang-toi» | quét axe | `shown(…)` ngay trước — đã có từ trước, không đổi |
| 7 | C | `tests/e2e/sua-tren-o.spec.ts` | `check("hỏi lại")` | quét axe | `shown(…)` — đã có, không đổi |
| 8 | C | `tests/e2e/sua-tren-o.spec.ts` | `check("trạng thái")` | quét axe | `shown(…)` — đã có, không đổi |
| 9 | C | `tests/e2e/sua-tren-o.spec.ts` | `check("đã bán")` | quét axe | `shown(…)` — đã có, không đổi |
| 10 | C | `tests/e2e-db/dong-hop-xoa.spec.ts` | `new AxeBuilder(` dòng 531, ca «ảnh cổng» | đo tràn, quét axe | chờ trạng thái cuối của lời báo, rồi `dungYen(page)` |

Escape sau khi mở danh sách bằng chuột (`readList`, `pickStatus`, ca ảnh) không vào lớp nào: menu đóng bằng bộ nghe
phím ở cấp trang, không cần tiêu điểm ở đâu; và bước kế của các chỗ ấy là lời chờ danh sách ẩn rồi một câu khác.

**Ruột lời chờ cũng được đo, không chỉ tên hàm.** `gridHasKeys` phải chứa
`toBeFocused()` trên `[data-slot="data-region-scroll-content"] [tabindex="0"]`; `openStatusListByKey` phải chứa
`toBeFocused()` trên `statusLines(page).first()`; lời chờ lời báo phải chứa `data-mounted` là `"true"` và độ mờ tính ra
là `"1"`. Không hàm nào trong ba hàm chứa `waitForTimeout(` hay `setTimeout(`. Một bản «thêm thời gian ngủ» mang đúng
tên hàm vẫn đỏ.

## Phép đo hai chiều

`rang/doi-chieu.mjs <ca> <ban>` dựng hai bản sao của bài, một từ gốc nhánh và một từ cây làm việc, trong
`.acceptance-runs/e2e-cho-tieu-diem-va-dung/doi-chieu/`. Script đổi các import tương đối thành đường tuyệt đối tới tệp
của kho; riêng ca AC-3 thì tệp bước cũng được chép theo bản, để bản cũ dùng tệp bước cũ. Script thêm một
`test.beforeEach` gắn init script, rồi chạy đúng một ca bằng cấu hình của chính kho. Cấu hình đo chỉ đổi `testDir`,
reporter (JSON ra tệp) và đường tuyệt đối của `globalSetup`. Kết quả đọc từ báo cáo JSON: trạng thái và lỗi đầu của
đúng ca ấy.

- `DELAY_RAF=1000`: bọc `requestAnimationFrame` để mỗi callback chạy trễ 1000 ms (dùng cho AC-1, AC-2, AC-3). Lượt chấm 1
  dùng 150 ms và hỏng ở E2: khi máy bận, Playwright hỏi trang chậm hơn 150 ms, tiêu điểm kịp về trước phím. 1000 ms
  dài hơn hẳn khoảng ấy và vẫn dưới thời hạn 5 s của mỗi lời chờ.
- `SLOW_TOAST`: đặt inline, `!important`, lên mỗi `[data-sonner-toast]` lúc nó gắn vào trang, chuyển cảnh độ mờ 8 s, giữ
  transform 400 ms (dùng cho AC-5). Phép tiêm này phải riêng cho toast: `DELAY_RAF` không chạm `data-mounted` của
  sonner, vì sonner bật thuộc tính ấy trong một effect của React, không qua `requestAnimationFrame`. Kéo dài độ mờ
  giữ đúng cơ chế lỗi: phép quét chạy khi độ mờ còn thấp. Đổi lại, lời chờ mới phải đợi đủ 8 s, nên ca sửa chạy lâu
  hơn; thời hạn 600 s của ca vẫn dư.

Bản cũ xanh dưới phép tiêm là đỏ của phép đo, vì khi ấy phép tiêm không làm lộ lỗi và màu xanh của bản sửa không
chứng gì.

## Quyết định

- Sửa trong bài kiểm, không sửa sản phẩm. Lối sửa `closeEditor` để trả tiêu điểm cùng lần gỡ là hàng sản phẩm riêng.
  Câu giao của hàng ghi rõ «Đây là sửa bài kiểm, không đổi mã sản phẩm».
- Không đụng `dung-yen.ts` và `settle.ts`: hàng `cho-ngan-mo-xong-that` của dãy A sửa ở đó. Lời chờ trạng thái cuối của
  lời báo vì thế viết ngay trong `dong-hop-xoa.spec.ts`.
- Phép đo hai chiều chạy chính bài kiểm, không chạy script dò lại các bước. Bản sao từ gốc nhánh làm chiều đỏ.

## Đặc tả UX

Hàng không chạm giao diện: chỉ sửa bài kiểm (bỏ đặc-tả-UX, xem sổ quyết định).
