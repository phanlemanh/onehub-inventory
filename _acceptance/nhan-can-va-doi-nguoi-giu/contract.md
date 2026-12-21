---
schema_version: 1
feature: Đầu chủ nhận được một căn chưa ai giữ và thành người giữ căn ấy, còn Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày
slug: nhan-can-va-doi-nguoi-giu
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [ui, api, db]
screens: [inventory]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-18
design_doc: _acceptance/nhan-can-va-doi-nguoi-giu/design.md
---

# Acceptance Contract: nhan-can-va-doi-nguoi-giu

## Context

Hàng 18d của lộ trình (nhóm quản trị, mốc Ra mắt 21/12), lát sau của 18c theo lượt cắt 17/12. Dựng trên hàng 10 (người
giữ căn `listAgentKey`), hàng 9a và 9e (bảng quyền, bộ nút theo quyền), hàng 3c (Lịch sử của căn), hàng 18a (bàn giao
qua hàm hẹp của vai danh tính) và hàng 18b (hàm hẹp `app.remove_listing`, trigger chặn sửa thẳng).

Hôm nay người giữ căn chỉ được đặt lúc thêm căn hay nạp tệp, và chỉ đổi khi bàn giao người đã khoá. Hàng này thêm hai
thao tác có tên trong bảng quyền: Đầu chủ nhận một căn chưa ai giữ, Trưởng nhóm đổi người giữ của một căn bất kỳ lúc nào.

Đọc mã ở đỉnh `99b6a6c9e`: không đường nào trong sản phẩm tạo ra căn chưa ai giữ. Thêm căn bắt buộc có người giữ
(`add-listing.ts`), nạp tệp bắt buộc có Đầu chủ (`import_runs.list_agent_user_id not null`), bàn giao chỉ chuyển sang người
khác. Căn chưa ai giữ chỉ có ở dữ liệu cũ và dữ liệu mẫu. Hỏi-1 quyết lối ra.

Luật chạm:
- SP-1: hai hàm hẹp mới thuộc vai danh tính, sàn lấy từ phiên; một trigger mới trên `listings` chặn sửa thẳng người giữ.
- SP-3, SP-4: không chạm.

Source input: hàng 18d của `docs/plan/lo-trinh.json`; ô cơ hội `_acceptance/nhan-can-va-doi-nguoi-giu/opportunity.md`
(Cổng Đáng: chủ kho «Build cả sáu», 17/12).

Người trong ca: Đầu chủ P và Q; Đầu chủ R đã khoá; Đầu khách K; Trưởng nhóm T (không kiêm Đầu chủ); Quản trị sàn S;
người sàn khác B. Căn X đang mở, chưa ai giữ; căn Y do P giữ; căn Z đã bán. Các câu «theo Hỏi-n» ghim lối khuyên của
thẻ; người trả khác thì câu ấy đổi trước khi dựng.

## Criteria

- AC-1: Given P mở hồ sơ căn X (đang mở, chưa ai giữ), When P bấm «Nhận căn» ở đáy hồ sơ (theo Hỏi-5), Then:
  - đúng một POST `/api/v1/listings/[X]/claim`, không hộp xác nhận;
  - dòng `listings` của X có người giữ là P và tên trong sàn của P, `version` + 1;
  - thông báo «Đã nhận căn <mã căn>.»; đáy hồ sơ thôi hiện dòng «Căn chưa có đầu chủ giữ» và hiện đúng việc của người giữ
    theo trạng thái của X, ghi trước trong bảng (căn Đang bán: «Ghi cuộc gọi»), cả sau khi tải lại;
  - Q mở X thấy «Hỏi đầu chủ · <tên P>».

  Đối chứng, trước khi P nhận: K, T và S mở X thấy dòng chữ nhạt, không có nút. (cross-layer)
- AC-2: Given P và Q cùng mở X, When cả hai bấm «Nhận căn» gần như cùng lúc, Then đúng một người thành người giữ. Người
  đến sau nhận 409 `taken`, thấy «<mã căn> vừa được <tên người giữ> nhận.», hồ sơ đọc lại. Lịch sử có đúng một việc nhận.
  When gọi thẳng claim trên Y (P đang giữ), Then 409 `taken` và không dòng nào đổi. (cross-layer)
