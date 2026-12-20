---
schema_version: 1
feature: Core Web Vitals của người dùng thật được thu theo từng sàn, và lệnh số đo của hàng 20 đọc được chúng
slug: cwv-nguoi-dung-that
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, db]
screens: []
status: signed-off
approved_by: Manh Phan
approved_at: 2026-12-17
design_doc: _acceptance/cwv-nguoi-dung-that/design.md
---

# Acceptance Contract: cwv-nguoi-dung-that

## Context

Hàng 20a của lộ trình (nhóm ra mắt, mã R2, mốc Ra mắt 21/12), lát sau của hàng 20 (`so-do-dot-bo-sheet`, PR #339). Đường
đi: thành phần phía khách dùng `useReportWebVitals` của Next gửi LCP, INP, CLS khi trang ẩn tới `POST /api/v1/web-vitals`;
cửa thao tác chung với thao tác mới `recordWebVitals`; bảng `web_vital_samples` theo sàn (migration `051`); lệnh
`make so-do` của hàng 20 in p75 và số lần đo theo sàn.

Source input: `docs/plan/lo-trinh.json` hàng 20a; ô cơ hội `_acceptance/cwv-nguoi-dung-that/opportunity.md` (Cổng Đáng
`build`, 17/12). Thiết kế: `_acceptance/cwv-nguoi-dung-that/design.md`. Luật sản phẩm chạm: SP-1 (bảng mới theo sàn, một
cửa ghi; lệnh số đo đọc bằng quyền chủ cơ sở dữ liệu — Hỏi-3). Hạng: hàng ghi T2; máy suy T3 vì vòng chạm `db/**`, `ontology/**`, `tools/**`, `architecture/modules.yaml`
(`risk_tiers.t3_paths`) — có Cổng 1.5 duyệt kế hoạch. Không có màn hình.

Người trong ca: Đầu chủ P và Quản trị sàn S của sàn A; Trưởng nhóm Q của sàn B; một người M thuộc cả A và B. Sàn mẫu
«[Sàn A]», «[Sàn B]», tên «[Tên]», số «0900 000 0xx». Câu «theo Hỏi-n» ghim lối khuyên của thẻ Cổng Phạm vi; người trả khác
thì câu ấy đổi trước khi dựng.

## Criteria

- **AC-1 — Số của người dùng thật về tới bảng, đúng sàn.** (cross-layer) Given P đã đăng nhập sàn A · When P mở Bảng hàng,
  bấm một ô, rồi chuyển sang thẻ khác của trình duyệt · Then bảng `web_vital_samples` có đúng một dòng LCP, một dòng INP và
  một dòng CLS mới, mỗi dòng mang `company_id` của sàn A, mã màn `inventory`, (theo Hỏi-2) khổ máy của bề ngang lúc đo, và
  giá trị bằng giá trị trình duyệt đã đo; cửa được gọi đúng một lần cho lần tải trang ấy. Ma trận viết trước ba nhánh, mỗi
  nhánh khẳng định số lần gọi cửa và mã màn từng dòng: đóng thẻ (bắn cả ẩn lẫn `pagehide`) → một lô; ẩn, hiện, ẩn lại → một
  lô, lần ẩn sau không gửi; mở Bảng hàng rồi đi sang Liên hệ trong ứng dụng rồi ẩn → một lô, mỗi dòng mang mã màn lúc đo.
- **AC-2 — Bản ghi không mang ai và không mang gì của màn.** (cross-layer) Given một lô hợp lệ mà thân còn có thêm trường
  tên, số điện thoại, email, đường dẫn đầy đủ có mã căn và chuỗi chữ của màn · When cửa nhận lô · Then dòng ghi chỉ có các cột
  `id, company_id, metric, value, screen, form_factor, recorded_at`; không cột nào của bảng là người dùng, đường dẫn hay chữ
  tự do; không chuỗi nào của các trường thừa có ở bất kỳ cột nào của bảng. Chuỗi «[Tên] 0900 000 011» đặt vào chính ô mã
  màn hay ô khổ máy thì cửa trả 400 và không ghi.
- **AC-3 — Cửa từ chối mà không ghi.** Given lần lượt: không có phiên; phiên chưa chọn sàn; tên chỉ số ngoài LCP/INP/CLS;
  giá trị âm, không hữu hạn hay quá trần (LCP > 60 000 ms; INP > 60 000 ms; CLS > 10); mã màn ngoài danh sách; khổ máy
  ngoài `phone`, `tablet`, `desktop`; lô quá 10 số; thân không phải JSON · When gửi tới `POST /api/v1/web-vitals` · Then cửa trả 401 cho hai ca đầu và 400 cho các ca sau, bảng không thêm
  dòng nào — kể cả khi lô có số hợp lệ đứng trước số sai.
- **AC-4 — Cách ly giữa hai sàn.** Given vai API đặt sàn A qua câu lệnh của cửa · When chèn một dòng mang `company_id` của sàn
  B, đọc, sửa hay xoá bất kỳ dòng nào của bảng · Then chèn cho B bị từ chối; vai API không đọc, sửa, xoá được dòng nào, kể cả
  dòng của A; bảng có row level security bắt buộc. Ca 20a của `db/tests/cach-ly.sql` in `ok`.
- **AC-5 — Gửi hỏng thì màn không đổi.** (cross-layer) Given P đang dùng Bảng hàng · When cửa trả 500, mạng đứt hay
  `sendBeacon` trả false · Then không có thông báo, không có lỗi trang hay lỗi bảng điều khiển do việc gửi, Bảng hàng vẫn
  sửa được ô như trước, và cửa nhận nhiều nhất một lô cho lần tải trang ấy (`sendBeacon` trả false thì một lần `fetch`
  keepalive thay nó, không lần nào nữa).
- **AC-6 — Lệnh số đo in ba số theo sàn, đúng đáp án.** (theo Hỏi-3: đọc bằng quyền chủ, giao dịch chỉ đọc; theo Hỏi-4:
  p75 là `percentile_disc`) Given dữ liệu mẫu có đáp án ghi sẵn: sàn A có lần đo của cả ba chỉ
  số trong kỳ và vài lần ngoài kỳ (23:30 ngày cuối kỳ giờ Việt Nam được tính, 00:30 hôm sau không); sàn B có LCP mà không
  INP · When chạy `make so-do` (chữ và `JSON=1`) · Then khối mỗi sàn có dòng LCP, INP, CLS với p75
  và số lần đo bằng đáp án; chỉ số không lần đo in «— · 0 lần đo» (JSON `p75: null, so_lan: 0`); (theo Hỏi-2) dòng theo
  khổ máy cũng bằng đáp án; thêm lần đo vào sàn B thì khối sàn A không đổi từng byte.
- **AC-7 — Lệnh vẫn chỉ đọc và chỉ in số.** Given cơ sở dữ liệu có lần đo của hai sàn · When chạy `make so-do` · Then số dòng
  và băm mọi bảng trước và sau bằng nhau; đầu ra chỉ có tên sàn, ngày, nhãn, số và ghi chú cố định — không mã màn lẻ nào
  đi kèm người, không chuỗi riêng của dữ liệu mẫu.

## Coverage

Quét bằng morphological-scan, preset entity-feature, quanh một lần đo tốc độ. Chân sản phẩm: `[SUY-TỪ-REPO:
docs/design-standard-proposal.md]` (thước p75, ngưỡng, tự đo sau đăng nhập), `[SUY-TỪ-REPO:
src/modules/identity/action-door.ts]` (cửa thao tác), `[SUY-TỪ-REPO: db/tests/cach-ly.sql]`, thiết kế hàng 20 trên
nhánh của #339. Chân ngành: `[NGÀNH: Google CrUX]` (p75 theo khổ máy), `[NGÀNH: web.dev Core Web Vitals]` (LCP, INP, CLS và
ngưỡng), `[NGÀNH: Vercel Speed Insights]` (dịch vụ ngoài — bị cắt, Never).

