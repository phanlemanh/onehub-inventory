# Thiết kế: Core Web Vitals của người dùng thật, theo sàn (hàng 20a, mã R2)

## Vì sao

Mã R2 của bản phạm vi MVP đợt 1 (`docs/plan/pham-vi-mvp-dot-1.md`): số đo tốc độ của bản ra mắt phải đến từ người dùng
thật của sàn đầu tiên. Đề xuất chuẩn thiết kế đã chốt thước và ngưỡng: «LCP, INP, CLS ở p75, thu từ người dùng thật bằng
`web-vitals`» — 2,5 giây, 200 ms, 0,1 (`docs/design-standard-proposal.md`, bảng chỉ số, dòng Q) — và ghi rằng «trang sau
đăng nhập phải tự đo bằng `web-vitals`» (cùng tệp, bảng căn cứ). Hôm nay máy không thu số nào. Hàng 20 (`so-do-dot-bo-sheet`,
PR #339) dựng lệnh `make so-do` in số đo của đợt theo từng sàn; lượt cắt 17/12 để hàng này thêm ba số tốc độ vào cùng lệnh.

## Đường đi của một số

1. **Trên trình duyệt.** Một thành phần nhỏ phía khách gắn vào `src/app/layout.tsx` gọi `useReportWebVitals` của
   `next/web-vitals` (có sẵn trong Next 16, không thêm gói; hướng dẫn `node_modules/next/dist/docs/01-app/02-guides/analytics.md`).
   Chỉ giữ LCP, INP, CLS; bỏ TTFB, FCP. Mỗi số mang: tên chỉ số, giá trị, **mã màn** (một trong `today`, `inventory`,
   `contacts`, `sent`, `settings`, `nhap-tep`, `khac` — suy từ đoạn đầu của đường dẫn, không gửi đường dẫn), và (theo
   Hỏi-2) **khổ máy** (`phone` < 768 px ≤ `tablet` < 1024 px ≤ `desktop`, theo bề ngang lúc đo).
2. **Gửi — mỗi lần tải trang tối đa một lô.** Số dồn trong bộ nhớ của trang, mỗi số mang mã màn của lúc đo. Lần đầu trang
   ẩn (`visibilitychange` sang `hidden`, hay `pagehide`, cái nào trước) đặt cờ trong bộ nhớ và gửi lô bằng
   `navigator.sendBeacon` tới `POST /api/v1/web-vitals`; `sendBeacon` không có hay trả false thì một lần
   `fetch(..., { keepalive: true })` thay nó. Lần ẩn sau của cùng lần tải trang không gửi (số INP, CLS muộn mất — chấp nhận).
   Không chờ trả lời, không thử lại, không ghi gì ra màn hay ra bảng điều khiển: gửi hỏng thì lô ấy mất, màn không đổi.
3. **Cửa ghi.** `src/app/api/v1/web-vitals/route.ts` chuyển cho module giữ bảng (Hỏi-1). Handler mở cửa thao tác chung
   (`actionDoor`, `src/modules/identity/action-door.ts`) với thao tác mới `recordWebVitals` — bốn vai đều được, phạm vi
   sàn: số đo của mọi người làm việc, kể cả Quản trị sàn. Phiên không có sàn → 401, không ghi. Thân sai khuôn → 400, không
   ghi dòng nào của lô (một giao dịch). Hợp lệ → ghi qua `withCompany`, trả 204.
4. **Bảng** `web_vital_samples` (migration `051`, số giám sát đã giữ): `id`, `company_id`, `metric` (`LCP`|`INP`|`CLS`),
   `value`, `screen`, `form_factor` (theo Hỏi-2), `recorded_at` (giờ máy chủ). Không có `user_id`, không đường dẫn, không
   tên, không chữ nào của màn. Ràng buộc kiểm ở cơ sở dữ liệu: tên chỉ số, mã màn và khổ máy trong danh sách; LCP, INP trong
   0–60 000 ms; CLS trong 0–10. Row level security bắt buộc; vai API chỉ được `insert` với `company_id` của sàn đang đặt
   (`app.current_company_id()`) và khi `app.allowed('recordWebVitals')`; không được đọc, sửa, xoá. Ca mới trong bộ kiểm cách ly.
5. **Đọc.** `tools/so-do/so-do.mjs` của hàng 20 thêm một câu `group by company_id, metric` với
   `percentile_disc(0.75)` và `count(*)` trong kỳ `TU..DEN` (giờ Việt Nam), chạy trong cùng giao dịch chỉ đọc bằng quyền chủ
   cơ sở dữ liệu mà chủ kho đã chọn ở Cổng Phạm vi hàng 20 cho các bảng của hàng ấy — với bảng mới này là Hỏi-3 (chạm SP-1).
   Mỗi khối sàn thêm ba dòng:

```
  LCP p75 (người dùng thật)        2 340 ms · 125 lần đo
  INP p75 (người dùng thật)        180 ms · 98 lần đo
  CLS p75 (người dùng thật)        0,04 · 130 lần đo
```

   Không lần đo nào → «— · 0 lần đo». `JSON=1` thêm `cwv: { lcp: { p75, so_lan }, inp: …, cls: … }` (p75 `null` khi 0
   lần). Theo Hỏi-2, dưới mỗi dòng có thêm dòng theo khổ máy. Lệnh in số, không chấm đạt hay không đạt (như hàng 20).

## Chọn gì, vì sao (chi tiết trong `decisions.jsonl`)

- Thu trên mọi màn sau đăng nhập, sàn lấy từ phiên. Trang khách không còn từ hàng 16a; trang đăng nhập không có sàn nên
  cửa trả 401 và không ghi.
- Không dịch vụ ngoài (Vercel Speed Insights, Sentry…): số đi ra khỏi hạ tầng của sàn, và đề xuất chuẩn đã chọn tự đo.
- Người thuộc hai sàn đổi sàn ở thẻ khác trước khi thẻ cũ ẩn: lô của thẻ cũ ghi vào sàn mới. Chấp nhận (ngoài phạm vi):
  mang sàn của lúc đo đòi bố cục gốc đọc phiên ở mọi yêu cầu.
- Không `user_id`: p75 theo sàn không cần biết ai, và bỏ được một mối nối dữ liệu cá nhân.

## Hỏi chủ kho (Cổng Phạm vi)

- **Hỏi-1 — Module nào giữ bảng số đo.** Khuyên: module mới `metrics` («Số đo vận hành: số đo tốc độ của người dùng thật»),
  giữ `WebVitalSample`, chỉ phụ thuộc `identity`; thêm dòng vào `architecture/modules.yaml` và một trang quyết định. Lối
  khác: đặt vào `workspace` (đang không giữ thực thể nào) — không thêm module, nhưng module ấy là «hàng đợi Hôm nay, điều
  hướng», số đo lạc chỗ và trang vận hành L9 sau này phải dời ra.
- **Hỏi-2 — Ghi khổ máy và in theo khổ.** Khuyên: có — một cột, ba giá trị; tốc độ trên điện thoại và máy tính khác nhau
  xa, một p75 chung che mất màn chậm trên điện thoại (Google CrUX tách số theo khổ máy). Lối khác: không ghi — bớt một
  cột và ba dòng in, nhưng muốn tách về sau thì số đã thu không tách lại được.

- **Hỏi-3 — Lệnh số đo đọc bảng mới bằng quyền chủ cơ sở dữ liệu (chạm SP-1).** Khuyên: mở như hàng 20 — quyền chủ, giao
  dịch chỉ đọc, chỉ p75 và số lần đo theo sàn; mã ở `tools/`, ứng dụng vẫn một cửa. Lời ở Cổng Phạm vi hàng 20 chỉ nói các
  bảng của hàng ấy, nên bảng mới cần lời riêng. Lối khác: vai vận hành riêng đọc qua hàm `security definer` có ca cách ly —
  thêm một hàm đặc quyền, nhiều khả năng trễ mốc 21/12. Khó đảo (luật SP-1).
- **Hỏi-4 — Cách tính p75.** Khuyên: `percentile_disc(0.75)` — số in ra luôn là một lần đo có thật, đáp án mẫu đọc thẳng
  từ danh sách đã xếp. Lối khác: `percentile_cont` — số nội suy, mượt hơn ở mẫu nhỏ, đáp án phải tính bằng công thức.

## Không làm

- Không trang `/ops`, không biểu đồ, không lưu bản số theo kỳ (mã L9).
- Không ngưỡng đạt/không đạt trong lệnh.
- Không xoá mẫu cũ, không giới hạn số lần gửi của một người (một người gửi dồn chỉ lệch số của chính sàn mình).
- Không TTFB, FCP; không thu trên trang khách hay trang đăng nhập.
- Không gửi lại số INP, CLS đổi sau lần ẩn đầu của một lần tải trang.
- Không gửi số ra dịch vụ ngoài.

## Kiểm

- Bài cơ sở dữ liệu `tests/db/cwv-nguoi-dung-that.db.test.ts` trên Postgres của dãy: cửa ghi với phiên thật của hai sàn
  mẫu, thân sai khuôn, thân mang trường thừa; lệnh `make so-do` trên dữ liệu mẫu có đáp án.
- Bài trình duyệt có cơ sở dữ liệu `tests/e2e-db/cwv-nguoi-dung-that.spec.ts`: đăng nhập, mở Bảng hàng, bấm một ô, ẩn
  trang → dòng LCP, INP, CLS của sàn ấy có trong bảng; cửa trả 500 hay mạng đứt → màn không có thông báo, không lỗi trang.
- Bộ kiểm cách ly `db/tests/cach-ly.sql` thêm ca 20a.
- Bài đơn vị của thành phần phía khách: chọn chỉ số, suy mã màn và khổ máy, gửi một lần khi ẩn, nuốt lỗi.

## Đặc tả UX

Không áp: hàng không có màn hình (`docs/plan/lo-trinh.json` hàng 20a, «Không có màn hình.»). Thành phần phía khách không vẽ
gì. Dòng `bỏ đặc-tả-UX` trong sổ.

## Chạm ngoài vùng hàng đã khai (giám sát xét trước S3)

Vùng của hàng: `src/app/layout.tsx`, `src/app/api/v1/web-vitals/**`, `tools/so-do/**`. Thiết kế còn cần:
`src/modules/metrics/**` (hay `src/modules/workspace/**` theo Hỏi-1), `architecture/modules.yaml`, `wiki/decisions/` (một
trang mới), `db/migrations/051_*.sql`, `db/tests/cach-ly.sql`, `ontology/entities/WebVitalSample.yaml`,
`ontology/actions.yaml`, `ontology/glossary/WebVitalSample.md`, `wiki/entities/web-vital-sample.md`, `src/generated/**`,
`src/modules/identity/permissions.test.ts` và ma trận phủ (thao tác mới thêm bốn ô quyền — luật «27-gói»: đếm lại trên
`origin/main` sau `NT-G`), `tests/db/cwv-nguoi-dung-that*.db.test.ts`, `tests/e2e-db/cwv-nguoi-dung-that*.spec.ts`.
