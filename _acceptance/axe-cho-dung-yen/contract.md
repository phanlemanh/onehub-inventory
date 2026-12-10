---
schema_version: 1
feature: Bài e2e quét axe khi trang đã đứng yên — tin-rao-gia-tri-rieng và so-chu-nha chờ khung hồ sơ hiện xong trước khi đọc màu, không đổi bộ lọc hay kỳ vọng; hai hồ sơ đo hai tệp này được ghim lại
slug: axe-cho-dung-yen
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-08
approved_by:
approved_at:
design_doc: docs/superpowers/specs/2026-12-08-axe-cho-dung-yen-design.md
---

# Acceptance Contract: axe-cho-dung-yen

## Context

Khung hồ sơ hiện dần 200 ms trên điện thoại, thân hồ sơ hiện dần 150 ms. Axe quét trong khoảng ấy đọc màu chữ đang
nhạt và báo thiếu tương phản. Lúc đứng yên thì tương phản vẫn đủ. Ca E8 của `loi-vao-ho-so` đã đỏ thật vì thế, và được
sửa ở `f0831b89` bằng một `await dungYen(page)` trước axe.

Hai tệp trong vùng hàng có cùng mẫu: `tests/e2e-db/tin-rao-gia-tri-rieng.spec.ts` (hàm `axeFaults`) và
`tests/e2e/so-chu-nha.spec.ts` (hàm `axe` trong ca «bốn khổ»). Chữ mở của chủ kho: «axe-chờ-đứng-yên mở».

## Criteria

- **AC-1** — tin-rao chờ đứng yên
  - Given: `tin-rao-gia-tri-rieng.spec.ts` quét axe qua `axeFaults` ở ca dau-khac (E4) và than-ho-so (E15b).
  - When: một ca gọi `axeFaults`.
  - Then: trước khi axe đọc trang, ca chờ mọi hoạt ảnh hữu hạn xong bằng `dungYen(page)`. Mọi lần quét axe trong tệp
    đứng sau một lần chờ như thế, trong cùng hàm.
- **AC-2** — so-chu-nha chờ đứng yên
  - Given: ca «bốn khổ» của `so-chu-nha.spec.ts` quét axe hai lần: lúc có chủ nhà, và lúc đang ghi.
  - When: ca gọi hàm `axe`.
  - Then: trước khi axe đọc trang, ca chờ `dungYen(page)`. Mọi lần quét axe trong tệp đứng sau một lần chờ trong cùng
    hàm.
- **AC-3** — không đổi gì khác
  - Given: diff của hai tệp so với gốc nhánh.
  - When: soi từng dòng.
  - Then: không dòng nào bị bỏ hay bị sửa. Dòng thêm chỉ là lời chờ, import của nó, hoặc chú thích. Phạm vi quét, bộ
    lọc (`withTags`, mức serious/critical) và kỳ vọng (`toEqual([])`) giữ nguyên. Không `disableRules`, không
    `exclude`.
- **AC-4** — các ca vẫn xanh
  - Given: máy chạy các ca của hai tệp, mỗi khổ 3 lần, không thử lại.
  - When: chạy ca «bốn khổ» ở 360, 414, 1024, 1440, và ca dau-khac, than-ho-so ở 360 và 1440.
  - Then: mọi lần đều xanh ở từng khổ. Mỗi lần chạy, ca đi cả sáng và tối bằng vòng của chính nó, và vòng ấy không bị
    đổi (AC-3).
- **AC-5** — hai hồ sơ cũ được ghim lại
  - Given: hồ sơ `so-chu-nha` và `tin-rao-giu-gia-tri-rieng` có eval đo hai tệp này.
  - When: hàng sửa hai tệp.
  - Then: mỗi hồ sơ mang một dòng repin trên commit chứa sửa đổi, từ một lượt làn ghim riêng của nó (so-chu-nha
    trước, tin-rao-giu-gia-tri-rieng sau), chạy mọi eval máy có `paths` khớp hai tệp. Bằng chứng của chúng còn mới ở
    HEAD của nhánh.
- **AC-6** — eval ui-check chạm tệp được chấm lại
  - Given: bảy eval `ui-check` của `tin-rao-giu-gia-tri-rieng` (E2b, E3, E4, E5, E8, E14b, E15b) có `paths` gồm
    `tin-rao-gia-tri-rieng.spec.ts`. Làn ghim không chạy được chúng.
  - When: lượt chấm của hàng chạy trên bản đã sửa.
  - Then: năm eval E3, E4, E5, E8, E14b được chấm lại riêng, theo đúng `steps` và `expected` của nó trong hồ sơ ấy.
    E2b và E15b không chấm lại ở hàng này (Known limits ở Notes). `paths` và `verifier` của hồ sơ ấy không đổi.
    `so-chu-nha` không có eval ui-check hay judgment nào chạm tệp này.

## Coverage

Một trục: chỗ quét axe trong vùng hàng. Thước CE: `kiem-cho.mjs` đếm mọi `new AxeBuilder(` của từng tệp, nên một chỗ
quét mới thêm sau này cũng bị đo.

