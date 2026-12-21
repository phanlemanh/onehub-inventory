---
schema_version: 1
feature: Nạp tệp tách ô nhiều nghĩa ở bản xem trước — phần chuẩn vào đúng trường, phần còn lại vào ghi chú của tin, tín hiệu bán thành đề xuất đổi trạng thái mang dấu «cần người»
slug: nap-tep-tach-o-nhieu-nghia
risk_tier: T3
surfaces: [ui, backend]
screens: [nhap-tep]
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-20
design_doc: docs/superpowers/specs/2026-12-18-nap-tep-tach-o-nhieu-nghia-design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: nap-tep-tach-o-nhieu-nghia

> Soạn nháp ngày 18/12 ở `.acceptance-runs/dieu-phoi-studio/nhap-ntc3/` (dãy C), đọc trên `origin/main` `9e3f87bca` và
> nhánh NT-C2 `32e0407f9`. Mở thành hồ sơ ngày 20/12 trên nhánh `claude/nt-c3-tach-o-nhieu-nghia`, từ đỉnh NT-C2
> `f80bb8e61`. Câu trả lời đã duyệt ở Cổng Phạm vi ghi tại chỗ bằng ngoặc vuông.

## Context

Hàng lộ trình NT-C3 (đợt `nap-tep-1`, mã GT3; mốc Ra mắt 21/12; Cổng Đáng «Build cả sáu», 17/12, sổ NT-K
`d-20261217T003213Z-1`). Giải pháp chủ kho chốt «Chốt như mẫu» (09/12); lát cuối của NT-C theo lượt cắt 17/12. Đứng trên
**NT-C2** (phần chuẩn của ô đã tách đi qua đường nhóm giá trị và từ điển của sàn) và **NT-K2** (cùng `store.ts`). Hàng chỉ mở
được khi cả hai đã gộp.

Không dùng AI: đề xuất cách tách bằng AI là NT-J, đứng trên hàng này.

Điều đọc mã cho thấy, khác giả định của hàng lộ trình:

1. **Tin không có trường ghi chú.** `ontology/entities/Listing.yaml` không có thuộc tính ghi chú nào (không `PrivateRemarks`,
   không `remarks`); `DESTINATION` của `targets.ts` không có đích nào như vậy; `NewListing` (`listings/create.ts`) không nhận
   ghi chú. Hôm nay một cột «Ghi chú» của tệp thành **trường riêng** chữ của sàn (đường `newField`). Ghi chú lộ trình viết «ghi
   chú và trạng thái của tin đi qua hàm sẵn có của module listings»: với ghi chú thì **không có hàm sẵn có**. Chỗ đặt phần còn
   lại là quyết định của chủ kho (Hỏi-1), và quyết định ấy định hàng có chạm `src/modules/listings`, ontology và migration hay
   không.
2. **Trạng thái có đường sẵn.** `Listing.standardStatus` (sáu giá trị) và `withdrawnReason` (`sold_elsewhere`,
   `owner_changed_mind`, `unreachable`) đã là đích chuẩn của nạp tệp (`DESTINATION`: `{ listing: "standardStatus" }`,
   `{ listing: "withdrawnReason" }`). Tin do lần nhập tạo không bao giờ `Closed` (hàng 4; `Closed` cần giá và ngày chốt), nên
   «đã bán» trong tệp của chủ nhà chỉ có thể đề xuất thành `Withdrawn` + `sold_elsewhere` («Ngừng hẳn · Chủ bán nơi khác»). Hỏi-2.
3. **Tệp thử hôm nay chưa có cột lẫn nghĩa đúng như tệp thật.** `tests/fixtures/nhap-excel/tao.mjs` có cột «Tình trạng căn»
   lẫn hoàn thiện với «Đã bán», cột «LÀM SỔ CHƯA» là pháp lý; chưa có ô kiểu «Sổ hồng, chủ k nghe máy, đã bán». Cần tệp thử mới
   có đáp án viết tay.
