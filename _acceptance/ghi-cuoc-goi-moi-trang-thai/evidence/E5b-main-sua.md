# E5b của main đỏ vì DT-2, và cách sửa

Tìm ra khi thử DT-3 trước s4: lượt ci-db ở `3d640f9d8` đỏ đúng một ca. DT-3 gộp đỉnh DT-2 `00d8c3c1e` (vòng 2 PASS).
Lượt chấm DT-2 không chạy trọn e2e-db, nên không bắt được ca này.

## Ca đỏ

`tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts:242` [1440], «E5b · no bar on the viewer's own unit; «Sau» to someone
else's brings it back»:

    Error: expect(locator).toHaveCount(expected) failed
    Locator:  locator('[data-slot="record-footer"]')
    Expected: 0
    Received: 1

- Mini M6 (tải 24): đỏ, 21.9s. Studio, ci-db-chia-phan phần co-phien-1440-1: đỏ, 22.0s.
- Đỉnh DT-2 `00d8c3c1e`, Studio, lane c, ×2: đỏ 2/2, 22.0s, cùng lỗi. Không phải chập chờn.

## Vì sao

AC-1 của DT-2 (commit `f3139f456`) đổi `callFooterShown` từ «ListAgent giữ căn và căn Đang bán» thành «ListAgent giữ
căn, mọi trạng thái». Ô nút gọi (`RecordCallFooter`) vẽ `data-slot="record-footer"`. Căn mà E5b chọn là căn mình giữ,
không ở Đang bán, nên trước DT-2 chân hồ sơ trống, giờ có nút gọi. E5b đếm mọi `record-footer` và đòi 0, trong khi
câu chữ của ca là «no bar»: thanh hỏi người giữ căn không hiện trên căn mình giữ.

## Sửa (G duyệt hướng 1, luật 31 thêm đúng tệp này vào vùng DT-2)

Ca giờ đòi: trên căn mình giữ, không có `record-footer` nào ngoài ô chứa nút gọi
(`filter({ hasNot: [data-slot="record-call-open"] })` = 0). Phép này bắt cả hai dạng của thanh hỏi: nút
`ask-list-agent` và dòng lý do `ask-locked-reason` (căn khoá hay không ai giữ), cả hai nằm trong `record-footer` của
`ask-list-agent.tsx`. Vế «Sau» sang căn người khác giữ thì thanh trở lại giữ nguyên. Không nới thời gian chờ.

## Chứng không làm yếu (cặp phá, Studio, lane c, [1440], `--retries=0`)

| Lượt | Thay đổi tạm | Kết quả |
|---|---|---|
| 1 | không | xanh (14.4s) |
| 2 | khung hồ sơ đưa căn mình giữ sang nhánh thanh hỏi, và thanh hỏi bỏ chốt «căn mình giữ thì không vẽ» | đỏ ở dòng mới: Expected 0, Received 1 |
| 3 | như 2, và thanh hỏi vẽ dòng khoá cho căn mình giữ | đỏ ở dòng mới: Expected 0, Received 1 |
| 4 | gỡ hết | xanh (12.8s) |

Hai tệp phá tạm: `src/modules/listings/ui/listing-record.tsx` (điều kiện chọn ô chân) và
`src/modules/listings/ui/ask-list-agent.tsx`; trả lại bằng `git checkout` sau mỗi lượt, cây sạch sau lượt 4. Lần phá
đầu chỉ sửa `ask-list-agent.tsx` vẫn xanh: khung hồ sơ không gắn thanh hỏi trên căn mình giữ, nên phá ấy không chạm
màn; lượt 2 và 3 phá đúng chỗ khung chọn.

Ca mới trên main `ea4860b8b` (worktree tạm, đã gỡ), ×2: xanh 2/2.

## Quét lớp (luật 56)

`grep` `record-footer`, `callFooterShown`, `record-call-open` trong `tests/e2e` và `tests/e2e-db`. Chỉ E5b đếm
`record-footer` với kỳ vọng 0. Các chỗ còn lại không cần sửa:

- `hoi-dau-chu-bao-sai.spec.ts` :156, :179, :200 (chân hồ sơ không cuộn theo thân) và :418 (thông báo lỗi trong chân):
  đều trên căn người khác giữ, AC-1 không đổi.