- AC-3: Given T mở hồ sơ Y, When T mở «…» đầu hồ sơ → «Đổi người giữ…», Then:
  - hộp liệt Đầu chủ đang làm của sàn, người đang giữ được đánh dấu; không có R (đã khoá), K, S;
  - có thêm mục «Chưa ai giữ» (theo Hỏi-1).

  When chọn Q → «Đổi người giữ», Then:
  - đúng một PATCH `/api/v1/listings/[Y]/list-agent` mang người giữ T đang thấy;
  - Y thành của Q (cả tên); thông báo «Đã đổi người giữ <mã căn> sang <tên Q>.».

  When T gửi từ bản cũ, sau khi người khác vừa đổi người giữ, Then 409 `changed`, câu «<mã căn> vừa được đổi cho <tên>.»,
  không gì đổi. Một lần sửa giá xen giữa không chặn việc đổi người giữ.

  When người được chọn vừa bị khoá (409 `recipient-locked`), không còn là Đầu chủ (409 `recipient-not-list-agent`), căn vừa
  đóng (409 `closed`) hay vừa bị xoá (404 `not-found`), Then hộp hiện đúng câu của bảng trạng thái cho mã ấy, không gì
  đổi. Sàn không còn Đầu chủ đang làm thì hộp chỉ còn «Chưa ai giữ». (cross-layer)
- AC-4: Given Y do P giữ, When T đổi người giữ Y sang Q, Then mọi quyền «của tôi» theo người giữ căn đi theo, ở API và
  dưới vai API trong cơ sở dữ liệu. Các quyền ấy: ghi cuộc gọi, đưa lên «Đang bán», thêm, đổi, xoá ảnh, xem ảnh Nội bộ, xem
  và mở số chủ nhà, ghi và gỡ chủ nhà, xoá căn. Ma trận viết trước một dòng mỗi thao tác:
  - trước khi đổi: P được, Q bị từ chối;
  - sau khi đổi: Q được, P bị từ chối.

  Liên hệ chủ nhà theo Hỏi-4: người phụ trách liên hệ không đổi. (cross-layer)
- AC-5: Given P, Q, R, K, T, S và B, When mỗi người nhận X và đổi người giữ X, Y, Z qua màn, qua API và dưới vai API,
  Then theo ma trận viết trước:
  - chỉ Đầu chủ đang làm nhận được, chỉ căn đang mở chưa ai giữ; chỉ Trưởng nhóm đổi được, chỉ căn đang mở;
  - người không được thì không thấy nút, API trả 403, không dòng nào đổi;
  - căn Z (đã bán), căn đã cho thuê và căn đã ngừng hẳn trả 409 `closed` (theo Hỏi-6);
  - người nhận đã khoá, không phải Đầu chủ hay ở sàn khác bị từ chối có tên;
  - B nhận 404;
  - sửa thẳng cột người giữ dưới vai API bị từ chối (42501), kể cả với người có `updateListing` toàn sàn; vai chủ bảng
    (người chạy migration) không bị trigger chặn, đúng phạm vi đã chọn.

  «Của tôi» của `claimListing` nghĩa là người gọi chỉ nhận cho chính mình một căn chưa ai giữ, như `activateListing`
  («căn mình giữ hoặc chưa ai giữ»): qua đúng hàm tính quyền mà API và bộ nút dùng, P với X được, P với Y bị từ chối.

  Bảng quyền có hai dòng sống, `claimListing` (Đầu chủ, Của tôi) và `changeListAgent` (Trưởng nhóm, Toàn sàn); bản chép
  `app.permissions` khớp từng ô. Hai ô vòng đời `nhan`, `doi_nguoi_giu` của `Listing` trỏ hai thao tác ấy. (cross-layer)
- AC-6: Given các việc của AC-1 và AC-3, Then Lịch sử của căn có một việc «Nhận căn» và một việc «Đổi người giữ» theo
  Hỏi-3: ai làm theo vai («Bạn» với chính mình) và lúc làm, không tên người, không số. Lần bị từ chối hay hỏng giữa chừng
  không ghi việc nào. Một lần bàn giao của hàng 18a, rồi đổi tay một căn của lần ấy, rồi hoàn tác: căn đã đổi tay giữ
  nguyên người giữ mới. (cross-layer)

## Coverage

Quét bằng `morphological-scan` (preset entity-feature) cho thực thể Listing, thuộc tính người giữ. Chân sản phẩm:
`[SUY-TỪ-REPO: ontology/actions.yaml]` (mười thao tác «của tôi» theo người giữ),
`[SUY-TỪ-REPO: db/migrations/013, 038, 044, 048]`, `[SUY-TỪ-REPO: design/patterns/ho-so-can.md]`.
Chân ngành: `[NGÀNH: Salesforce — Change Record Owner]` (đổi chủ một bản ghi, quyền đi theo chủ mới),
`[NGÀNH: HubSpot — claim unassigned record]` (nhận bản ghi chưa giao). ⏱ hai chân ngành chưa tra lại ở phiên này.

