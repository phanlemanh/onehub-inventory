# Bảng rà luật giao diện ↔ máy chủ — hàng 12 (them-can)

Lập theo yêu cầu A-13 (c) của giám sát, sau S4 vòng 2. Phát hiện AC-8 của vòng 2 là một luật có hai bản lệch nhau: hộp
«Gắn sang căn khác» tự xét «căn đã có tin đang mở» mà không loại chính tin đang chuyển, còn máy chủ thì loại. Bảng này rà
mọi luật của tính năng mà cả giao diện lẫn máy chủ đều xét. Mỗi luật phải theo một trong hai cách:

- **Một hàm:** giao diện và máy chủ dùng chung một hàm thuần hay một hằng.
- **Cặp ca:** mỗi bên có ca riêng, một ca unit cho giao diện và một ca DB cho máy chủ, cùng một bảng chân trị.

| # | Luật | Giao diện | Máy chủ | Cách giữ | Ca đo |
|---|---|---|---|---|---|
| L1 | Mã, toà, căn gõ tay dài 1–80 ký tự sau khi cắt khoảng trắng | `checkDraft` (draft-rules.ts) | `AddListingBodySchema` (add-listing-body.ts) | **Một hằng** `TYPED_LIMIT`; `SEARCH_CODE_LIMIT` và `DRAFT_TEXT_LIMIT` lấy từ nó (vòng 2 sửa: trước đây là hai hằng cùng giá trị) | draft-rules.test «one truth table for the draft and the add door»: mỗi dòng của bảng chạy qua cả hai bên |
| L2 | Giá gõ tay: đọc được, dài tối đa 40 | `checkDraft` | `AddListingBodySchema` và `readPrice` | **Một hàm** `readPrice` (edit-rules.ts) và **một hằng** `PRICE_TYPED_LIMIT` (vòng 2 sửa: trước đây giao diện không xét độ dài nên cho qua giá máy chủ trả 400) | cùng ca của L1, có dòng ở đúng giới hạn và dòng vượt một ký tự |
| L3 | Một chỗ chỉ có một tin đang mở: căn danh mục và căn chờ đã khớp vào nó là một chỗ | `requestOf` (draft-submit.ts) và ô báo dưới ô mã (draft-unit.tsx) đọc `openListingId` của ô tìm | cửa thêm trả 409 | **Một hàm** `openListingOnPlace` / `openListingsOf` (unit-search-place.ts): ô tìm lẫn cửa thêm cùng đọc | unit: draft-submit.test (căn có tin đang mở thì không gửi); DB: «a pending unit matched to a catalog unit is one unit…» (cả hai chiều khớp) |
| L4 | Gắn sang căn khác: căn đích có tin đang mở **khác** thì từ chối; chính tin đang chuyển (qua căn chờ đã khớp) thì không chặn; trùng căn đang gắn thì từ chối «unit» | `takenBy` + `moveResult` (draft-move.tsx) | `moveUnit` (listings-http.ts) | **Cặp ca, cùng bảng chân trị.** SQL của máy chủ và hàm thuần của giao diện không chung được một hàm. Bốn dòng: tin khác đang mở → từ chối (`unit-open`) · chính tin này qua căn chờ đã khớp → gắn · trùng căn đang gắn → máy chủ từ chối `unit`, hộp hiện lời của máy chủ · căn trống → gắn | unit: draft-move.test «taken only by ANOTHER open listing» và «a 403 is the frame's refusal…» (`rule: "unit"`); DB: «a listing on a pending unit moves…» (tin khác: 400 `unit-open`; căn trống: 200) và «a listing on a matched pending unit moves onto its own catalog unit…» (chính nó: 200; trùng căn: 400 `unit`) |
| L5 | «Lấy lại thông tin lần chào trước»: tin đóng gần nhất của chỗ | hộp và dòng tóm tắt đọc `previous` của ô tìm | cửa thêm chép giá trị cũ | **Một hàm** `latestClosedOnPlace` (unit-search-place.ts). Vòng 2 gỡ bản chép chết `latestClosedListing` (create.ts): nó chỉ đọc một loại căn | DB: «a catalog unit takes back the closed listing of a pending unit matched to it…», «the search shows the latest closed listing…» (E18) |
| L6 | Trạng thái nào là «đang mở» khi tin rời căn chờ sang căn danh mục | — | `moveUnit` ghi `listing_units.open` | **Một hằng** `OPEN_STATUSES` (sample.ts), truyền vào câu truy vấn. Vòng 2 sửa: trước đây danh sách trạng thái chép thẳng vào SQL | unit: listings-http.test «moves a listing off its pending unit…» (tham số là đúng `OPEN_STATUSES`) |
| L7 | Ai chọn được người giữ khác mình | `allowedScope(roles, "createListing") === "company"` (draft-keeper.ts) | cửa thêm: phạm vi `own` mà người giữ khác mình thì trả 403 | **Một hàm** `allowedScope` (identity), cùng hành động `createListing` của bảng quyền | unit: draft-submit.test «a session that adds for others…»; DB: «four roles × four commands…» (E8) |
| L8 | Ai thấy «Gắn sang căn khác» và «Thêm căn khác» | `permission: "updateListing"` / `"createListing"` (more.tsx) qua bảng quyền của khung hồ sơ | cửa PATCH / POST đòi đúng hành động ấy | **Một bảng quyền** (ontology/actions.yaml), mỗi bên đọc bằng tên hành động | unit: more.test; DB: bang-quyen.db; e2e: E9 «nut theo vai» |
| L9 | Chỉ gắn sang căn danh mục, không sang căn chờ | nút gửi chỉ chạy khi `chosen.kind === "unit"` (draft-move.tsx) | `readCatalogUnits` không thấy căn thì trả `rule: "unit"` | **Cặp ca:** hộp không gửi căn chờ, máy chủ từ chối mã không thuộc danh mục | unit: listings-http.test (vòng `known: false` → 400); e2e: E11 chỉ chọn căn danh mục |

Luật chỉ xét ở một bên, không cần cặp: thiết bị mất mạng thì không ghi (chỉ giao diện, AC-7, E10); khoá chống đua của
chỉ mục 013 (chỉ máy chủ, AC-3, ca «two adds at once…»).

Ngoài phạm vi hàng 12, ghi lại để không ai tưởng đã rà: danh sách trạng thái «đang mở» còn chép ở `OPEN` (create.ts),
load-sql.ts và SQL của migration. Các bản này có từ trước hàng 12. Hàng này không đổi chúng.