| Chỗ quét | Gọi từ | AC |
|---|---|---|
| tin-rao `axeFaults` | dau-khac (E4, :271) | AC-1, AC-4 |
| tin-rao `axeFaults` | than-ho-so (E15b, :566) | AC-1, AC-4 |
| so-chu-nha `axe` | «co-chu-nha» (:257) | AC-2, AC-4 |
| so-chu-nha `axe` | «dang-ghi» (:268) | AC-2, AC-4 |

Không quét hình thái đủ trục: bài toán một chiều trong vùng hàng (sổ ghi `bỏ coverage-scan`). Bản quét đầu vào S1 xếp
đủ 82 chỗ gọi axe của `tests/**` vào ba nhóm: 20 chỗ đã chờ hoạt ảnh, 37 chỗ chờ cố định 250–300 ms, 25 chỗ không chờ.
Design doc có bảng 25 chỗ không chờ: 4 chỗ thuộc hàng này, 1 chỗ cùng rủi ro ngoài vùng (Hỏi-1), còn lại không có
chuyển động hữu hạn đứng ngay trước hay là ca đối chứng.

## Out of scope

- `tests/e2e-db/them-can.spec.ts:789` (ca «ban phim»): cùng loại rủi ro nhưng ngoài vùng hàng. Đề xuất hàng sau: giám
  sát trả lời Hỏi-1 (C-8) như vậy, vì dãy A đang chấm và ghim lại hồ sơ them-can; giám sát đề xuất hàng ấy sau khi #235
  gộp.
- 37 chỗ chờ cố định 250–300 ms ở các bài khác: dài hơn các hoạt ảnh hữu hạn đã kê trong design doc (150–200 ms của
  khung hồ sơ). Hàng không đo độ dài mọi hoạt ảnh của `src/`.
- Đổi hoạt ảnh của `record-panel.tsx`, hay tắt hoạt ảnh bằng `reducedMotion`.
- Ghi ảnh mới vào `_acceptance/tin-rao-giu-gia-tri-rieng/evidence/`: E6 chấm lại trên ảnh ở
  `.acceptance-runs/tin-rao-giu-gia-tri-rieng/evidence/` (không đặt `TIN_RAO_ANH=1`), nên hồ sơ đã ký không bị chạm.

## Notes

- E3, E4 là mẫu thử ổn định (3 lần mỗi khổ), không chứng được cuộc đua đã hết. Bằng chứng cấu trúc là E1.
- Làn ghim của hai hồ sơ cũ sẽ ghi các eval `ui-check` có `paths` chạm hai tệp vào `evals_not_machine_touched`. Làn
  không chặn ở đó.
- Known limits — chủ kho chọn lối (ii) của E6 ngày 2026-12-09 (câu hỏi h-20261208T212150Z-18):
  - E2b và E15b của `tin-rao-giu-gia-tri-rieng` không được chấm lại ở hàng này. Khung chụp của hai eval ấy không chứa
    phần được chấm (E15b ở 320/360: phần tin rao; E2b ở 1024: thông báo «Đã đổi…» và nút «Hoàn tác»), kể cả ở ảnh ký
    29/11; đưa phần ấy vào khung cần thêm dòng ngoài phép của AC-3. Một hàng mới cho hồ sơ tin rao sửa bước chụp.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-09:
  - Ngoài-1: công cụ đếm chỗ chờ không nhận thân một bài kiểm thử làm ranh giới, nên một lần quét mới đặt thẳng vào thân
    bài mà quên chờ vẫn có thể được báo xanh nhờ lời chờ của bài khác.
  - Ngoài-3: cùng lỗ ấy với hàm gọi lại của bài kiểm thử: lời chờ ở bài khác vẫn được tính cho lần quét mới.
  - Ngoài-5: một lần quét không chờ nằm trong thân bài được tính xanh nhờ lời chờ của hàm đứng trước nó.
  - Ngoài-6: lượt ghim lại hồ sơ sổ chủ nhà dời mốc bằng chứng qua một thay đổi trên vùng của E9U mà chưa ai kiểm lại;
    không eval nào của hàng này kiểm nó (nợ chung của hồ sơ sổ chủ nhà).
  - Ngoài-7: ranh giới hàm của công cụ đếm chỗ chờ chỉ được thử trên một dạng mở hàm; dạng hàm gọi lại của bài kiểm thử
    lọt.
  - Mù-1: bộ kiểm giao diện toàn kho `make e2e` không có kết quả trong lượt chấm vì quá 30 phút chờ; chủ kho nhận lượt
    chạy riêng 42,3 phút xanh (2159 đạt, 0 đỏ) trên 9d1dc647 làm bằng chứng (sổ d-20261209T051927Z-27).
  - E6: lượt ghim sau khi lấy main `701f309a` không chấm lại E6 trên ảnh. Phần máy của nó (E3, E4, E5, E8, E14b của hồ
    sơ tin rao) đã chạy xanh trên Mac mini ở `851bf6a5`.