4. **Ô có số điện thoại**: phần còn lại của ô có thể mang số người. Luật của NT-C (`personal-cell.ts`, lý do `phone-maybe`)
   và hàng đang đỗ `nap-tep-so-dien-thoai-trong-o` giữ số ấy khỏi tin trừ khi người bấm «Đưa vào tin». Hàng này không nới luật
   ấy: phần còn lại có số điện thoại đi theo câu hỏi của NT-C, không vào ghi chú tự động.

## Criteria

- AC-1: Given một ô ở cột có đích chuẩn (tập giá trị đóng, hay chữ tự do Pháp lý, Tài chính) mà khi tách theo dấu phân cách
  có ít nhất một phần máy đọc ra giá trị của cột (từ điển của sàn, nhóm của NT-C2) và ít nhất một phần không, When máy đọc ô,
  Then ô thành ô nhiều nghĩa: phần đọc ra vào trường chuẩn qua đường nhóm giá trị của NT-C2; phần còn lại vào ghi chú của tin
  [Hỏi-1 (b): trường riêng chữ «Ghi chú» của sàn] nguyên chữ, giữ thứ tự; ô chỉ một phần không đọc ra vẫn là câu hỏi giá trị của NT-C2, không tách. Tách chạy
  **trước** khoá nhóm `groupKey` của NT-C2 (khoá ấy biến «-», «,» thành dấu cách nên gộp «Sổ hồng - đã bán» thành một nhóm),
  rồi mỗi phần đi qua `closedValue` và `groupKey`. Ở cột chữ tự do, một phần «đọc ra» khi `groupKey` của nó bằng `groupKey` của
  một ô trọn vẹn khác trong cùng cột hay một cách viết đã nhớ của sàn, rồi đi tiếp qua luật chữ tự do của NT-C2 (AC-6 của
  NT-C2). Ở cột thành trường riêng chỉ rút tín hiệu bán (AC-3) ra, phần còn lại là giá trị của trường riêng như hôm nay. Ô có
  câu nghi ngờ của NT-C (`isAskedReason`) không tách, giữ câu của NT-C; ô mà khoá trả lời (cột và cách viết đã gộp) trùng khoá của một ô bị che ở bất kỳ dòng nào của tệp cũng không tách [siết sau Cổng 1, d-20261220T084447Z-10]. [Hỏi-4: tách đủ ở cột có đích chuẩn; ở trường riêng chỉ rút tín hiệu bán; không tách theo «+»]
- AC-2 (cross-layer): Given ô nhiều nghĩa ở AC-1, When so phần đã chia, Then **không chữ nào mất**: mọi ký tự không phải dấu phân cách của ô
  gốc nằm ở đúng một nơi (trường chuẩn, ghi chú, hay đề xuất trạng thái), theo thứ tự; ô không có dấu phân cách hay chỉ có một
  nghĩa đọc ra giống hệt trước khi sửa.
- AC-3 (cross-layer): Given một phần của ô là tín hiệu bán theo danh sách [Hỏi-2: «đã bán», «bán rồi», «đã bán T…», «sold», cùng cách viết hoa thường, có dấu hay không] (ví dụ «đã bán», «bán rồi»), When máy đọc ô, Then dòng
  ấy mang một đề xuất đổi trạng thái tin [Hỏi-2: «đã bán» thành «Ngừng hẳn · Chủ bán nơi khác»; tình trạng liên lạc chỉ vào ghi chú; «đã cọc» không thành đề xuất mà vào ghi chú nguyên văn, bản xem trước đếm số ô có nó — Cổng 1.5, d-20261220T084447Z-9] với dấu «cần người» ở bản xem trước; máy **không** tự đổi trạng thái:
  người chưa nhận thì tin ghi trạng thái như khi không có tín hiệu; người nhận thì tin ghi trạng thái đề xuất (và lý do
  ngừng nếu có). Tín hiệu trái với cột trạng thái của cùng dòng («Đang bán» ở cột Trạng thái, «đã bán» trong ô) hiện cả hai,
  không tự chọn bên nào.