- Trục việc: nhận | đổi | trả về chưa ai giữ (Hỏi-1) [thước CE: ô vòng đời `rieng.nhan`, `rieng.doi_nguoi_giu` của
  `Listing.yaml`] → AC-1, AC-3.
- Trục người × việc × lớp: 7 người × 2 việc × (màn, API, vai API) [thước CE: bảng quyền × bốn vai × hai sàn] → AC-5.
- Trục trạng thái căn: chưa ai giữ | của mình | của người khác × đang mở | đã bán | đã cho thuê | ngừng hẳn | đã xoá → AC-1, AC-5.
- Trục đồng thời: hai người nhận | đổi từ bản cũ | sửa giá xen giữa | khoá người nhận xen giữa | căn đóng hay bị xoá
  xen giữa → AC-2, AC-3.
- Trục quyền đi theo người giữ: mười thao tác «của tôi» theo người giữ căn [thước CE: `ontology/actions.yaml`, mọi
  dòng có ô `ListAgent: own` mà mô tả là «the unit one keeps»] → AC-4.
- Trục vết: Lịch sử của căn | Nhật ký quản trị | bàn giao và hoàn tác của 18a → AC-6; Nhật ký quản trị → Later (Hỏi-7).
- Trục khổ × trạng thái: 4 khổ × 6 trạng thái mới × sáng/tối → E11, ảnh người nhìn ở E16 (thuộc AC-1, AC-3).
- `[GIẢ ĐỊNH]` mỗi sàn vài chục Đầu chủ nên hộp đổi người giữ dùng `Select`, không ô tìm (cùng giả định của 18a).

## Vai × Màn

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
|---|---|---|---|---|
| inventory | được — «Nhận căn» ở căn đang mở chưa ai giữ (AC-1, AC-5) | chặn — không «Nhận căn», không «Đổi người giữ…» (AC-5) | được — «Đổi người giữ…» ở mọi căn đang mở (AC-3, AC-5); không «Nhận căn» trừ khi kiêm Đầu chủ | chặn — xem hồ sơ căn, không nút (AC-5) |

## Đường đo

Ngưỡng của ô cơ hội (Cổng Đáng 17/12):

- «Đầu chủ nhận được một căn chưa ai giữ và thành người giữ căn ấy»: số dòng `listings` đổi người giữ sang người bấm
  sau một lần nhận, và đúng một người thắng khi hai người cùng nhận → AC-1, AC-2.
- «Trưởng nhóm đổi được người giữ căn trong lúc làm việc thường ngày, không chỉ khi có người nghỉ»: đổi được với người
  giữ cũ đang làm (không khoá) → AC-3.
- «Mỗi việc có dòng quyền trong bảng quyền, nút đi qua bộ nút theo quyền của hàng 9e»: hai dòng sống và ma trận ba lớp
  → AC-5.
- Số lần nhận và đổi mỗi sàn sau ra mắt: đếm việc «Nhận căn», «Đổi người giữ» trong `listing_events` → AC-6.

## Out of scope

- Lọc hay cột «Người giữ» trên Bảng hàng để tìm căn chưa ai giữ (theo Hỏi-7): hàng riêng; người tìm căn chưa ai giữ hôm
  nay phải mở từng hồ sơ.
- Đầu chủ tự trả căn mình giữ về «chưa ai giữ» (theo Hỏi-7).
- Nhận hay đổi nhiều căn một lần (theo Hỏi-7).
- Duyệt yêu cầu nhận căn (theo Hỏi-2: ai bấm trước được ngay).
- Ghi lần nhận và đổi vào Nhật ký quản trị (theo Hỏi-7; Hỏi-3 chỉ quyết Lịch sử của căn).
- Chuyển người phụ trách liên hệ chủ nhà theo căn (theo Hỏi-4).
- Ghi lần bàn giao của hàng 18a vào Lịch sử của từng căn (đã ngoài phạm vi ở 18a, giữ nguyên).
- Gỡ thành viên khỏi sàn (hàng 18c).

## Notes

- Hàng có migration mới và đổi mô hình dữ liệu, chủ kho soi ở PR:
  - hai thao tác mới `live` và hai hàm hẹp `app.claim_listing(uuid)`, `app.change_list_agent(uuid, uuid, uuid)`;
  - trigger chặn vai API (`quy_hang_app`) sửa thẳng `list_agent_user_id`, `list_agent_full_name`; hai hàm hẹp chạy dưới
    vai danh tính nên đi qua; vai chủ bảng không bị chặn (lý do ở `design.md`, mục «Chặn sửa thẳng»);
  - một loại việc mới của `ListingEvent`; hai ô vòng đời của `Listing` thôi trỏ hàng 18c.
  - Migration 054 (giám sát cấp 18/12; 050, 051 của MacBook, 052, 053 của NT-K).