- Trục chặng: đo trên trình duyệt | gửi | ghi qua cửa | đọc bằng lệnh [thước CE: bốn bước của thiết kế] → AC-1, AC-5, AC-6.
- Trục đầu vào ở cửa: hợp lệ | không phiên hay không sàn | sai khuôn | mang trường thừa | cửa hay mạng hỏng [thước CE: các
  nhánh `DoorError` của `action-door.ts` + khuôn thân] → AC-1, AC-2, AC-3, AC-5.
- Trục ranh giới sàn: sàn của phiên | sàn khác | người thuộc hai sàn [thước CE: khuôn ca của `cach-ly.sql`] → AC-1, AC-4,
  AC-6; ô «người hai sàn đổi sàn ở thẻ khác trước khi thẻ cũ ẩn» cắt ra Out of scope (dòng `descope` trong sổ).
- Trục đời trang: một lần ẩn | đóng thẻ | ẩn-hiện-ẩn | đi giữa các màn rồi ẩn | gửi bằng beacon hỏng [thước CE: sự kiện
  `visibilitychange`, `pagehide` của trình duyệt] → AC-1, AC-5.
- Trục kỳ đo và mẫu: trong kỳ | ngoài kỳ | biên giờ Việt Nam | không lần đo [thước CE: `period()` của `tools/so-do`] → AC-6.
- Lớp xuyên suốt: không dữ liệu riêng (AC-2, AC-7); chỉ đọc (AC-7).
- Cắt: Later — khổ máy nếu Hỏi-2 trả «không»; xoá mẫu cũ; giới hạn tần suất gửi; ngưỡng đạt/không; TTFB, FCP; trang
  `/ops` (L9). Never — `user_id` hay đường dẫn trong bản ghi; dịch vụ ngoài; thu trên trang khách (không còn từ 16a).
