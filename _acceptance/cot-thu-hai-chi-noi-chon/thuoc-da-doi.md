# Thước đã đổi giữa các vòng chấm — cot-thu-hai-chi-noi-chon

Bù cho bước `thuoc-vat.mjs --write` mà vòng 1–4 không chạy (sổ d-20261209T101659Z-46). Giám sát yêu cầu (G → U,
khoảng 10:25Z ngày 2026-12-09). Đây không phải phép so ảnh chụp của kit, mà là đối chiếu bằng tay qua lịch sử git.

Cách lập:

- Tệp thước là hợp của `thuocChup.tep` trong tệp args vòng 2, 3, 4 (531 tệp). Tệp args vòng 1 không còn.
- Commit lấy theo cha thứ nhất từ đỉnh vòng 1 `0f18cc66` tới `374b71dd`:
  `git log --first-parent 0f18cc66..374b71dd`.
- Mỗi commit được giữ lại nếu `git diff <commit>^1 <commit>` chạm ít nhất một tệp thước.
- Các vòng chấm: vòng 1 `0f18cc66`, vòng 2 `9ca6bde1`, vòng 3 `8e578aed`, vòng 4 `95aeaab8`. Cả bốn vòng đều không
  đạt, nên chưa phán quyết đạt nào dựa trên một lượt chưa được so.

