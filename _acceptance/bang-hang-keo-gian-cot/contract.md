---
schema_version: 1
feature: "Đầu chủ kéo mép cột của Bảng hàng để giãn hay thu một cột, và trả về bề rộng mặc định khi cần"
slug: bang-hang-keo-gian-cot
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: implemented
approved_by: Manh Phan
approved_at: 2026-12-19
design_doc: _acceptance/bang-hang-keo-gian-cot/design.md
---

# Acceptance Contract: bang-hang-keo-gian-cot

## Context

Hàng lộ trình BH-5, đợt `bo-cuc-bang-hang`, mốc «Ra mắt» 21/12, mã phạm vi KG1, KG2. Chủ kho 16/12 17:24: «với data grid
thường cho người dùng kéo giãn các cột?». Hình mẫu: bản thử `2d58bedf`. Người dùng: Đầu chủ, Đầu khách, Trưởng nhóm trên
máy tính và máy tính bảng.

Source input: hàng BH-5 của `docs/plan/lo-trinh.json` · `opportunity.md` · `design.md` của hồ sơ ·
`docs/tri-thuc/raw/2026-12-17-bo-cuc-bang-hang/loi-chu-kho.md` · `dau-bai.md` mục 1b, 3c, Hỏi 6.

## Criteria

- **AC-1** — Given Bảng hàng có căn ở 1024 và 1440, When kéo mép phải của một đầu cột bằng chuột rồi thả, Then trong lúc kéo
  một vạch dọc bảng đi theo con trỏ và chưa cột nào đổi; thả ra thì mép cột ấy đứng đúng chỗ vạch đã dừng (lệch không quá
  2 px), cột khác giữ bề rộng; bảng không sắp xếp lại, không mở menu đầu cột, không đổi ô đang chọn. Bấm mép mà không kéo
  thì không cột nào đổi. Kéo bằng ngón tay trên máy tính bảng cũng vậy và bảng không cuộn theo tay. Khi đã ẩn nhiều cột và
  các cột cộng lại hẹp hơn bảng: cột bên trái mép vừa kéo giữ nguyên, phần dư vào các cột chưa kéo ở bên phải, không có thì
  để trống sau cột cuối.
- **AC-2** — Given bàn phím ở 1440, When Tab từ ô lọc của một cột (cột nào đang hiện cũng vậy), Then tiêu điểm tới mép của cột ấy, thấy được viền tiêu
  điểm, tên đọc được là «Đổi bề rộng cột <tên cột>» kèm bề rộng hiện tại, nhỏ nhất, lớn nhất; mũi tên phải và trái đổi đúng
  16 px mỗi lần, Home về nhỏ nhất, End tới lớn nhất, tiêu điểm ở lại mép; Tab đi tiếp và thân bảng vẫn là một điểm dừng.
- **AC-3** — Given một cột đã kéo và một cột khác cũng đã kéo, When bấm đúp mép cột đầu, hay đứng ở mép ấy bấm Enter, Then
  riêng cột ấy về bề rộng tự tính, cột kia giữ bề rộng đã kéo.
- **AC-4** — Given menu «Hiển thị», When chưa cột nào bị kéo, Then menu y như hôm nay; When có ít nhất một cột đã kéo, Then
  menu có thêm dòng «Trả bề rộng cột về mặc định», bấm dòng ấy thì mọi cột về bề rộng tự tính và lần mở sau dòng ấy không
  còn.
- **AC-5** — Given một cột đã kéo, When tải lại trang, mở Bảng hàng ở thẻ mới, đổi nơi, đổi trạng thái hay mở một góc nhìn,
  Then cột ấy vẫn ở bề rộng đã kéo; góc nhìn đang mở không báo «đã đổi» vì kéo cột và cách xem đem lưu không mang bề rộng;
  máy chỉ giữ tên trường, bề ngang bảng, một số đại diện cho các cột đang hiện, và số, không giữ giá trị nào của căn; chỗ nhớ hỏng hay bị trình duyệt chặn (cả đọc lẫn ghi) thì các cột mở ở bề
  rộng tự tính và vẫn kéo được trong phiên ấy.
- **AC-6** — Given các mức giới hạn, When kéo hay bấm phím quá mức, Then cột dừng ở mức: hẹp nhất là mức sàn hôm nay của cột
  (ô lọc còn gõ được, nút sắp xếp của cột Căn không bị cắt), rộng nhất 640 px, riêng Căn và Toà mỗi cột không quá 35 % bề
  ngang bảng, và mọi phần đứng yên cộng lại (cột số dòng, Căn, Toà, cột «…») không quá 80 %. Bề rộng tự tính không bao giờ bị
  mức này làm hẹp đi. Kéo hai cột hết mức ở 768, 1024, 1440, hay kéo hết mức ở 1440 rồi ghim hồ sơ cạnh bảng hoặc thu cửa sổ
  xuống 1024 và 768 mà không kéo lại, thì mép của từng cột đứng yên vẫn nằm trong khung nhìn và các cột cuộn còn ít nhất 20 %
  bề ngang bảng; bảng rộng trở lại thì cột về đúng bề rộng đã kéo. Ở 1024 hồ sơ nổi đè lên bảng như hôm nay, nên ca ấy đo
  sau khi đóng hồ sơ.
