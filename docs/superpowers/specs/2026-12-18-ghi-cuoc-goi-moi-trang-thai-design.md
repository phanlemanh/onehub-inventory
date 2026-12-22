# Ghi cuộc gọi ở mọi trạng thái (DT-2) — thiết kế

Nháp của dãy C, 18/12. Mở thật khi DT-1 (`ghi-cuoc-goi-hien-ngay`) gộp. Nguồn: issue #326,
`docs/tri-thuc/wiki/dot/dung-thu-1512.md` mục #326, `_acceptance/ghi-cuoc-goi-moi-trang-thai/opportunity.md`.

## Hiện trạng

- Nút: `callFooterShown` (`src/modules/listings/ui/record-parts/call-footer.tsx`) đòi `standardStatus === "Active"`.
- Cửa máy chủ: `listings-http.ts`, nhánh `change.field === "call"`, trả `forbidden` khi căn không «Active».
- Cơ sở dữ liệu: migration 034 khoá `outcome in (…sáu kết quả…)`, vai ListAgent và người giữ căn; không kiểm trạng thái.
  Câu luật `keeper-only` của `ontology/entities/OwnerCall.yaml` nói sai điều này.
- Kết quả thành thay đổi của căn: `callPart` (`src/modules/listings/save-door.ts`). Lựa chọn trên màn thành kết quả:
  `outcomeOf` (`record-parts/call-mode-rules.ts`).
- Vòng đời: `STATUS_NEXT` (`src/modules/listings/edit-rules.ts`), 12 bước.

## Cách làm

1. **Một bảng, một chỗ.** `OUTCOMES_BY_STATUS` ở `src/modules/listings/owner-call.ts` (cửa an toàn cho trình duyệt): mỗi
   trạng thái → danh sách kết quả theo thứ tự hiện. Màn (chế độ gọi, bảng kết quả), cửa máy chủ và bài kiểm cùng đọc bảng
   này. Một bài vitest kiểm mỗi kết quả đổi căn trong bảng ứng với một bước có trong `STATUS_NEXT`.
2. **Kết quả mới** (mã tiếng Anh, tên hiển thị chờ Hỏi-1):

   | Mã                 | Gợi ý tên               | Đổi căn                                                                                          |
   | ------------------ | ----------------------- | ------------------------------------------------------------------------------------------------ |
   | `Talked`           | Đã nói chuyện           | không đổi gì (như `NoAnswer`)                                                                    |
   | `OwnerPaused`      | Chủ tạm ngừng           | → `Hold`                                                                                         |
   | `DetailsCompleted` | Đã đủ thông tin         | → `Active`, qua `readyToList` như cửa `record-ready`                                             |
   | `DepositFell`      | Cọc bể, bán lại         | `Pending` → `Active`                                                                             |
   | `OwnerResumed`     | Chủ bán lại             | `Hold` → `Active`, xác nhận giá cùng lần lưu                                                     |
   | `StillPaused`      | Vẫn ngừng               | không đổi gì                                                                                     |
   | `OwnerChangedMind` | Chủ đổi ý (nhãn có sẵn) | → `Withdrawn`, lý do `owner_changed_mind`; ở Chưa đủ để rao, Đang bán, Đang giao dịch, Tạm ngừng |
   | `WantsToRelist`    | Chủ muốn bán lại        | không đổi gì (Hỏi-2)                                                                             |

   `SoldElsewhere` dùng thêm ở «Đang giao dịch» (bước `Pending → Withdrawn` có trong `STATUS_NEXT`).

3. **Cửa máy chủ.** Bỏ điều kiện «Active», thay bằng: kết quả thuộc `OUTCOMES_BY_STATUS[trạng thái hiện tại]`, không thì từ
   chối trước khi ghi gì. Giữ nguyên kiểm vai và người giữ căn.
4. **Cơ sở dữ liệu.** Migration 056: nới `check (outcome in …)` thêm tám mã, giữ kiểm vai và người giữ
   căn. Không thêm kiểm trạng thái vào bảng: luật kết quả theo trạng thái là luật nghiệp vụ, sống ở một chỗ là
   `owner-call.ts`; cơ sở dữ liệu giữ phần cách ly và quyền (bất biến 1).
5. **Ontology.** `OwnerCall.outcome` thêm tám giá trị; sửa câu `keeper-only` cho đúng; thêm luật `outcome-by-status`
   (`implemented_in: src/modules/listings/owner-call.ts`). `ontology/labels.yaml` thêm tám nhãn, mỗi nhãn ≤ 17 ký tự.
6. **Màn.** `callFooterShown` bỏ điều kiện «Active». Chế độ gọi và bảng kết quả lấy danh sách lựa chọn từ
   `OUTCOMES_BY_STATUS`; các ô phụ (giá mới, giá bán, ngày bán) chỉ hiện với kết quả cần chúng, như hiện nay.

## Câu chỉ người có (lên thẻ Cổng 1)

- Hỏi-1: tên hiển thị của tám kết quả mới. Khuyến nghị: dùng đúng chữ của issue #326 như bảng trên.
- Hỏi-2: «Chủ muốn bán lại» ở căn «Đã bán» hay «Ngừng hẳn». Khuyến nghị: chỉ ghi, Đầu chủ tự mở lần chào mới bằng «Thêm
  căn». Lối khác: tự mở lần chào mới cùng lần lưu — thêm một luồng tạo tin, chạm vùng của DT-6, và một cuộc gọi nhầm sẽ
  sinh một tin phải gỡ.