| Commit | Sau vòng | Tệp thước đổi | Đổi gì, vì sao | Ai duyệt (sổ) |
| --- | --- | --- | --- | --- |
| `321bf0dd` | 1 | `tests/e2e-db/goc-nhin.spec.ts` | Lưu thành góc nhìn mới: bài chờ đúng góc nhìn mới thay vì bất kỳ `view=` nào (lượt 1 đỏ E5 vì chờ sai) | **Không có dòng sổ riêng** — xem dưới |
| `2142962c` | 1 | `rang/may-giu-nut-do.txt`, `tests/e2e-db/goc-nhin.spec.ts`, `tests/e2e/nut-cho-ban-do.ts`, `tests/may-giu-nut-ban-do.test.ts` | Bảy thẻ trạng thái có chỗ riêng trong bản đồ chỗ nút; hai ca thanh công cụ điện thoại chạy ở mọi khổ | giám sát: d-…000604Z-35, d-…000605Z-36 |
| `9dda7ec6` | 1 | `tests/e2e/thu-muc-ket-qua.ts`, `tests/thu-muc-ket-qua-dua.test.ts` | Bản sửa hạ tầng của dãy C: bỏ qua thư mục kết quả mà lượt khác vừa xoá | giám sát: d-…000606Z-37 |
| `210e8d77` | 1 | `rang/chup.config.ts`, `rang/chup.pw.ts`, `tests/e2e-db/goc-nhin.spec.ts` | Bộ chụp khung E11 (trước trên main, sau trên nhánh); `goc-nhin.spec.ts` cho đổi thư mục ghi ảnh E15 | **Không có dòng sổ riêng** — xem dưới |
| `9877075d` | 1 | `tests/e2e-db/goc-nhin.spec.ts` | Chỉ đổi đường nhập: giới hạn tên lấy từ `views-button-label.ts`, vì trình nạp của Playwright không đọc được `next/link` | **Không có dòng sổ riêng** — xem dưới |
| `9b8f54e6` | 1 | 11 tệp (`tools/deploy/*.test.ts`, `tests/*them-can*`, …) | Gộp main `9a89ec42` (#235): bài của hàng khác, đã qua cổng của chúng | gộp main, không phải thay đổi của hàng này |
| `17d0b00d` | 2 | `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` | Nút gập vẽ thành viên thuôn 28 × 48 (tạm, chờ chủ kho) | đề xuất treo chờ chủ kho: d-…012602Z-38 |
| `92bdee16` | 2 | `tests/e2e/app-shell.spec.ts`, `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`, `tests/e2e/khung-luoi-nut.spec.ts` | Nút gập làm như Verve, bỏ viên thuôn tạm | chủ kho: d-…015236Z-39 |
| `9d6546c2` | 2 | `evals.yaml` | Chữ E11 và AC-8 L2 cho nút gập kiểu Verve | chủ kho «chữ E11 và AC-8: duyệt»: d-…015705Z-40 |
| `78a573a9` | 3 | `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` | Bài viết trước: bấm vào chú thích của nút gập không được gập cột (bước soát vòng 3 tìm ra, ngoài hợp đồng) | **Không có dòng sổ riêng** — xem dưới |
| `6d40a0f6` | 3 | 51 tệp từ main `701f309a` (#238); riêng `tests/e2e/app-shell.spec.ts` có phần gỡ xung đột | Gộp main. Phần gỡ xung đột: cột thứ hai của `/inventory` và địa chỉ trạng thái mong các nơi chốn mẫu (`INVENTORY_PLACES`) | gộp main; **phần gỡ xung đột không có dòng sổ riêng** — xem dưới |
| `1af05954` | 3 | `evals.yaml`, `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` | Chữ E11 kiểu Verve; AC-8 L2 thêm khẳng định dương cho vòng tiêu điểm | chủ kho «Cấp»: d-…051743Z-41 |
| `e8c84219` | 3 | `_acceptance/config.yaml` | E5 vào `model_evals`, chạy riêng sau mọi lệnh | chủ kho «lối E5: A»: d-…052359Z-42 |
| `95aeaab8` | 3 | `_acceptance/config.yaml` | `suites_after_evals: true` | chủ kho «Đồng ý theo khuyến nghị»: d-…053319Z-43 |
| `29d57219` | 4 | `tests/cot-thu-hai-chi-noi-chon.test.tsx` | Bài viết trước cho lỗi AC-5 (lựa chọn trạng thái đi theo sang góc nhìn khác) | giám sát G-0912-73 mục 3: d-…-47 (ghi bù) |
| `562d7e60` | 4 | `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts` | Bài viết trước: thanh công cụ một dòng ở 1024 | chủ kho «Đồng ý theo khuyến nghị»: d-…081702Z-44 |
| `6e0da00c` | 4 | `tests/e2e/gui-link.spec.ts` | Bài gui-link đọc căn a nơi lưới vẽ nó (ba chỗ cuộn; không đổi khẳng định) | giám sát G-0912-81 và hai lần duyệt sau: d-…100118Z-45 |

## Commit đổi thước không có dòng sổ riêng

Bảng chỉ nêu, không hợp thức hoá: chưa ai duyệt riêng năm thay đổi dưới đây trên sổ.

- `321bf0dd`: đổi phép chờ trong `tests/e2e-db/goc-nhin.spec.ts` (9 dòng thêm, 3 dòng bớt). Bảng
  `bai-kiem-da-doi.md` ghi tệp này dưới G-0812-28, nhưng G-0812-28 có trước commit này.
- `210e8d77`: hai tệp mới trong `rang/` để chụp khung E11, và một chỗ trong `goc-nhin.spec.ts` cho đổi thư mục ghi ảnh.
- `9877075d`: một dòng nhập trong `goc-nhin.spec.ts`.
- `78a573a9`: một ca mới, 23 dòng thêm, không bớt.
- Phần gỡ xung đột của `6d40a0f6` trong `tests/e2e/app-shell.spec.ts` (`git show 6d40a0f6 --cc`):
  - Khối 1 giữ trọn phía main: `SCREENS` có `STATUS_PLACE` và khoá `entry`, `RAIL` lấy theo `entry`. Chỉ một chú
    thích được viết lại.
  - Khối 2: khoá `/inventory` và khoá `STATUS_PLACE` của main nay cùng mong các nơi chốn mẫu (`INVENTORY_PLACES`), theo
    AC-1 đã duyệt của IA-3. Main mong «Tất cả hàng» cùng bảy trạng thái. Khoá `/sent` của nhánh bị bỏ, vì main đã đưa
    `/sent` ra khỏi `SCREENS` (hàng 16, G-0812-104).
  - Không khẳng định nào của main bị bỏ: `expect(` main 78, nhánh 79, sau gộp 79; ca `test(` 24 cả hai phía.
    `STATUS_NAMES` vẫn dùng để bấm thẻ trạng thái (dòng 280).

Giám sát đọc diff lúc 10:30Z ngày 2026-12-09, không phải chủ kho duyệt: `321bf0dd` làm phép chờ chặt hơn (chờ góc nhìn
khác góc nhìn cũ, kèm tên); `9877075d` chỉ đổi đường nhập; `78a573a9` thêm một ca mới; `210e8d77` thêm bộ chụp E11.
Giám sát kết luận không thay đổi nào nới thước. Phần gỡ xung đột ở trên do dãy U đọc.

## Giữa vòng 5 (`3c0f7184`) và vòng 6

Vòng 5 đã chạy `thuoc-vat.mjs --write`: thước không lệch, lượt chấm không ghi vào cây. Sau vòng 5, ba tệp thước đổi:

| Commit | Tệp thước đổi | Đổi gì, vì sao | Ai duyệt (sổ) |
| --- | --- | --- | --- |
| `f0e1eab2` | `tests/cot-thu-hai-chi-noi-chon.test.tsx` | Ca AC-5 có sẵn thêm bước «về A» (A→B→A); chỉ thêm khẳng định, đỏ trước khi sửa | giám sát (G → U khoảng 11:40Z): bản sửa và bước «về A» được duyệt; lỗi do bước soát vòng 5 tìm ra |
| `f0e1eab2` | `tests/cot-thu-hai-chi-noi-chon-cuon-lai.test.ts` (mới) | Bài kiểm tất định: hàng mở từ địa chỉ được cuộn lại khi khung nhìn co trong 1 giây, và chỉ khi ấy; đỏ trước khi sửa | giám sát: d-20261209T112435Z-48 |
| `8066cb0e` (gộp main `4a94bd2e`) | `tests/them-can-tren-luoi.test.ts` | Bài của hàng khác, từ main (`b8abb942`, `b09579f5`) | gộp main, giám sát cho gộp trước vòng 6 |

Không thay đổi nào ở `_acceptance/config.yaml`, `evals.yaml` hay `rang/`. E12 chạy như vòng 5 (chủ kho: «Như vòng 5»,
d-20261209T123519Z-51).