- **AC-7** — Given máy chưa kéo cột nào, When mở Bảng hàng ở 1024 và 1440 (cột trái mở và gập), Then bề rộng từng cột bằng
  đúng bề rộng ở main trên cùng dữ liệu (chênh 0 px) và cột «Về tay» nằm trọn trong khung nhìn đầu ở 1440; điện thoại không
  có mép kéo; bảng chưa khai kéo cột (hôm nay là bảy bảng ở «Màn cùng khối») không có mép kéo và bề rộng cột không đổi.
- **AC-8** — Given một cột đã kéo, When gõ vào ô lọc, sắp xếp, ẩn hiện cột, nhóm theo Toà, chọn và chép vùng ô, sửa một ô, mở
  hồ sơ, vào toàn màn hình, Then mỗi việc làm như trước khi kéo: ô lọc giữ tiêu điểm khi gõ tiếp, cột ẩn rồi hiện lại giữ bề
  rộng đã kéo, đầu cột thẳng với ô ở mọi chỗ cuộn, trang không cuộn ngang; quét trợ năng không có lỗi nặng ở sáng và tối.
- **AC-9** — Given sổ hành vi và các bài thử cũ của các hồ sơ đã ký bị đổi lời (bảng ở `design.md`), When đọc
  `design/behaviors.md` và chạy trọn bài đơn vị và bài trình duyệt, Then mục «Bề rộng cột» nói bề rộng tự tính là mặc định
  và ghi đủ cách kéo, cách trả, chỗ nhớ và các mức; bài cũ xanh, không bài nào bị bớt phép so hay nới ngưỡng so với main,
  **trừ đúng một hằng**: trần số lần bấm Tab của bài đi Tab trong `tests/e2e/sheet.spec.ts`, từ 60 thành 60 cộng số cột đang
  hiện (Bảng hàng hiện 14 cột, nên là 74). Lý do: mỗi cột thêm đúng một chỗ dừng là mép của nó. Bài ấy vẫn phải đi qua mép
  của mọi cột, tới cột cuối rồi tới thân bảng; thiếu một mép là đỏ.
- **AC-10** — Given khung bảng dùng chung, When một bảng khai tên của nó để bật kéo cột, Then bảng ấy có mép kéo, trả bề rộng
  và chỗ nhớ riêng theo tên, không phải sửa khung; kéo cột ở bảng này thì bảng kia không đổi, kể cả khi hai bảng có cùng
  trường; bảng không khai tên thì không có mép kéo dù có «Hiển thị»; hai bảng trong mã khai trùng tên thì bài kiểm đỏ. Bảng
  có cột «…» cũng dừng ở mức của AC-6, và cột thứ hai đang đứng yên thì vẫn đứng yên khi kéo.

## Coverage

Quét không gian (Zwicky) trên năm trục; Core là các AC, ô Later/Never ở Out of scope. Chân ngành: chế độ kéo cột của ReUI
Data Grid và mép cột trái của kho `[NGÀNH: ReUI data-grid columnsResizable — đã đọc mã, không dùng được vì mã cột có dấu
chấm]`.

- Cách đổi: chuột, ngón tay (AC-1) · bàn phím (AC-2) · trả một cột (AC-3) · trả mọi cột (AC-4).
- Loại cột: cuộn (AC-1) · đứng yên (AC-6) · đang ẩn rồi hiện (AC-8) · số dòng và «…» không kéo được (Out of scope).
- Đời của bề rộng: trong phiên (AC-1) · tải lại, thẻ mới (AC-5) · đổi nơi, góc nhìn (AC-5) · chỗ nhớ hỏng (AC-5) · bảng
  hẹp lại (AC-6) · chưa từng kéo (AC-7).
- Khổ và cách dùng: 360 (AC-7) · 768, 1024, 1440 (AC-1, AC-6) · hồ sơ mở cạnh (AC-6) · toàn màn hình (AC-8).
- Lời đã ký và màn khác: Bảng hàng chưa kéo (AC-7) · bảng khác (AC-7, AC-10) · sổ hành vi và bài cũ (AC-9).

## Màn cùng khối

Khối đổi ở hàng này: khung bảng dùng chung (kéo mép cột, dòng trả bề rộng trong «Hiển thị»). Chủ kho 19/12, do phiên giám
sát chuyển (G-1912-76): «Mọi bảng, cùng BH-7». BH-7 là hàng `luoi-mot-kieu-dong-cong-cu`, làm sau hàng này.