- AC-4 (cross-layer): Given nhiều dòng có cùng tín hiệu và cùng cách tách, When người trả lời ở bản xem trước, Then [Hỏi-3: nhận theo nhóm, kèm số dòng] một câu trả
  lời cho cả nhóm kèm số dòng, theo cách hỏi theo nhóm của NT-C2; câu trả lời đi trong `choices` của lần xem trước kế tiếp và
  lần Áp đọc đúng câu ấy. Nhận hay bỏ đề xuất không ghi gì vào từ điển của sàn (đề xuất không phải giá trị của cột).
- AC-5 (cross-layer): Given một lần nhập đã Áp có ô nhiều nghĩa, When người hoàn tác lần nhập, Then mọi tin chưa ai đụng của
  lần nhập bị gỡ như hôm nay, kể cả ghi chú và trạng thái lần nhập đã ghi; tin người đã sửa giữ nguyên như luật hoàn tác hôm
  nay; nơi chứa ghi chú do riêng lần nhập này tạo (trường riêng hay giá trị) được gỡ như mọi thứ lần nhập dạy; so bằng SQL
  trước lần nhập và sau hoàn tác: không còn dòng nào của lần nhập.
- AC-6 (cross-layer): Given một tin có ghi chú lấy từ ô nhiều nghĩa, When dựng trang khách của tin ấy (liên kết chia sẻ),
  Then ghi chú không có ở dữ liệu trang khách (bất biến 3: dữ liệu nội bộ không tới trang khách, dựng từ luật che, không giấu
  ở giao diện); và ghi chú của sàn A không đọc được từ sàn B (bộ kiểm cách ly).
- AC-7: Given bản xem trước có ô nhiều nghĩa, When Đầu chủ mở bước Giá trị và mã ở 1024, 1440, sáng và tối, Then
  mỗi nhóm ô hiện cách tách: phần nào vào trường nào, phần nào vào ghi chú, đề xuất trạng thái mang dấu «cần người» và nút
  nhận / bỏ; dùng được bằng bàn phím; không chữ tràn; axe không lỗi nặng. Ở 360, 414 màn nạp tệp chỉ hiện câu «dùng trên
  máy tính» như hôm nay (`import-wizard.tsx` `md:hidden`, như NT-C2): câu ấy không tràn chữ, axe không lỗi nặng, sáng và tối.
- AC-8 (cross-layer): Given bộ tệp thử theo dạng tệp thật có cột lẫn pháp lý, tình trạng liên lạc và tình trạng bán, đáp án
  viết tay (không sinh từ mã), When tệp qua cửa xem trước rồi Áp thật ở một sàn, Then mọi ô của cột lẫn nghĩa tách đúng đáp án
  (phần chuẩn, ghi chú, tín hiệu), số ô tách đúng đạt ngưỡng [Hỏi-4: 100 % theo đáp án viết tay, 0 chữ mất], không ô nào mất, tệp không có ô nhiều nghĩa
  (`sach.csv` của NT-C, `dang-that.xlsx`) đọc ra giống bản chụp trước khi sửa.

Tám tiêu chí: lộ trình dự kiến sáu; AC-6 (trang khách) và AC-7 (màn) tách riêng vì đo ở lớp khác. G có thể gộp AC-6 vào AC-5
và AC-4 vào AC-3 để về sáu, đổi lại mỗi phép đo phủ hai lớp.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp | được — nhận / bỏ đề xuất | chặn — không có mục Nạp tệp |

## Coverage

- Trục loại cột: tập đóng (trạng thái, loại căn, nội thất…) · chữ tự do chuẩn (Pháp lý, Tài chính) · trường riêng (chỉ rút
  tín hiệu bán) · cột bỏ → AC-1, AC-3.
- Trục dấu phân cách: «,» · «;» · «/» · «-» có cách hai bên · xuống dòng trong ô · «và» · đối chứng không tách: «2+1 PN»,
  «Sổ-hồng», «> 2 tỷ» (dấu NT-C2 coi là mang nghĩa hay dính chữ) → AC-1, AC-2.
- Trục phần: một phần đọc ra + chữ lạ · hai phần đọc ra cùng cột · chỉ chữ lạ · có số điện thoại · có tín hiệu bán · ô có
  câu nghi ngờ của NT-C → AC-1…AC-3.