- Đổi hành vi đã duyệt, chủ kho phê cùng hợp đồng này:
  - đáy hồ sơ căn đang mở chưa ai giữ, với người có `claimListing`, thành nút «Nhận căn» thay dòng chữ nhạt. Dòng này
    là luật của hàng 3h (C2) và `design/behaviors.md` mục thanh dính đáy hồ sơ. Vai khác giữ dòng chữ nhạt.
  - Bài kiểm ghim dòng ấy với vai Đầu chủ (`tests/e2e-db/bang-hang-that.spec.ts`, ca `dang-ban-chi-nguoi-giu`) đổi kỳ
    vọng theo luật mới, có tên trong PR; bài với vai khác giữ nguyên.
- Vùng tệp đề xuất: mục «Vùng tệp đề xuất» của thiết kế. Không chạm `src/modules/identity/**` ngoài tệp sinh.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: Màn từ điển và các nút chọn khi nạp tệp giữ hai bản danh sách từ riêng, nên thêm một giá trị ở một nơi mà quên nơi kia thì hai màn có thể hiện hai từ khác nhau cho cùng một giá trị.
  - Ngoài-4: Các danh sách trường diện tích đất và đường được viết lại ở nhiều nơi, nên khi đổi bộ trường thì màn xem, gợi ý và kiểm bản nháp có thể hiểu khác nhau.
  - Ngoài-5: Bài đo các bộ kiểm cũ của tính năng đất và đường có thể báo xanh dù bộ kiểm báo lỗi ở ngoài từng ca, nên một lỗi có thể lọt qua mà không ai biết.
  - Ngoài-7: Hai bài kiểm về việc không ghi nhớ tên người khi nạp tệp có thể xanh dù việc ghi nhớ cách viết hỏng hẳn.
  - Ngoài-8: Hai nơi cùng nói trường nào là diện tích, trường nào là chiều dài, nên khi đổi cách hiển thị một trường thì gợi ý nhập và bản xem hồ sơ có thể lệch đơn vị.
  - Ngoài-9: Khi nhập sai giá trị đất và đường hệ thống vẫn từ chối, nhưng bài kiểm chưa chứng minh câu báo lỗi nêu đúng trường sai.
  - Ngoài-10: Khi nạp tệp lần hai hệ thống có thể hỏi lại một nhóm giá trị đã trả lời, và bài kiểm chỉ đỏ bằng một so sánh trần không nói vì sao.
  - Ngoài-11: Khi thêm hoặc đổi một trường về đất và đường, ô chọn đơn vị có thể hiện m² trong khi gợi ý và câu báo lỗi nói mét.
  - Ngoài-12: Nếu sau này có chỗ gọi thiếu tên, nhãn của trường đất sẽ hiện bằng tên kỹ thuật tiếng Anh.
  - Ngoài-14: Khi một bước kiểm không có ca nào chạy, lần nghiệm thu của tính năng đất và đường dừng im lặng không nói lý do.
  - Ngoài-17: Sau khi gộp và xoá nhánh phụ, người kiểm có thể không chạy lại được phép đo E15 (các màn cũ không hỏng) từ hồ sơ nghiệm thu.
  - Ngoài-18: Công cụ đếm ca kiểm mới không có đối chứng dương chạy kèm, nên về sau có thể báo xanh nhầm mà không ai hay.
  - Ngoài-19: Nếu một công ty đổi chữ «Đang giữ», câu báo lỗi khi chọn trùng người giữ vẫn dùng chữ cũ, nên trong cùng một hộp có hai cách gọi.
  - Ngoài-20: Bài kiểm việc nhận căn đến sau có thể vẫn xanh dù ca riêng của nó đã bị xoá hay đổi tên.
  - Ngoài-21: Công cụ đếm ca có thể coi một ca đã mất là vẫn còn, nên việc báo ai đã nhận căn cho người đến sau có thể thôi được kiểm mà không ai biết.
  - Ngoài-22: Câu báo trên màn có thể lệch bảng trạng thái của thiết kế mà bài kiểm vẫn xanh.
  - Ngoài-23: Bộ kiểm chữ tràn hay vỡ dòng có thể bỏ sót lỗi trên một số khổ màn.
  - BH6-2: Việc đổi người giữ được dựng riêng (`keeper.ts`), không cùng chỗ với các thay đổi khác của căn (`events.ts`); người dùng không thấy khác biệt.
  - BH6-3: Mô tả loại sự kiện «thay đổi» trong Lịch sử của căn chưa nói riêng dạng của lần đổi người giữ.