| Bảng | Kéo giãn cột |
| --- | --- |
| Bảng hàng | đổi ở hàng này |
| Liên hệ | BH-7 |
| Đã gửi | BH-7 |
| Nhãn riêng | BH-7 |
| Trường riêng | BH-7 |
| Từ điển giá trị | BH-7 |
| Căn chờ khớp | BH-7 |
| Mẫu nhập | BH-7 |

## Đường đo

Ngưỡng sống của `opportunity.md` nối sang tiêu chí và bài đo — mỗi điều một bài đỏ khi phá:

- Kéo được mép cột bằng chuột và bằng bàn phím — số từ E1, E2 · AC-1, AC-2 bảo đảm
- Có lối trả một cột và mọi cột về mặc định — số từ E3, E4 · AC-3, AC-4 bảo đảm
- Bề rộng đã kéo còn sau khi tải lại trang — số từ E5 · AC-5 bảo đảm
- Cột đứng yên không bị kéo tới mức che hết bảng — số từ E6 · AC-6 bảo đảm
- Chưa kéo thì mọi bề rộng như trước, cột Về tay vẫn trong khung nhìn đầu ở 1440 — số từ E7 · AC-7 bảo đảm
- `design/behaviors.md` mục Bề rộng cột sửa theo — số từ E9 · AC-9 bảo đảm

Bỏ có tên: phần UAT của ngưỡng không đo ở vòng này — UAT một lần khi hết lộ trình MVP (lời chủ kho); Cổng Giá trị đọc
bảng này khi ấy.

## Vai × Màn

Hàng này không quyết vai nào vào màn nào; khối ghi ai gặp phần đổi trên màn mà hợp đồng chạm.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — kéo, trả bề rộng cột (AC-1…8) | được — như Đầu chủ | được — như Đầu chủ | được — như Đầu chủ khi vai mở Bảng hàng |

## Out of scope

- **OOS-1** — Lưu bề rộng cột vào góc nhìn hay đồng bộ giữa hai máy (trừ khi chủ kho chọn lối B của Hỏi-1).
- **OOS-2** — Bật kéo cột ở bảy bảng khác: BH-7 (`luoi-mot-kieu-dong-cong-cu`) bật, theo lời chủ kho 19/12. Khung chung làm ở
  hàng này (AC-10).
- **OOS-3** — Kéo để đổi chỗ cột; kéo cột số dòng và cột «…».
- **OOS-4** — Điện thoại: dưới 768 px Bảng hàng là danh sách thẻ, không có cột.

## Notes

- Hàng không có migration, không đọc hay ghi dữ liệu của sàn, không có thao tác ghi qua `/api/v1`. SP-1, SP-3, SP-4 không bị
  chạm: chỗ nhớ trên máy chỉ có tên trường, số điểm ảnh, bề ngang bảng và một số đại diện cho các cột đang hiện.
- Hình mẫu: bản thử `2d58bedf`. Ba chi tiết chủ kho chưa nói tới ghi rõ ở `design.md`; không ghi «đã chốt».

### Vùng và làn ghim

- Vùng khai: `src/components/candidate/**`, `src/modules/listings/ui/**`, `design/behaviors.md`, `design/intake/keo-gian-cot.yaml`,
  `design/screens.yaml` (thêm ba trạng thái), `DESIGN.md`, `design/export/**`, `tests/column-resize*.test.ts*`, `tests/e2e/bang-hang-keo-gian-cot*`, và hai bài cũ
  `tests/e2e/sheet.spec.ts` (thêm mép cột vào danh sách điểm dừng Tab, nới trần số lần bấm Tab), `tests/display-menu.test.tsx` (thêm ca có cột đã kéo).
- Làn phải ghim lại: 0 theo dự tính — nhánh chỉ mang hồ sơ của chính hàng, như BH-4 (25 bài cũ đổi lời, 0 làn ghim). Chưa đo
  được trước khi có mã: số thật lấy từ lưới trước-gộp ở S4. PR đang mở chạm cùng vùng mã mà gộp sau BH-5 thì có thể phải
  ghim lại hồ sơ của nó: #344, #357, #374.
- Chạy thử bài cũ trên bản bấm được (19/12, ở 1024 và 1440): bài đơn vị 7588 xanh, 4 đỏ vì hồ sơ
  chưa kê khối mới; kê xong chạy lại hai tệp ấy thì xanh. 42 tệp bài trình duyệt có mở Bảng hàng
  cho 864 xanh, 2 đỏ. Hai đỏ là một bài ở hai khổ: `sheet.spec.ts` đi Tab «đang lọc», vòng đi dừng ở lần bấm thứ 60 trước khi
  tới cột cuối vì mỗi cột thêm một chỗ dừng. Sửa bài ấy theo ngoại lệ ghi ở AC-9: trần là 60 cộng số cột, và đòi thêm đủ mép cột, không bớt điểm
  dừng nào. Chưa chạy thử: khổ 360 và 414, bài cần cơ sở dữ liệu.
