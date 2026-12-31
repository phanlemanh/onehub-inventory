---
schema_version: 1
feature: Bài kiểm trình duyệt không còn đỏ chỉ vì máy GitHub chậm — nới hạn giờ, không đổi điều đang kiểm
slug: han-gio-bai-trinh-duyet-dai
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: machine-cleared
approved_by:
approved_at:
veto_state: mo
veto_opened_at: 2026-12-31T01:10:00Z
---

# Acceptance Contract: han-gio-bai-trinh-duyet-dai

## Context

Bộ kiểm trình duyệt của nhánh chính (lượt 52849972195, bản a894f538c, 31/12) đỏ 17 bài. 12 bài ở Hộp thư và Kết bạn hết giờ:
hai phần 1440-1 và 414 chạy chậm 1,49 lần lượt xanh trước đó (52776914446, bản 460a56fd9), trải đều các bài cùng tên, còn khổ
360 nhanh hơn. Hai bài `nut-luu-dung-cho` và `mot-khoi-mot-kieu` cũng bị cắt ở hạn chung 30 giây. Bài «Enter lần hai» của giá
chưa rõ đơn vị đo sai cảnh trên máy chậm: phím tới trang sau hơn 600 ms thay vì 400 ms. Một bài ảnh của căn (`anh-can`) đọc khung hồ
sơ trước khi trang sẵn sàng. Chưa thấy lỗi nào của sản phẩm.

| Chỗ | Cũ | Mới | Lâu nhất đo được |
|---|---|---|---|
| Hạn chung, chỉ khi chạy trên CI | 30 s | 90 s | bị cắt ở 30 s |
| `hop-thu`, mọi trạng thái | 240 s | 480 s | bị cắt ở 240 s |
| `hop-thu`, axe sáng và tối | 300 s | 600 s | bị cắt ở 300 s |
| `ket-ban`, lời của mọi trạng thái | 180 s | 360 s | bị cắt ở 180 s |
| `ket-ban`, axe sáng và tối | 180 s | 360 s | bị cắt ở 180 s |
| `chuan-hoa-mau`, nhóm so màu trạng thái | 60 s | 120 s | 54 s |

Các chỗ có hạn riêng đổi cả ở máy mình; riêng hạn chung ở máy mình vẫn là 30 giây.

Source input: lời giao của giám sát đợt sáng 31/12.

## Criteria

- AC-1: Given thay đổi của hàng này, When so hai commit đã ghim, Then chỉ bảy tệp đổi và mọi dòng bỏ hay thêm đúng như bản kê đã
  viết sẵn (`rang/doi.txt`): các hạn giờ của bảng trên, phím Enter thứ hai của bài giá chưa rõ đơn vị, và một lời chờ trang sẵn sàng
  ở bài ảnh của căn. Không câu kiểm nào đổi, không thêm thử lại, không bỏ bài, không nới lời chờ bên trong bài, không chạm mã sản
  phẩm. Bảy tệp ấy ở HEAD không mất dòng nào của bản kê và không có thêm dòng nới nào sau đó.
- AC-2: Given danh sách bài do chính Playwright kê, When đọc hạn đặt ở cấu hình và ở nhóm lúc có và không có `CI`, Then hạn chung là
  90 giây trên CI và 30 giây ở máy mình; hạn của nhóm như nhau ở hai nơi; nhóm so màu có 120 giây. Hạn đặt trong thân bài không nằm
  trong danh sách ấy: đọc từ mã nguồn, không chỗ nào hỏi `CI`.
- AC-3: Given sáu bài đại diện (mọi trạng thái và axe của Hộp thư, lời và axe của Kết bạn, so màu trạng thái, Enter lần hai của giá),
  chạy với hạn của CI và không thử lại, When chạy trên bản này rồi trên một bản sao có sáu lỗi thật cài vào sản phẩm, Then trên bản này
  cả sáu xanh, trên bản sao cả sáu đỏ bằng đúng câu kiểm đã ghim và không bài nào đỏ vì hết giờ. Phím Enter thứ hai của bài giá gửi
  muộn 700 ms như trên máy chậm thì bài cũ đỏ, bài mới xanh.

## Coverage

