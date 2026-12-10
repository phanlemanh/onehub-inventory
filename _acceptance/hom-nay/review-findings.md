# Review findings: hom-nay (round 1)

## Trong hợp đồng

- **afterSave works out N in workspace instead of through the listings rule** — `src/modules/workspace/ui/today-state.ts:22` · low · AC: AC-12
  Decision 0074 (wiki/decisions/0074-workspace-dua-vao-hang-va-lien-he.md) says Today "không chép lại luật nào" (copies no rule), and AC-12 says the line must never count by a second definition. afterSave takes M from todayQueue but sets N by hand with `held: queue.held - (left ? 1 : 0)`, using its own test of what counts as kept: a listing that was Active and no longer is. N is defined by todayQueue as kept.length, meaning Active listings the holders keep. That definition is now written a second time in the workspace module, so a change to the rule in listings (for example counting another status as on offer) would not reach the fresh-stock line after a save.
- **Hình dạng 5 (tuyên quét lớp, thiếu ô viết trước): E11b gọi ba ca e2e-db nhưng không ca nào có trong tests/e2e-db/hom-nay.spec.ts** — `_acceptance/hom-nay/evals.yaml:292` · high · AC: AC-11
  E11b chạy `bash _acceptance/hom-nay/rang/chay.sh e2e-db` và chờ các ca 'da-mo-so-doi-cho-360' (ba căn giữ 30/20/12 ngày: Gọi căn 30 rồi K thì thứ tự là 20,12,30; Gọi căn 20 rồi K thì là 12,30,20), 'ghi-cuoc-goi-1440-khong-dau' và 'dau-khong-mang-so-dom'. Ma trận ở đầu evals.yaml cũng ghi trước các ca này (AC-11 dời chỗ, 1 ca + 1 ca, và chuỗi «[Tên]»/«0900 000 0xx» vắng trong DOM). Grep tests/e2e-db/hom-nay.spec.ts (774 dòng) không thấy ca nào trong ba ca ấy. File chỉ có goi-3-o, goi-tai-lai-giu-ngan, goi-luu-phien-chi-id, ket-qua-25-o, ha-gia-hieu-la, giu-gia-tro-lai-sau-10-ngay, hang-tuoi-khop-khung, hang-tuoi-nam-loi-ghi và pham-vi-*. Vì vậy lệnh e2e-db vẫn exit 0 mà không đo E11b chút nào. Ca trùng tên 'da-mo-so-doi-cho-360' duy nhất nằm ở tests/hom-nay-goi.test.tsx:185: chạy trong jsdom với cửa giả, ba căn đều never-confirmed (không có 30/20/12 ngày), chỉ một lần Gọi rồi Esc chứ không phải K, và không có lần Gọi thứ hai. Không ca nào đo ô 1440 «Ghi cuộc gọi» không để dấu (0 vết mới), cũng không ca nào đo DOM thiếu tên/số chủ nhà kèm đối chứng dương.
- **Hình dạng 5 (tuyên quét lớp nhưng chỉ có điểm-case): E10c tuyên axe ở 360, 768, 1024 và 1440, nhưng ca chỉ chạy 360 và 1440** — `tests/e2e/hom-nay.spec.ts:101` · medium · AC: AC-10
  E10c (evals.yaml:210) ghi: ca 'axe-hom-nay' sáng và tối ở 360, 768, 1024, 1440, 0 vi phạm. Trong spec, `test.skip(!TWO.has(info.project.name), "1440 and 360")` với `TWO = new Set(["360", "1440"])` (dòng 17) bỏ qua 1024. Cả playwright.config.ts lẫn `pw()` trong chay.sh (--project=360/414/1024/1440) đều không có project 768. Tên ca thật là `axe (light|dark): the list, nothing left, the panel`, không có ca 'axe-hom-nay'. Lời hứa quét bốn khổ được đo bằng đúng hai điểm.
