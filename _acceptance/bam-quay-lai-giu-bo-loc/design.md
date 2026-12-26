# Bấm quay lại giữ bộ lọc

## Người dùng thấy gì

| Màn | Trước hàng này | Sau |
| --- | --- | --- |
| Căn chờ khớp, đã chọn tình trạng | Mất bộ lọc, địa chỉ cũng bị xoá, tải lại không lấy lại được | Còn bộ lọc |
| Căn chờ khớp, đã bỏ lọc | Bộ lọc cũ hiện lại | Vẫn không lọc |
| Bảng hàng, đã chọn trạng thái | Hiện đủ 60 căn trong khi địa chỉ ghi đang lọc (đúng ra 8); tải lại thì đúng | Còn bộ lọc |
| Bảng hàng, đã bỏ lọc | Bộ lọc cũ hiện lại, còn 8 căn | Vẫn không lọc |
| Bảng hàng đang lọc, bấm mục «Bảng hàng» ở thanh điều hướng | Địa chỉ hết lọc mà danh sách vẫn 8 căn | Đủ 60 căn, khớp địa chỉ |

Bốn dòng đầu đã bấm thử ngày 27/12/2026 lúc 01:50 ở `ff012afb9`, khổ 1440; dòng cuối lúc 06:07 ở `3da7535b7`, khổ 360 và 1440.

## Bấm thử các đường ở lại Bảng hàng

Kho mẫu có 60 căn, 8 căn «Chưa đủ để rao». Lưới ở 1440 vẽ trước 30 dòng, nên bài đo phải đếm đủ căn chứ không đếm phần đã vẽ.

| Đường, rồi quay lại | Kết quả hôm nay | Vào tiêu chí |
| --- | --- | --- |
| Đã chọn lọc, tìm một căn ở ô tìm trên đầu | Địa chỉ ghi lọc, nút và danh sách không lọc. Lỗi ở 360 và 1440 | AC-6 |
| Đã bỏ lọc, tìm một căn | Địa chỉ không ghi lọc, danh sách còn 8 căn. Lỗi ở cả hai khổ | AC-6 |
| Đã chọn hoặc đã bỏ lọc, mở góc nhìn đã lưu | Như hai dòng trên. Lỗi ở cả hai khổ | AC-6 |
| Bấm «Tất cả hàng» ở cột thứ hai khi đang lọc trạng thái (1440) | Đúng; không thêm bước nào nên quay lại là rời màn | không |
| Bấm mục «Bảng hàng» ở thanh điều hướng | Địa chỉ hết lọc mà danh sách vẫn 8 căn. Lỗi ở cả hai khổ | AC-10 |
| Bấm mục «Bảng hàng», chọn trạng thái khác | Địa chỉ ghi bộ lọc trước, danh sách theo bộ lọc sau (24 căn thay vì 8). Lỗi ở cả hai khổ | AC-10 |

Ca cuối chạy cả trên `main` `5ef09a580`, khổ 1440: cũng lỗi. Lỗi có từ trước PR 438; NQ-B đo sót đường này.

Chưa bấm thử được: tìm một toà (ca đo viết sai chỗ bấm, không phải sản phẩm hỏng), và «Tất cả hàng» khi đang lọc theo nơi. Cả hai đi cùng
đường mã với các dòng lỗi ở trên, sẽ đo trên mã cũ ở lúc viết bài. Bốn đường tìm căn và góc nhìn do phiên NQ-C chạy (8/8 ca đỏ).

## Gốc lỗi

Màn ghi bộ lọc thẳng vào địa chỉ, không qua máy chủ. Khi quay lại, Next đưa lại bản trang đã đọc lần đầu, kèm bộ lọc của lần đầu.
Màn mở theo bản cũ ấy, không theo địa chỉ đang hiện.

Quét cả kho: mọi chỗ gọi `history.replaceState`, `history.pushState`, `pushAddress` giao với mọi trang đọc `searchParams`.

| Màn | Lúc mở đọc từ đâu | Dính? |
| --- | --- | --- |
| Căn chờ khớp | bản máy chủ đưa | có |
| Bảng hàng, bộ lọc | bản máy chủ đưa | có |
| Hồ sơ đang mở | địa chỉ đang hiện | không |
| Hộp thư | địa chỉ đang hiện | không |
| Liên hệ | bản máy chủ, nhưng đổi loại là đi theo liên kết | không |
| Đã gửi, Nhật ký, Đăng nhập | bản máy chủ, không ghi địa chỉ | không |

## Cách sửa

**Căn chờ khớp.** Một khối nhỏ phía trình duyệt đọc tình trạng từ địa chỉ đang hiện rồi đưa vào màn. Màn không đổi. Đã có bản nháp.

**Bảng hàng.** Cùng một cách: một khối phía trình duyệt, đứng trong `GridVisits` và bọc `InventoryGrid`.

- Mỗi lần lưới được dựng mới, khối đọc địa chỉ đang hiện một lần bằng `useSearchParams` (không đọc `window.location`: lúc đang chuyển
  trang nó còn là địa chỉ cũ), rồi tính bộ lọc mở lưới và các giá trị của ô lọc.
- Phép tính dùng lại ba hàm thuần trang đang dùng: `inventoryFiltersFrom`, `inventoryOpeningFor`, `geoFiltersFor`. Trang và khối gọi chung
  một hàm ghép, nên chỉ có một luật lọc.