- Trục bản sao của ô bị che: viết thường · không dấu · «đ» · khoảng trắng thừa · ô bị che ở dòng bị bỏ ra → AC-1.
- Trục đích ghi chú: dòng có cột «Ghi chú» của tệp · hai ô nhiều nghĩa trên một dòng · trường «Ghi chú» đã có ở sàn · hai lần nhập nối tiếp → AC-2, AC-5.
- Trục tín hiệu: «đã cọc» (vào ghi chú, không đề xuất) · không có · có, cột trạng thái cùng chiều · có, cột trạng thái ngược · nhiều dòng cùng tín hiệu → AC-3, AC-4.
- Trục câu trả lời: chưa trả lời · nhận · bỏ · nhận rồi đổi → AC-3, AC-4.
- Trục vòng đời: xem trước · Áp · hoàn tác · tin người đã sửa trước hoàn tác → AC-5.
- Trục đọc: trang khách · sàn khác → AC-6.
- Trục lớp: hàm thuần · màn (jsdom) · Postgres qua cửa API · trình duyệt bốn khổ → mọi AC.

## Đường đo

| Thước | Hôm nay | Ngưỡng đề xuất | Số từ | Bảo đảm bởi |
| --- | --- | --- | --- | --- |
| Ô của cột lẫn nghĩa tách đúng đáp án | 0 (không tách) | 100 % trên tệp thử [Hỏi-4] | E8 | AC-1, AC-8 |
| Ký tự mất sau tách | — | 0 | E2 đếm độc lập | AC-2 |
| Trạng thái đổi mà người chưa nhận | — | 0 | E3 | AC-3 |
| Ghi chú có ở dữ liệu trang khách | — | 0 | E6 | AC-6 |
| Tệp không có ô nhiều nghĩa đọc khác trước | — | 0 ô khác | E8 | AC-2, AC-8 |

## Phép đo dự kiến (tên định đặt; chi tiết ở `evals.yaml`)

| Đo | Tiêu chí | Tệp bài | Đỏ khi |
| --- | --- | --- | --- |
| E1 | AC-1 | `tests/nhap-tep-tach-o.test.ts` — `markTable` thật, ma trận loại cột × dấu × phần | gộp nhóm trước tách; tách «+»; tách ô nghi ngờ |
| E2 | AC-2 | như E1, bộ đếm ký tự độc lập (không gọi hàm tách) | một ký tự ở hai nơi hay không nơi nào |
| E3 | AC-3 | `tests/nhap-tep-tach-o-man.test.tsx` (jsdom, `ImportWizard` thật) | trạng thái đổi khi chưa nhận; thiếu tín hiệu |
| E4 | AC-4 | cùng lần chạy E3 | câu không theo nhóm; đề xuất vào từ điển |
| E5 | AC-5 | `tests/db/nhap-tep-tach-o.db.test.ts` qua `/api/v1/imports`, vai không sở hữu bảng, hai công ty | SQL sau hoàn tác còn dòng của lần nhập |
| E6 | AC-6 | ca mới ở `tests/chep-cho-khach-luat-an.test.ts` + `db/scripts/cach-ly.sh` | chữ ghi chú có trong dữ liệu trang khách |
| E7 | AC-7 | `tests/e2e-db/nhap-tep-tach-o.spec.ts`, bốn khổ, sáng/tối, axe (ui-check thêm ở S1 thật) | tràn, không bàn phím, axe nặng |
| E8 | AC-8 | `tests/db/nhap-tep-tach-o.db.test.ts` ca «split thresholds» trên `tests/fixtures/nhap-excel/o-nhieu-nghia/` | dưới ngưỡng; mã cũ in số «hôm nay» và đỏ |

## Out of scope

- AI đề xuất cách tách (NT-J).
- Nhập lại để cập nhật tin đã có (DS1): tín hiệu bán ở hàng này chỉ áp cho tin lần nhập tạo.
- Tách ô ở trường riêng của sàn ngoài việc rút tín hiệu bán; tách số điện thoại khỏi ô (NT-C, hàng
  `nap-tep-so-dien-thoai-trong-o`).