- **Hình dạng 4 (assertion âm tính một mình): fromB trong da-mo-so-5-o luôn bằng 0, bất kể bản cài đặt; ô «của sàn khác» lại không dựng đúng như ma trận** — `tests/db/hom-nay.db.test.ts:286` · medium · AC: AC-11
  `fromB = (await myRevealsToday(c, ids)).size` chạy dưới lb ở sàn B, hỏi các mã căn của A. Trong dữ liệu không có vết nào mang user_id = lb: các vết là của LA (ở A và ở B) và của TL (ở A). Như vậy `expect(fromB, 'da-mo-so-5-o: vết sàn khác hiện dấu').toBe(0)` xanh với bất kỳ hàm nào lọc theo người, kể cả hàm không lọc sàn. Assert này không có khả năng đỏ và không có đối chứng dương. Ô «của sàn khác» cũng lệch so với ma trận đã ghi trước (evals.yaml:26 và E11 dòng 235: «một người thuộc cả hai sàn, vết mang company_id sàn B với mã căn sàn A»). Ở đây `crossed` là căn của sàn B (list_agent lb), và LA không phải thành viên của B (bang-quyen-world chỉ thêm LA vào A). Hàng chờ của A không bao giờ chứa `crossed`, nên kiểm tra mức danh sách là rỗng nghĩa. Ca rò rỉ thật (vết của sàn B gắn vào mã căn của A hiện trên Hôm nay của A) không được dựng. Chỉ `fromA` với mảng [crossed] đưa tay vào mới bắt được.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The «Gọi chỉnh giá» business rule is in code but not in ontology/**
  Người dùng thấy gì: Luật chọn căn vào danh sách «Gọi chỉnh giá» chưa được ghi trong sổ khái niệm nghiệp vụ. Người dùng không thấy khác biệt, nhưng người sửa sau này khó tìm ra luật.
  Căn cứ: Không ảnh hưởng gì tới người dùng hôm nay, chỉ làm tài liệu nghiệp vụ thiếu một mục, và có thể bổ sung sau mà không mất dữ liệu.
  file: `src/modules/listings/today-queue.ts`
  severity: medium
  Đề xuất: known-limits

- **OwnerPhoneReveal can now be read, but its ontology and wiki entity were not updated**
  Người dùng thấy gì: Việc mỗi người đọc được dấu «đã mở số hôm nay» của chính mình chưa được ghi vào tài liệu về lần mở số. Người dùng vẫn chỉ thấy dấu của mình.
  Căn cứ: Hành vi với người dùng đúng và không lộ dữ liệu của người khác; chỉ tài liệu chưa đầy đủ, bổ sung sau rất rẻ.
  file: `db/migrations/031_dau_mo_so_hom_nay.sql`
  severity: medium
  Đề xuất: known-limits

- **The «who has Today» role rule is written in three places**
  Người dùng thấy gì: Việc ai được dùng Hôm nay được viết ở ba chỗ. Hiện cả ba khớp nhau nên người dùng không thấy lỗi, nhưng sau này đổi vai có thể làm các chỗ lệch nhau.
  Căn cứ: Hiện không gây sai lệch nào cho người dùng, chỉ là rủi ro khi sửa về sau; gom lại sau rẻ và không mất dữ liệu.
  file: `src/modules/listings/server.ts`
  severity: low
  Đề xuất: known-limits

- **Clearing the close date in the «Công ty mình bán» path sends an empty closeDate, and the panel shows the wrong reason**
  Người dùng thấy gì: Nếu Đầu chủ xoá trống ngày bán rồi lưu, ngăn báo sai lý do là căn không chuyển được trạng thái. Căn không bị đổi gì, người dùng điền lại ngày là lưu được.
  Căn cứ: Chỉ xảy ra khi người dùng tự xoá ngày, không mất hay lộ dữ liệu, thử lại được ngay; câu báo sai gây hơi khó hiểu nhưng sửa không gấp.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): đếm `reads` trong khong-dau-chu-3-o không có đối chứng dương rằng bộ đếm được gọi tới**
  Người dùng thấy gì: Bài kiểm xác nhận người không phải Đầu chủ không bị đọc danh sách có thể xanh dù bộ đếm không hoạt động. Người dùng không thấy gì khác đi, chỉ là bằng chứng yếu hơn.
  Căn cứ: Không ảnh hưởng người dùng; các bài kiểm khác đã chặn việc lộ danh sách cho người không có vai, nên chi phí sửa vượt hậu quả.
  file: `tests/db/hom-nay.db.test.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 5 (ma trận viết trước, nhưng hằng không được ghim): 'ket-qua-25-o' (hằng 25) không có assert nào đếm 25 ô, và ô «ngăn giữ nguyên» không được đo**
  Người dùng thấy gì: Bài kiểm trên cơ sở dữ liệu thật chưa chứng minh được rằng khi lưu bị từ chối thì lựa chọn và giá đã gõ vẫn còn. Phần này có bài kiểm khác ở mức nhỏ hơn.
  Căn cứ: Nguy cơ thấp vì đã có bài kiểm cùng ý ở tầng khác; nếu có lỗi người dùng chỉ phải chọn và gõ lại, không mất dữ liệu.
  file: `tests/e2e-db/hom-nay.spec.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 5: E9 tuyên ca 'luu-bi-tu-choi-giu-ngan' nhưng lệnh của E9 không chạy file có ca ấy**
  Người dùng thấy gì: Báo cáo nghiệm thu cho trạng thái lưu bị từ chối không kèm ca giữ nguyên lựa chọn, dù ca ấy có chạy ở nơi khác. Người dùng không bị ảnh hưởng.
  Căn cứ: Hành vi vẫn được bài kiểm khác đo, chỉ báo cáo thiếu một dòng; sửa sau rẻ và không đụng dữ liệu người dùng.
  file: `_acceptance/hom-nay/evals.yaml`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 3/11 lỗi rơi vào file không bộ đo nào phủ (db/migrations/031_dau_mo_so_hom_nay.sql, _acceptance/hom-nay/evals.yaml) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