Kê tay (dòng `descope` trong sổ), một trục là chỗ đặt hạn: hạn chung → AC-2; `hop-thu` hai chỗ, `ket-ban`
hai chỗ, `chuan-hoa-mau` một chỗ → AC-1 và AC-3. Phím Enter của bài giá → AC-1 và AC-3. Lời chờ của
`anh-can` → AC-1, và cả tệp chạy trong `make e2e`.

Các bài xanh ở cả bốn khổ: `make e2e` của kho chạy trong lượt chấm, với hạn chung 30 giây vì máy chấm không đặt `CI`.

## Out of scope

- OOS-1 — Lỗi của `tools/e2e_templates/suite.ts:281` ở lượt ấy: không vì hạn giờ; sửa nó phải nới thêm một phép kiểm đã chốt.
- OOS-2 — Các bài tự đặt hạn 60 giây ở `landing`, `nut-luu-dung-cho` (dòng 356) và `may-giu-nut`: lâu nhất 44 giây (`may-giu-nut`); chậm hơn nữa
  thì có thể đỏ. Hai bài khác của `ket-ban` có hạn riêng 120 và 180 giây chỉ mất 32 và 56 giây, nên không nới.
- OOS-3 — Bộ kiểm có cơ sở dữ liệu (`tests/e2e-db`) dùng cấu hình khác, không đổi.

## Notes

- Mặt trái: một bài treo thật báo đỏ muộn hơn. Ở hạn chung, trên CI: 60 giây. Ở các bài có hạn riêng, cả ở máy mình: 60 giây
  (`chuan-hoa-mau`), 180 giây (`ket-ban`), 240 và 300 giây (`hop-thu`). Nhiều bài treo cùng lúc có thể làm một phần chạm hạn 150 phút
  của việc CI; ở lượt chậm ấy phần 1440-1 mất 1 giờ 41 phút.
- Bằng chứng cuối là lượt `e2e` đầu tiên trên nhánh chính sau khi gộp, vì việc ấy chỉ chạy khi đẩy lên nhánh chính: phải không có bài
  nào «Test timeout of». Hồ sơ này không chứng được điều đó trước khi gộp.
- `anh-can.spec.ts:104`: dãy U thử với CPU chậm 7 và 10 lần thì xanh, chậm 13 lần vẫn đỏ. Hồ sơ này không đo lại điều ấy.
- Hàng này không làm máy CI nhanh hơn. Bài chậm quá các hạn mới vẫn đỏ.
- Ngoài-1 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Trên máy GitHub, vài bài kiểm vốn được cho thêm giờ nay lại có ít giờ hơn bài thường, nên có thể vẫn đỏ chỉ vì máy chậm. — `playwright.config.ts`
- Ngoài-2 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Nếu sau này ai đổi phần sản phẩm mà phép thử lỗi dựa vào, kết quả đạt cũ vẫn có thể được coi là còn đúng. — `_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml`
- Ngoài-5 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Một thay đổi sau này ở màn hộp thư, trang người liên hệ hay phần giá có thể không làm phép thử lỗi chạy lại, nên kết quả đạt cũ vẫn được giữ. — `_acceptance/han-gio-bai-trinh-duyet-dai/evals.yaml`
- Ngoài-6 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Một việc sau này thêm bài kiểm bình thường vào Hộp thư hay Kết bạn có thể làm phép kiểm của hồ sơ này báo đỏ dù không nới gì. — `_acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs`
- Ngoài-7 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Nếu sau này ai bỏ qua một bài kiểm hoặc xoá một câu kiểm theo cách ít gặp, phép canh này có thể không báo, và một lỗi của sản phẩm có thể lọt tới người dùng. — `_acceptance/han-gio-bai-trinh-duyet-dai/rang/doi.mjs`
- Ngoài-9 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Nếu một bài so màu bị chuyển khỏi nhóm và mất phần giờ thêm, không có cảnh báo nào, và bài đó có thể đỏ trên máy chậm. — `_acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs`
- Ngoài-10 (máy định tuyến 2026-12-31, đề xuất S4 known-limits): Phép kiểm có thể bỏ sót một hạn giờ viết khác kiểu làm máy GitHub và máy mình chạy khác nhau, và con số hạn giờ nó báo đã xét còn thiếu. — `_acceptance/han-gio-bai-trinh-duyet-dai/rang/han.mjs`