- `tests/e2e/nhan-can-doi-nguoi-giu.spec.ts` :93 `FOOT`: chỉ đo tràn khổ và axe.
- `tests/e2e/ho-so-can-khuon.spec.ts` :421, :440 và `tests/e2e/khuon-tao-moi.spec.ts` :318: luật một nút chính, không đếm.
- `tests/e2e/sua-thong-tin-can.spec.ts` :138: đọc biến chiều cao chân hồ sơ.
- `tests/e2e-db/ghi-cuoc-goi-hien-ngay.spec.ts` :198: đếm nút gọi ở người không giữ căn; AC-1 không đổi vế đó.
- Các chỗ còn lại chỉ bấm `record-call-open`, không đếm.

Khớp với kết quả chạy ở DT-3: `make e2e` (M6-01) và ci-db (Studio) chỉ đỏ đúng E5b.

## Chốt thêm: thanh hỏi trong chính chân có nút gọi (G 20/12)

Bộ lọc `hasNot` bỏ qua chân hồ sơ chứa nút gọi, nên một lỗi vẽ thanh hỏi vào cùng chân ấy sẽ lọt. Ca thêm hai assert trực
tiếp trên căn mình giữ: `[data-slot="ask-list-agent"]` = 0 và `[data-slot="ask-locked-reason"]` = 0. Chạy lại cả bốn
cặp phá ở worktree tạm từ `fae681646` (Studio, lane c, [1440], `--retries=0`):

| Lượt | Thay đổi tạm | Assert đỏ |
|---|---|---|
| 1 | không | xanh (31.0s) |
| 2 | (a) thanh hỏi riêng, nút hỏi, trên căn mình giữ | bộ lọc `record-footer` không chứa nút gọi |
| 3 | (b) thanh hỏi riêng, dòng khoá, trên căn mình giữ | bộ lọc `record-footer` không chứa nút gọi |
| 4 | (c) nút hỏi vẽ trong chân có nút gọi (`call-footer.tsx`) | `ask-list-agent` = 0 |
| 5 | (d) dòng khoá vẽ trong chân có nút gọi (`call-footer.tsx`) | `ask-locked-reason` = 0 |
| 6 | gỡ hết | xanh (32.2s) |

Mỗi lượt đỏ đúng ở assert nhắm nó. Cây trả lại bằng `git checkout` sau mỗi lượt.

## ci-db trọn ở đỉnh mới (luật 42 cho thay đổi này)

Studio, lane c (5581), `ci-db-chia-phan.sh` với ba phần cùng lúc, một thư mục báo cáo cho cả mười phần.

| Phần | Đỉnh | Kết quả |
|---|---|---|
| chuan-bi, khong-phien, cach-ly-bai-db | `fae681646` | đạt |
| co-phien-360-2, 414-2, 1024-2 | `fae681646` | đạt |
| co-phien-360-1 | `e9152fb6f` | đạt, 338 qua |
| co-phien-414-1 | `e9152fb6f` | đạt, 308 qua |
| co-phien-1024-1 | `e9152fb6f` | đạt, 329 qua |
| co-phien-1440-1 (có E5b mới) | `e9152fb6f` | đạt, 442 qua (19.8′) |
| co-phien-1440-2 (có Review Focus 5) | `e9152fb6f` | đạt, 210 qua (13.9′) |
| dem, trên đủ mười báo cáo | `e9152fb6f` | đạt: giao 384, nhận 384, rơi 0, đỏ nhầm 0 |

Sáu phần đạt ở `fae681646` vẫn tính cho `e9152fb6f`: hai đỉnh chỉ khác `tests/e2e-db/hoi-dau-chu-bao-sai.spec.ts`,
tệp ấy nằm ở nửa 1 nên chỉ các phần nửa 1 chạy nó, và cả bốn phần nửa 1 đã chạy lại ở `e9152fb6f`.

Lượt đầu ở `fae681646` (22:32–23:27Z) đỏ vì hai lý do, không lý do nào thuộc DT-2:

- Bốn phần nửa 1 hỏng sau 14–19 giây, chưa ca nào chạy: `ENOENT … design/role-screen-buttons.md`. Tệp này bị gitignore
  và chỉ `make design-role-table` sinh; worktree DT-2 chưa từng chạy `make check`. Đã sinh lại rồi chạy lại bốn phần ấy.
  Ghi việc sau mốc KIT-S11 (bước `chuan-bi` của ci-db tự sinh tệp).
- `tests/e2e-db/san-sang-ban.spec.ts:166` [1440] «Review Focus 5» hết 90 giây, không locator nào hỏng, đúng lúc C chạy
  cặp phá E5b song song trên Studio. Chạy lại trong co-phien-1440-2 ở `e9152fb6f` (tải 1′ lúc mở 4.58): đạt.