- `GridVisits` vẫn nhận bộ lọc của máy chủ để quyết khi nào dựng lưới mới. Lần đọc đầu hỏng rồi đọc được thì `GridVisits` dựng lưới mới,
  nên khối đọc lại địa chỉ với cây dự án đã có (AC-8).
- Bấm lại mục đang sáng: lưới mở lại theo bộ lọc máy chủ vừa đưa. Khối nhớ bản máy chủ lúc dựng; bản ấy đổi, hoặc có
  tín hiệu bấm lại mục đang sáng, thì khối đưa bản máy chủ (AC-7).
- Khối vẽ `InventoryGrid` với đúng các giá trị trang đưa, chỉ thay bộ lọc. Lúc dựng tôi bỏ cách «nhận lưới làm phần tử con»: trang chạy ở máy
  chủ, nên trình duyệt không chắc đọc được phần tử con để đưa bộ lọc vào. `tests/inventory-page.test.tsx` vì vậy tìm khối mới thay cho lưới; lời đòi
  của bài không đổi.
- Ngăn hồ sơ ghi địa chỉ mà bộ định tuyến không biết, nên nó báo mỗi lần ghi (`onRecordAddress` trong `record-panel.tsx`). Nhờ vậy «ở lại» trả về
  đủ địa chỉ, có cả hồ sơ đang mở.
- Người dùng sang một địa chỉ khác của Bảng hàng mà lưới không tự ghi (mục «Bảng hàng», hay nút quay lại) thì `GridVisits` dựng lưới mới, kể cả
  khi bộ lọc máy chủ đưa không đổi. Hôm nay nó chỉ xét bộ lọc máy chủ đưa, nên bỏ sót AC-10. Phép so địa chỉ phải tính cả ô lọc của cột.
  Trang đọc lại ở cùng địa chỉ thì vẫn giữ lưới cũ. Mục lọc tại chỗ ở cột thứ hai báo địa chỉ của nó cho `GridVisits` như một địa chỉ lưới tự
  ghi, nên cách sắp xếp không mất.
- Đang gõ dở trong hồ sơ thì việc dựng lưới mới ở AC-10 đi qua `leaveOpenRecord`, câu hỏi có sẵn của hồ sơ. Chọn ở lại thì lưới giữ nguyên và
  địa chỉ được ghi lại theo bộ lọc đang có.
- Quay lại chỉ để đóng một hồ sơ (hai địa chỉ khác nhau ở hồ sơ đang mở) thì không dựng lưới mới: bộ lọc vừa chọn không mất.
- Đang mở góc nhìn đã lưu, hoặc góc nhìn không còn: khối không tính gì, như trang hôm nay.

Hai hướng đã bỏ:

- Ghi địa chỉ qua máy chủ: mỗi phím gõ ở ô lọc là một lần đọc lại trang, chậm, và đảo quyết định đã có.
- Đọc lại trang mỗi lần quay lại: màn hiện sai trước rồi mới đúng, và mất chữ đang gõ trong hồ sơ.

## Tệp chạm

| Tệp | Việc |
| --- | --- |
| `src/app/(app)/inventory/page.tsx` | bọc lưới bằng khối mới |
| một tệp mới trong `src/modules/listings/ui/`, và `index.tsx` | khối đọc địa chỉ |
| `src/modules/listings/ui/grid-visit.tsx` | dựng lưới mới khi địa chỉ đổi mà không do lưới ghi |
| `src/components/candidate/record-panel.tsx`, `src/modules/listings/ui/use-filter-address.ts` | báo địa chỉ hồ sơ; không ghi đè khi lưới sắp thay |
| `src/modules/listings/ui/use-geo-place.ts` | báo địa chỉ của mục lọc tại chỗ |
| `src/app/(app)/settings/company-layer/page.tsx` | dùng khối mới |
| một tệp mới trong `src/modules/company-config/ui/`, và `index.ts` | khối đọc địa chỉ |
| `tests/e2e-db/bam-quay-lai.spec.ts` (mới), `tests/bam-quay-lai/**` (mới) | bài của AC-1 tới AC-8 và AC-10 |
| `tests/e2e-db/don-mot-kieu.spec.ts`, `tests/e2e/nut-luu-dung-cho.spec.ts`, `tests/don-mot-kieu/call-memory.test.tsx`, `tests/don-mot-kieu/pending-address.test.ts`, `tests/company-layer-route.test.ts` | ba bài siết, và hai bài cũ theo tên khối mới |

Bài cũ đổi lời đòi: `pending-address.test.ts` hôm nay đòi màn mở theo bản máy chủ, tức đòi đúng cách gây lỗi. Bài đổi sang đòi màn mở theo
địa chỉ đang hiện. `company-layer-route.test.ts` chỉ đổi tên khối.

## Vì sao bài cũ không thấy lỗi này

- Bài cũ mở màn bằng địa chỉ mới hoặc tải lại; cả hai đều để máy chủ đọc lại nên hai bên luôn khớp.
- Các ca trình duyệt có bấm quay lại đều không đổi bộ lọc trước đó.
- Bài đơn vị tự đưa bộ lọc đúng vào màn.

Luật cho bài mới: ca nào cũng so ba thứ với nhau (địa chỉ, chữ trên nút, số dòng), và ca lỗi phải đỏ trên mã trước hàng này.