- Hỏi-3 (thêm 18/12, dãy A): bảng kết quả trong hồ sơ căn (360, 414, 1024; `record-parts/call-result.tsx`, dùng chung với
  Hôm nay) ghi mỗi kết quả thành một dòng cuộc gọi qua cùng cửa với chế độ gọi, kể cả «Không nghe máy». Hôm nay giữ như
  hàng 14. Lối khác: bảng ấy giữ bốn lựa chọn và lối ghi cũ — 360, 414, 1024 không ghi được tám kết quả mới.

## Đổi kéo theo

- `src/generated/*` sinh lại bằng `make gen`.
- `wiki/entities/owner-call.md`, trang quyết định 0087 cho bảng kết quả theo trạng thái.
- `src/modules/company-config/ui/layer-screen.tsx` và `src/modules/imports/targets.ts` có liệt kê kết quả: soát xem có cần
  thêm mã mới không.

## Đặc tả UX

<!-- <<<UX-SPEC-TEMPLATE -->

### 1. Luồng

- Suôn sẻ: Bảng hàng → hồ sơ căn ở bất kỳ trạng thái nào → «Ghi cuộc gọi» → chọn một kết quả của trạng thái ấy → lưu; căn
  đổi trạng thái theo bảng nếu là kết quả đổi căn, lịch sử thêm một cuộc gọi.
- Biên: căn «Đã bán» hay «Ngừng hẳn» chỉ có kết quả chỉ ghi; căn «Chưa đủ để rao» ghi «Đã đủ thông tin» khi còn thiếu
  mục thì bị từ chối và thấy mục thiếu như nút «Đưa lên Đang bán».
- Lỗi & quay lại: máy chủ từ chối (kết quả không hợp, căn đã đổi ở máy khác) → lời từ chối trong chế độ gọi, chữ đã gõ giữ
  nguyên, chọn lại kết quả.

### 2. Kiểm kê màn

| Màn                   | MỘT việc của màn                                   | Vào từ / ra tới       |
| --------------------- | -------------------------------------------------- | --------------------- |
| Inventory (inventory) | Đầu chủ xem, lọc, sửa hàng; hồ sơ căn ghi cuộc gọi | Thanh bên / hồ sơ căn |

### 3. Bảng trạng thái

<!-- <<<UX-STATE-TABLE -->

| Trạng thái                     | Màn       | Hiển thị gì                                                         | Người làm gì tiếp            |
| ------------------------------ | --------- | ------------------------------------------------------------------- | ---------------------------- |
| ST-inventory-loading           | inventory | như hôm nay                                                         | chờ                          |
| ST-inventory-empty             | inventory | như hôm nay                                                         | thêm căn                     |
| ST-inventory-error             | inventory | như hôm nay                                                         | thử lại                      |
| ST-inventory-no-results        | inventory | như hôm nay                                                         | bỏ lọc                       |
| ST-inventory-ho-so-khe-da-dien | inventory | chân hồ sơ có «Ghi cuộc gọi» ở cả sáu trạng thái, với người giữ căn | bấm «Ghi cuộc gọi»           |
| ST-inventory-ho-so-khong-quyen | inventory | như hôm nay: người không giữ căn không có nút                       | đọc                          |
| ST-inventory-ho-so-sua-loi     | inventory | lời từ chối kết quả (không hợp, còn thiếu mục) trong chế độ gọi     | chọn lại kết quả hay bổ sung |
| ST-inventory-ho-so-goi-so-gia  | inventory | chế độ gọi chỉ liệt kết quả của trạng thái căn                      | chọn một kết quả             |

<!-- UX-STATE-TABLE>>> -->

### 4. Hành vi

- Thứ tự (sửa 19/12 theo phản biện): căn Đang bán giữ hàng H·G·B·K và ba lối 1–3 của B; kết quả thêm ở hàng thứ hai, phím số. Trạng thái khác một hàng, phím số, kết quả đổi căn trước rồi kết quả chỉ ghi. Kết quả chỉ ghi mang ghi chú, không mang mục trả lời hay giá đáy (Hỏi-4). «Đã đủ thông tin» mang các mục còn thiếu để rao; readyToList xét căn sau khi ghép. «Chủ bán lại» qua readyToList và ghi thêm OwnerConfirmed.
- «Đã bán» đòi giá và ngày bán như «Bán ở sàn» hôm nay; «Chủ bán lại» lấy lúc ghi làm mốc xác nhận giá.
- Sau một kết quả đổi căn, nút «Ghi cuộc gọi» vẫn hiện ngay, không tải lại trang.

### 5. Xuất xứ component

| Component                        | Nấc     | Vì sao                                                  |
| -------------------------------- | ------- | ------------------------------------------------------- |
| chế độ gọi (`call-mode.tsx`)     | mở rộng | danh sách kết quả lấy từ bảng theo trạng thái           |
| bảng kết quả (`call-result.tsx`) | mở rộng | cùng danh sách; ghi dòng cuộc gọi qua cửa chung (Hỏi-3) |

### 6. Khuôn IA đã chọn + căn cứ

Khuôn IA: danh-sách-chi-tiết (master-detail)
Căn cứ: hồ sơ căn mở từ một dòng của Bảng hàng (nhóm khuôn `ho-so-can`); hàng chỉ đổi danh sách kết quả trong chế độ gọi
đã có, không thêm màn.

### 7. Thẻ việc

| Trường     | Giá trị                                                           |
| ---------- | ----------------------------------------------------------------- |
| Ai dùng    | Đầu chủ giữ căn                                                   |
| Việc chính | Ghi cuộc gọi chủ nhà ở căn mình giữ, dù căn đang ở trạng thái nào |
| Tần suất   | mỗi ngày nhiều lần                                                |
| Số bản ghi | một                                                               |
| Thiết bị   | cả hai                                                            |

<!-- UX-SPEC-TEMPLATE>>> -->