- `[GIẢ ĐỊNH]` mốc khổ máy 768 / 1024 px lấy theo khổ của kho (`make e2e` bốn khổ), chưa đối chiếu CrUX (CrUX tách
  theo loại thiết bị, không theo bề ngang).

## Đường đo

Ngưỡng của ô cơ hội (đề xuất, Cổng Đáng `build`):

- «Trang đang chạy gửi LCP, INP và CLS của người dùng thật về qua một cửa của /api/v1» — AC-1, AC-3 (E1, E3).
- «số được ghi theo sàn và qua bộ kiểm cách ly» — AC-1, AC-4 (E1, E4).
- «bản ghi không có tên, số điện thoại hay nội dung màn» — AC-2 (E2).
- «gửi hỏng thì màn không đổi gì» — AC-5 (E5).
- «lệnh của hàng 20 in các số ấy theo từng sàn, đúng trên dữ liệu mẫu có đáp án» — AC-6, AC-7 (E6, E7).

## Vai × Màn

Không có màn mới. Thao tác mới `recordWebVitals` cho cả bốn vai (Đầu chủ, Đầu khách, Trưởng nhóm, Quản trị sàn), phạm vi
sàn; không vai nào đọc được bảng qua ứng dụng.

## Out of scope

- Trang vận hành, biểu đồ, lưu bản số theo kỳ (mã L9).
- Chấm đạt hay không đạt theo ngưỡng 2,5 giây, 200 ms, 0,1.
- Xoá mẫu cũ; giới hạn số lần gửi của một người.
- TTFB, FCP; đo trên trang đăng nhập hay trang khách.
- Gửi số ra dịch vụ ngoài.
- Ghi khổ máy và in theo khổ — chỉ khi Hỏi-2 trả «không».
- Người thuộc hai sàn đổi sàn ở thẻ khác trước khi thẻ cũ ẩn: lô của thẻ cũ ghi vào sàn mới (nhiều nhất ba dòng mỗi lần).

> Out of scope = scope-truth (Gate 1 duyệt mục này). Rationale/trade-off từng mục → 1 entry `descope` trong `decisions.jsonl`.

## Notes

- Đổi mô hình dữ liệu — chủ kho soi ở PR: thực thể mới `WebVitalSample`, thao tác mới `recordWebVitals`, bảng
  `web_vital_samples`, (theo Hỏi-1) module mới `metrics` và trang quyết định.
- Số migration `051` do giám sát Mac Studio giữ trước (luật «27-gói»).
- Thao tác mới thêm bốn ô quyền: đếm lại trên `origin/main` sau `NT-G` (#337) trước lượt đẩy cuối.
- S3 chờ #339 gộp (cùng `tools/so-do/**`) và lời giám sát; tệp ngoài vùng đã khai liệt ở cuối thiết kế.
- Đường nền hạ tầng chưa đo ở lượt giấy tờ này (giám sát dặn không xin lượt máy); chạy trước S3.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-18:
  - Ngoài-1: Ở một số trình duyệt, nếu lệnh gửi nền báo lỗi thay vì từ chối êm, lô số đo tốc độ của lần tải trang ấy mất lặng lẽ.
  - Ngoài-2: Chiều đỏ của phép kiểm «gửi hỏng thì màn không đổi» (E5) ghim một chuỗi trùng tên ca, nên mọi kiểu đỏ đều khớp.
  - Ngoài-3: Hai nhánh «máy chủ trả lỗi» và «mạng đứt» của bài kiểm trên trình duyệt không chứng minh trang đã thật sự gửi rồi hỏng.
  - Ngoài-4: Bài đơn vị «gửi hỏng thì màn không đổi» không khẳng định lần gửi hỏng đã xảy ra.
  - Ngoài-5: Phép quét dữ liệu riêng trong đầu ra lệnh số đo chưa thử với mã căn và số điện thoại.
  - Ngoài-6: Câu báo lỗi E4 ghi trong tệp tiêu chí không phải câu bộ kiểm thật in ra.
  - Ngoài-7: Phép kiểm đóng băng của hàng 20b nới từ «không đổi gì» thành «chỉ được thêm dòng», để 20a thêm dòng tốc độ (G-1812-32).
  - Ngoài-8: Câu báo lỗi của phép kiểm cách ly trong tệp tiêu chí khác câu bộ kiểm và ca SQL in ra.
  - Ngoài-9: Bài đơn vị «gửi ném lỗi thì không ném ngược» không bao giờ đỏ được.
  - Ngoài-10: Hai nhánh «máy chủ trả lỗi» và «mạng đứt» của AC-5 không xác nhận lần gửi thật sự hỏng (lượt chấm 1).
