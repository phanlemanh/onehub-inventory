# Review findings: khuon-tao-moi-va-luat-truong (round 1)

## Trong hợp đồng

- **Saving the record quietly changes a living area of 1,000 m² or more to about 1 m², even when the person changed only the price** — `src/modules/listings/ui/listing-record-edit.tsx:253` · high · AC: AC-6
  When the edit state opens, draftOf() fills the living-area input with attributeInput(own.livingArea). That function formats the number with Intl.NumberFormat("vi-VN"), which puts a dot between thousands: 1200 becomes "1.200" (checked in node: 1200 -> "1.200", 1234.5 -> "1.234,5"). On «Lưu», changeOf() calls attributesChangeOf(target.own, draft). That re-reads the input with readLivingArea, whose /^\d+([.,]\d+)?$/ treats the dot as a decimal point, so "1.200" is read as 1.2. sameAttribute(1.2, 1200) is false, so the change sends unitAttributes.livingArea = 1.2. The server accepts it because attributeFits only checks that the area is above 0. The result: any «Lưu» on a listing whose own area is 1,000 m² or more, including a price-only edit, rewrites the area to 1.2 m² with source Typed, and nothing tells the person. An area with a thousands part and a decimal part (1234.5 -> "1.234,5") fails the reader instead. Every save is then blocked by an error on a field the person never touched. An own area with more than 2 decimals (from a file) is also rounded by maximumFractionDigits: 2 and written back. Before this change the risk was confined to the attributes dialog; now every record save rebuilds the attributes part from this draft. Fix: compare the draft with `start` (what was shown) rather than with target.own, or write the input without thousands grouping (useGrouping: false).
- **Pressing «Lưu» again after a conflict puts back stale values over the other person's change** — `src/modules/listings/ui/listing-record-edit.tsx:248` · high · AC: AC-6
  changeOf() finds the changed parts by comparing the draft with the current `target`, not with `start` (only the price checks draft !== start). When a save comes back as a conflict, useListingCellEdit.write runs saved.set(id, current) and versions.set(id, current.version), and save() then calls api.changed(). After that re-render, target.details and target.own (useListingDetails and useOwnAttributes) hold the other person's new values, while `start` and `draft` keep the values from before. The «Lưu» button stays (it is hidden only after a refusal), and the conflict message says to press «Thôi», but pressing «Lưu» again sends a record change that includes every detail or attribute the person never touched but the other person changed, because draft (old value) !== target (new value). The request now carries the new version, so the server accepts it and silently undoes the other person's change. That breaks the rule the save door states: 'a change made in between is a conflict, never overwritten'. The same happens without a conflict when a grid cell of the same listing is saved while the record is in edit. Fix: build the change from fields where draft[k] !== start[k], and/or reset start and draft (or leave the edit state) after a conflict.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Two new plugin marketplaces are added without a fixed version, unlike delivery-loop**
  Người dùng thấy gì: Hai bộ tiện ích mở rộng cho phiên làm việc của AI sẽ tự lấy bản mới nhất, nên hành vi của AI có thể đổi mà kho không đổi gì. Người dùng cuối của sản phẩm không thấy gì.
  Căn cứ: Chỉ ảnh hưởng công cụ làm việc nội bộ, không mất hay lộ dữ liệu của khách, và ghim lại phiên bản sau này rẻ và dễ.
  file: `.claude/settings.json`
  severity: low
  Đề xuất: known-limits

- **Shape 4 (a negative assertion with no positive control): at 768 and 1024 the 'x tren tam' case only checks that things are absent, on locators that could match nothing**
  Người dùng thấy gì: Một bài kiểm tra tự động về nút Đóng trên thanh bên ở khổ máy tính bảng có thể vẫn xanh dù màn hình đó hỏng hẳn. Người dùng không gặp lỗi trực tiếp, chỉ là lưới an toàn ở chỗ này yếu hơn vẻ ngoài.
  Căn cứ: Không ảnh hưởng người dùng hay dữ liệu hôm nay, chỉ làm bài kiểm tra kém chắc; có thể bổ sung sau với chi phí thấp.
  file: `tests/e2e/thanh-duoi.spec.ts`
  severity: medium
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/4 lỗi rơi vào file không bộ đo nào phủ (.claude/settings.json, tests/e2e/thanh-duoi.spec.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
