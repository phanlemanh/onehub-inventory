# Review findings: cot-thu-hai-chi-noi-chon (round 4)

## Trong hợp đồng

- **After a status chip is pressed on saved view A, opening view B from the views button shows A's layout instead of B's** — `src/modules/listings/ui/use-geo-place.ts:158` · medium · AC: AC-5
  The new pickStatus has no `active` check, so it records a pick even while a saved view is open: it increments picked and sets state.view to {...current, status}. Before this change, picks could only happen with no saved view open, because setPick was registered only when `active` was true. Repro: open /inventory?view=A, press a chip, then open «Góc nhìn» and click view B. The page computes filters as undefined for every open saved view, so InventoryGrid's key (JSON.stringify(filters ?? null) === "null") does not change and its useGeoPlace state survives the move from A to B. The ViewsButton link calls place.reopen() only for the view that is already open (views-button.tsx:105), so `reopened` does not change and geo.view stays set (state.at === reopened, line 174). The region remounts on its new key (openView.id) with initialView = geo.view ?? saved (inventory-grid.tsx:524). As a result, view B opens with view A's arrangement plus the chip status instead of B's saved arrangement, and `changed` turns true at once, so B is marked «đã đổi» although the user never touched it. Saving changes then would write A's arrangement over B. Fix: drop the geo pick when openView changes (for example, store openView.id in the state and compare it, the way `at` is compared with `reopened`), or reset the pick on navigation.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Frame ledger still says the second column shows SavedView**
  Người dùng thấy gì: Một sổ thiết kế nội bộ vẫn ghi cột thứ hai hiển thị góc nhìn đã lưu, dù thực tế đã chuyển sang nút «Góc nhìn». Người dùng không thấy khác gì trên màn hình.
  Căn cứ: Chỉ là ghi chú nội bộ sai, người dùng không bị ảnh hưởng, sửa lại lúc nào cũng rẻ.
  file: `design/screens/_shared.yaml`
  severity: medium
  Đề xuất: known-limits

- **SavedView entity definition still says it is shown in the second column**
  Người dùng thấy gì: Mô tả khái niệm góc nhìn đã lưu trong tài liệu nghiệp vụ vẫn nói nó nằm ở cột thứ hai. Người dùng cuối không thấy gì khác.
  Căn cứ: Chỉ sai lời mô tả trong tài liệu, không mất dữ liệu và không ảnh hưởng thao tác của người dùng.
  file: `ontology/entities/SavedView.yaml`
  severity: medium
  Đề xuất: known-limits

- **Behaviour ledger still sends status shortcuts to the second column**
  Người dùng thấy gì: Sổ hành vi nội bộ vẫn viết lối tắt trạng thái nằm ở cột thứ hai, trong khi nay là dải thẻ trên bảng. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là tài liệu nội bộ lệch với sản phẩm, không gây lỗi cho người dùng và sửa rất rẻ.
  file: `design/behaviors.md`
  severity: medium
  Đề xuất: known-limits

- **TouchTarget lost its JSDoc to the new KIND_CLASS constant**
  Người dùng thấy gì: Lời chú thích của một thành phần nút chạm bị gắn nhầm chỗ trong mã. Người dùng không thấy khác gì.
  Căn cứ: Chỉ ảnh hưởng người đọc mã, không có hậu quả với người dùng.
  file: `src/components/candidate/touch-target.tsx`
  severity: low
  Đề xuất: wont-fix

- **A cancelled drag of the column edge leaves the column stuck at the dragged width without saving it**
  Người dùng thấy gì: Nếu trình duyệt huỷ giữa lúc kéo mép cột, cột giữ bề rộng tạm và khi tải lại sẽ nhảy về bề rộng cũ.
  Căn cứ: Hiếm gặp, không mất dữ liệu, người dùng tự khắc phục bằng cách tải lại hoặc kéo lại.
  file: `src/components/templates/app-shell/second-column.tsx`
  severity: low
  Đề xuất: known-limits

- **Shape 2 (hand-written fixture shaped for the reader): the unit test «places only» feeds navFor a NavSection written by hand instead of output from geoSections**
  Người dùng thấy gì: Một bài kiểm tra nội bộ dùng dữ liệu viết tay nên có thể không bắt được lỗi nếu danh sách nơi chốn bị sai. Màn hình hiện tại không bị lỗi.
  Căn cứ: Chỉ làm bài kiểm tra yếu hơn dự định, người dùng không gặp lỗi và có thể bổ sung sau.
  file: `tests/cot-thu-hai-chi-noi-chon.test.tsx`
  severity: medium
  Đề xuất: known-limits

- **Shape 3 (asserts a string is present while the promise is a relation across cases): red_first checks each pinned L1/L2 message once, not once per width**
  Người dùng thấy gì: Bước kiểm tra lỗi cũ chỉ xác nhận mỗi thông báo một lần chứ không theo từng khổ màn hình. Người dùng không bị ảnh hưởng.
  Căn cứ: Chỉ là khâu kiểm tra nội bộ hơi lỏng, dữ liệu hiện tại vẫn đủ hai khổ, sửa lúc nào cũng rẻ.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: medium
  Đề xuất: known-limits

- **Shape 4 (negative assertion only, no positive counterpart): the «dropped the open view» branch of AC-2 runs only in the red twin; the live run never supplies `view`, and the unit replacement does not measure the output E2 promises**
  Người dùng thấy gì: Bài kiểm tra trên trình duyệt chưa đo trực tiếp việc góc nhìn đang mở còn giữ nguyên sau khi bấm thẻ trạng thái. Chức năng vẫn có thể đúng.
  Căn cứ: Là khoảng trống trong kiểm tra chứ không phải lỗi người dùng thấy, bổ sung bài đo sau cũng được.
  file: `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts`
  severity: medium
  Đề xuất: known-limits

- **Shape 5 (claims a count of the case class but has no matrix or count): E5 declares 'views cases <n> fewer than main <m>', and chay.sh E5 does not implement it**
  Người dùng thấy gì: Bước kiểm tra chưa đếm số bài thử của nút «Góc nhìn» so với trước, nên nếu bớt bài thì chưa báo ngay. Người dùng không thấy khác gì.
  Căn cứ: Chỉ là lưới an toàn nội bộ còn thiếu, một bước đếm khác đã chặn phần lớn rủi ro, và sửa rẻ.
  file: `_acceptance/cot-thu-hai-chi-noi-chon/rang/chay.sh`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/10 lỗi rơi vào file không bộ đo nào phủ (design/screens/_shared.yaml, ontology/entities/SavedView.yaml, design/behaviors.md) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