- Đích chuẩn «Hoàn thiện» (`finishLevel`) ở nạp tệp: NT-D (NT-C2 giữ cột hoàn thiện là trường riêng).
- Đổi luật của trạng thái (không thêm giá trị thứ bảy; tin của lần nhập không `Closed`).
- Hiện ghi chú trên Bảng hàng hay lọc theo ghi chú (nếu Hỏi-1 chọn trường chuẩn mới, chỉ hiện ở hồ sơ căn).

## Notes

- Hạng **T3** (giữ như lộ trình). Lý do: ghi trạng thái và ghi chú vào tin trên đường ghi lô dưới luật cách ly; phần còn lại
  của ô có thể mang dữ liệu người (bất biến 3 và luật dữ liệu người của NT-C); có màn; với Hỏi-1 (a) còn đổi ontology và thêm
  migration. Cổng 1.5 duyệt kế hoạch.
- Có màn: bản bấm được (S1-D, `design-pass`) ở bốn khổ, sáng và tối, trước Cổng Phạm vi.
- Chữ trên màn lấy từ `ontology/labels.yaml` theo khái niệm (luật kho); câu dẫn của bản xem trước ở `ui/copy.ts`. Nhãn mới
  ≤ 17 ký tự, chạy bài ngôn ngữ.
- Migration: theo Hỏi-1. (b) hay (c): không. (a): một migration thêm cột ghi chú của tin — **số xin G**, không tự lấy (054,
  056, 057, 058 đã giữ).
- Thiếu khi mở hồ sơ trong kho: `opportunity.md` (Cổng Đáng: sổ NT-K `d-20261217T003213Z-1`), đường nền, gap-probe, dòng nạp
  `PRODUCT-INVARIANTS.md`, dòng tra tri thức S1, tệp thử mới có đáp án viết tay.
- Siết sau Cổng 1 (gap-probe.md, luật 44: không đổi nghĩa bốn câu trả lời): AC-1 thêm vế bản sao của ô bị che; AC-2, AC-3,
  AC-4 mang nhãn (cross-layer) và có phép đo ở Postgres (E9, E10, E11); AC-3 chép lựa chọn «đã cọc» của Cổng 1.5; E6 gieo
  chuỗi qua đường nạp thật; AC-7 có phép nhìn E12 (ui-check).
- Tên trong mã: luật giữ dữ liệu người là `holdsPersonalData` của `table.ts` (dựng trên `redactCell`), không phải
  `isAskedReason` (bốn lý do hỏi của NT-C) và không có tệp `personal-cell.ts`. Nghĩa không đổi: ô có số điện thoại hay tên
  không tách.
- Đổi ở S3, cũ → mới (sổ quyết định có dòng S3 cho từng mục):
  - câu trả lời theo dòng: «nhớ cho cả cột» → chỉ dòng ấy (`choices.cells`, khoá `dòng:cột`); gửi `remember` kèm nó → 400;
  - dòng không ai trả lời trạng thái: ghi rỗng → giữ chữ của tệp (`tests/nhap-tep-tach-o-de-xuat.test.ts`: `null` → `"Active"`);
  - tìm cột trạng thái: màn tự so tên trường → luật thuần `statusColumnOf` của `table.ts` (bài vòng đời màn đọc literal là màn hiện trường chưa khai);
  - tốc độ: đọc mỗi chữ khác nhau một lần trên đường tách; ca «1200 thế giới» 70 s → 6–7 s ở M6-01, kết quả từng byte như cũ; bài canh đếm số lần gọi `tests/nhap-tep-tach-o-toc-do.test.ts`.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-21:
  - Ngoài-1: Khi tệp chỉ nói khác tín hiệu bán ở cột lý do, đề xuất bán hiện một dòng trạng thái rỗng thay vì chữ tệp thật sự viết, và nhận đề xuất không đổi gì cho dòng ấy.
  - Ngoài-3: Với dòng chỉ nói khác qua cột lý do, hộp đề xuất gọi tên cột trạng thái với giá trị rỗng, hoặc tên cột rỗng, nên người nạp không biết thật ra chỗ nào khác.
