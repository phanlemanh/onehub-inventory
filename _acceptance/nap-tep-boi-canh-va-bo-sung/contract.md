---
schema_version: 1
feature: Đầu chủ chốt một lần «Tệp này nói về đâu?» mà máy đã đoán sẵn, và thấy trường chuẩn tệp không có đã được máy bổ sung — ô trống điền kèm nguồn, ô sàn đã ghi chỉ đề xuất sửa
slug: nap-tep-boi-canh-va-bo-sung
owner: phanlemanh@gmail.com
risk_tier: T3
surfaces: [api, ui]
screens: [nhap-tep, inventory]
status: signed-off
design_doc: _acceptance/nap-tep-boi-canh-va-bo-sung/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-22
---

# Acceptance Contract: nap-tep-boi-canh-va-bo-sung

## Context

Hàng NT-D của `docs/plan/lo-trinh.json`, mốc «Đưa hàng vào» 25/12; chủ kho đã quyết «build» 22/12 (ô cơ hội nằm ở #396). Hôm nay tệp
không ghi dự án thì căn vào Bảng hàng không có dự án, và dòng tiêu đề nhóm giữa bảng bị đọc như một căn.

Lời chủ kho 09/12: «Nhiều thông tin thường bỏ qua nhưng lại rất quan trọng như: Dự án, Phân khu, Bối cảnh chung»; «Tôi nghĩ nên
giúp bổ sung thông tin»; ba luật bổ sung: «Đúng ý». Màn dựng lại từ mô tả của mẫu chốt 09/12, không phải tệp gốc.

«Bối cảnh» là bốn điều nói về cả tệp: dự án, phân khu, loại hình, đơn vị giá. «Căn chờ khớp» là căn sàn đã thêm mà danh mục chưa
có. «Vùng làm việc» là bối cảnh các lần nạp trước mà máy nhớ cho sàn.

Source input: hàng NT-D · BC1–BC6 của `wiki/dot/nap-tep-1.md` · mục «NT-D thừa hưởng» của `_acceptance/nap-tep-khai-niem-moi/design.md` ·
mô tả mẫu 09/12 ở issue #243.

## Criteria

- AC-1: Given Đầu chủ vừa chọn một tệp, When máy đọc xong, Then ngay dưới vùng thả tệp có khối «Tệp này nói về đâu?» với dự án, phân
  khu, loại hình và đơn vị giá đã điền sẵn, mỗi dòng nói giá trị, ví dụ trong tệp, một dấu và lấy từ đâu; dự án đoán từ mã căn có trong danh mục, tên tệp, tên trang, dòng phía trên tiêu đề, hay vùng làm việc của sàn; máy chỉ thấy chữ viết tắt, hoặc hai
  chỗ cùng tầm nói khác nhau, thì điền sẵn, nói vì sao và hỏi «Đúng» hay «Dự án khác»; không có bằng chứng thì để trống; câu chưa
  trả lời mà bấm «Tiếp» thì điều đoán ấy không được ghi; chưa bấm áp thì không gì được ghi. Thứ tự các nguồn theo đúng bảng ở mục
  «Đoán» của bản thiết kế.
- AC-2 (cross-layer): Given Đầu chủ đã bấm «Tiếp» ở bước ấy, When áp xong và tải lại Bảng hàng, Then mọi căn chờ khớp của tệp mang đúng
  dự án, phân khu và loại hình đã chốt, ở cả tệp dài hơn một lượt ghi; đổi dự án rồi «Quay lại» và «Tiếp» thì số trên màn tính
  lại theo dự án mới; hoàn tác thì các căn ấy rời Bảng hàng như hôm nay; để trống cả bốn điều thì tệp vào y như hôm nay.
- AC-3 (cross-layer): Given một người của sàn đã nạp xong một tệp có bối cảnh, When người khác của sàn nạp tệp sau mà tệp không nói dự án, Then khối điền sẵn theo lần trước và ghi nguồn «vùng làm việc»; tệp sau tự nói dự án khác thì lời của tệp thắng; sàn chỉ
  có một dự án thì vẫn điền sẵn dự án và hỏi; sàn đã nạp cho nhiều dự án thì điền dự án gần nhất và hỏi; hoàn tác thì
  chỉ quên điều mà không lần nạp nào còn sống nói; nạp dở thì chưa nhớ.
- AC-4 (cross-layer): Given giữa bảng có dòng tiêu đề nhóm (một ô chữ, không có mã căn, kể cả ô gộp), When xem trước và áp, Then dòng ấy
  không thành căn, màn nói có bao nhiêu dòng như thế, và dự án, phân khu hay loại hình mà nó ghi áp cho các dòng dưới, kể cả khi
  nhóm vắt qua hai lượt ghi; dòng nhóm sau chỉ thay điều nó ghi, riêng dự án mới thì bỏ phân khu của dự án trước; dòng chữ không
  khớp điều gì không cắt nhóm đang chạy và cả tệp chỉ một câu hỏi chung cho chúng; dòng thiếu mã căn mà có giá hay chữ ở cột khác
  vẫn là một dòng như hôm nay.
- AC-5 (cross-layer): Given một tệp có nhiều dự án, theo trang, theo một cột, hay theo dòng nhóm, When chốt và áp, Then mỗi căn mang đúng
  dự án của mình, chỗ nói hẹp hơn thắng chỗ nói rộng hơn mà không hỏi; căn chờ khớp đã có mà chưa có dự án thì nhận dự án ấy; căn đã ở một dự
  án khác thì dòng ấy là «Cần người», căn giữ dự án cũ và hai căn không bị gộp.
- AC-6 (cross-layer): Given cột giá ghi số trần, When Đầu chủ chọn đơn vị giá ở khối bối cảnh, Then mọi giá trần đọc theo đơn vị ấy; khi chưa
  ai chọn thì máy chỉ tự đặt đơn vị cho cột giá mà mọi từ trong tiêu đề đều đã biết, và số trần chỉ thành giá khi giá từ 1 đến 100
  tỷ; ngoài ra ô là «Cần người»; ô tự ghi đơn vị thì theo đơn vị của ô; chọn «Triệu đồng mỗi m²» thì ô giá là «Cần người», máy không tự nhân; máy đoán
  tỷ khi phần lớn giá nằm trong 1–100 như hôm nay; giá ghi vào Bảng hàng bằng đúng giá đã thấy ở Xem trước, ở mọi lượt ghi.
- AC-7 (cross-layer): Given tệp không có một trường mà bối cảnh hay chính tệp cho biết, When tới bước Ghép cột, Then khối «Tệp không có, máy
  bổ sung theo chuẩn» nói trường, giá trị, bao nhiêu ô trống và lấy từ đâu; bấm «Để trống» thì trường ấy không được điền; ô được
  điền hiện ở bước Xem trước, và sau khi áp hồ sơ căn ghi nguồn «Máy bổ sung», riêng số tầng đã «Lấy» ghi «Nhập từ tệp»; người
  sửa giá trị ấy thì nguồn đổi theo người sửa; căn khớp danh mục thì giá trị của danh mục thay giá trị máy bổ sung, còn điều
  người đã trả lời riêng thì giữ (theo Hỏi-4); giá trị danh mục được mượn để hiện như hôm nay, không chép vào tin. Căn chờ khớp
  nằm trong toà mà sàn đã có căn khớp danh mục thì hồ sơ căn hiện phân khu của danh mục như Bảng hàng; tệp ghi khác thì hiện thêm
  «tệp ghi: …». Toà ấy chưa có căn nào khớp thì cả hai màn hiện phân khu tệp ghi.
- AC-8 (cross-layer): Given sàn đã ghi một loại hình khác với bối cảnh, When tới bước Ghép cột, Then máy chỉ đề xuất với dấu «Cần người» và số ô;
  chưa trả lời hay chọn «Giữ của sàn» thì ghi đúng chữ của sàn, chọn «Đổi thành …» thì mới đổi; trùng nhau thì không hỏi.
- AC-9: Given máy bổ sung, When kiểm mọi ô nó điền, Then mỗi giá trị truy được về bối cảnh đã chốt hay chính tệp, và giá trị theo danh mục mang nguồn «Theo danh mục»; số tầng chỉ
  đọc từ chữ «… tầng» trong cột hoàn thiện và chỉ ghi khi người bấm «Lấy»; hướng, diện tích và giá không bao giờ do máy bổ sung;
  mỗi ô mang một trong bốn dấu đang có, không có dấu thứ năm; không lời gọi AI nào thêm vào vì hàng này.
- AC-10: Given hai sàn và bốn vai, When một sàn đã có vùng làm việc, Then sàn kia không đọc, không ghi, không được đoán theo nó, kể cả khi
  gửi thẳng; Đầu khách và Quản trị sàn gọi thẳng cửa nạp tệp thì bị từ chối; bộ kiểm cách ly xanh và có ca cho bảng mới; các bài
  cũ của nạp tệp vẫn xanh; hai khối dùng được bằng bàn phím, không lỗi nặng của axe, không cuộn ngang ở 1024 và 1440, nền sáng
  và tối; không nhãn nào viết cứng trong `src/`.

## Vai × Màn

Hàng này không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| nhap-tep | được — chốt bối cảnh, trả lời khối bổ sung (AC-1…8) | chặn — không có mục Nạp tệp (AC-10) | được — như Đầu chủ (AC-1…8) | chặn — không có mục Nạp tệp (AC-10) |
| inventory | được — thấy nguồn trong hồ sơ căn (AC-7) | được — thấy nguồn trong hồ sơ căn (AC-7) | được — thấy nguồn trong hồ sơ căn (AC-7) | được — thấy nguồn trong hồ sơ căn (AC-7) |

## Đường đo

- Thước: khối «Tệp này nói về đâu?» máy đoán, người chốt một lần, mọi dòng mang · số từ: E1, E2, E3, E12 · bảo đảm bởi: AC-1, AC-2
- Thước: nhớ thành vùng làm việc, lần sau đoán sẵn · số từ: E4 · bảo đảm bởi: AC-3
- Thước: đơn vị giá của cả tệp · số từ: E7, E17 · bảo đảm bởi: AC-6
- Thước: dòng tiêu đề nhóm thành bối cảnh, không thành căn · số từ: E5, E6 · bảo đảm bởi: AC-4
- Thước: nhiều dự án theo trang hay theo cột · số từ: E6 · bảo đảm bởi: AC-5
- Thước: ba luật bổ sung, mỗi ô một dấu và một nguồn · số từ: E8, E9, E10 · bảo đảm bởi: AC-7, AC-8, AC-9
- Thước: khoá sàn, qua bộ kiểm cách ly · số từ: E11 · bảo đảm bởi: AC-10

## Coverage

Quét hình thái trên bốn trục; phần cắt ở Out of scope.

- Trục tệp nói gì về dự án: có trong danh mục · dự án sàn tự tạo · viết tắt · không nói · hai chỗ nói trái nhau [thước CE: hai liên kết dự án
  của `ontology/entities/PendingUnit.yaml` và cách đặt tên tệp ở BC1] → AC-1, AC-3.
- Trục tầm áp: cả tệp · một trang · một cột · một nhóm dòng [thước CE: `ImportContext` của `ontology/glossary.md` cộng BC3] [NGÀNH:
  OpenRefine «Fill down» cho dòng nhóm] → AC-2, AC-4, AC-5.
- Trục ô của sàn: trống · ghi trùng · ghi khác · lỗi công thức · người đã bấm để trống [thước CE: bốn dấu của `src/modules/imports/mark.ts`]
  → AC-7, AC-8.
- Trục bằng chứng: mã căn trong danh mục · tên tệp, tên trang, dòng trên tiêu đề · giá trị trong tệp · vùng làm việc [thước CE: câu
  `bat_khi` của hàng NT-D] → AC-1, AC-3, AC-6, AC-9.
- Cắt ngang mọi ô: nhiều lượt ghi, hoàn tác, nạp lại, hai người, hai sàn, bốn vai → AC-2, AC-3, AC-4, AC-10.

## Out of scope

- OOS-1 — Gửi bối cảnh đã chốt kèm lời gọi AI: hàng NT-J.
- OOS-2 — Ba cột Loại hình, Tầng, Hướng trên Bảng hàng: hàng 3i.
- OOS-3 — Tám thuộc tính NT-F để lại (hoàn thiện, vị trí lô, loại hình thấp tầng, nguồn của chúng, ngày nhận hàng, giá gốc hợp đồng): hàng
  riêng, theo Hỏi-1.
- OOS-4 — Cùng một mã căn ở hai dự án của một sàn thành hai căn chờ khớp: hôm nay một mã là một căn, hàng này giữ luật ấy và hỏi người.
- OOS-5 — Tự tính giá từ đơn giá mỗi m².
- OOS-6 — Xem, sửa, gỡ vùng làm việc ở Cài đặt. Giá phải trả: sàn đã chuyển hẳn sang dự án khác vẫn bị hỏi một chạm ở tệp không ghi dự án.
- OOS-7 — Bối cảnh cho lối dán từ Sheet vào Bảng hàng (hàng 12b): dán vẫn chạy như hôm nay.

## Notes

- Bốn câu Hỏi trên thẻ Cổng Phạm vi: mười thuộc tính NT-F để lại; ô máy bổ sung trên Bảng hàng; loại hàng của vùng làm việc; danh mục
  hay máy bổ sung thắng. Chọn khác ở Hỏi-4 thì AC-7 và E9 đổi đáp án của ca khớp danh mục. Chọn khác
  ở Hỏi-1 (không làm số tầng) thì AC-9 và E8 bỏ vế số tầng; ở Hỏi-2 (có dấu trên lưới) thì AC-7 thêm vế lưới.
- Hôm nay danh mục chưa có căn thấp tầng nào, nên chốt dự án chưa làm căn thấp tầng khớp ngay; căn mang đúng dự án và khớp được khi
  danh mục có căn.
- Luật sản phẩm: SP-1 — bảng `company_work_areas` có `company_id`, ép RLS, mọi truy vấn qua `withCompany` (AC-10).
- Thay đổi `ontology/`: `ImportRun` thêm `contexts`; `CompanyWorkArea` có vòng đời thật ở phần tạo, đọc, sửa, gỡ bởi lần nạp; `PendingUnit` thêm
  phân khu và hai nguồn; `ImportContext` thêm tầm áp «nhóm dòng». Không thêm quyền mới.
- Migration 066, và 067 cho cột `import_runs.contexts` vì một migration đã commit thì không sửa (kế hoạch thi công ghi cột này ở 066; giám sát cấp số 067 ngày 22/12). Ca cách ly và ca so tên cột chạy trên cơ sở dữ liệu có cả hai tệp; trang quyết định 0092. Hàng chạm luật theo dòng nên chạy trọn `tests/db`.
- Phép đo `on1` của hồ sơ đã ký `nap-tep-khai-niem-moi` đang đòi `ImportRun` chưa có `contexts`; chính hồ sơ ấy dặn NT-D thêm
  cột này. Hàng này không chạm tệp phép đo ấy; câu ấy sửa ở một PR riêng ngay sau, vì E7 của hồ sơ cũ không xanh được trong PR có
  migration và mã (đã thử 22/12). Sửa câu ấy là đúng lời hồ sơ cũ dặn, không nới phép đo.
- Viết mã sau khi `nap-tep-co-khong-giu-chu` của dãy A vào nhánh chính, vì cùng sửa `src/modules/imports/store.ts`.

- Cho thẻ Cổng Bằng chứng: lỗi «hai lần chào mở trên một căn» do chính hàng này mở ra, bắt được ngày 22/12 trước vòng chấm. Đo ba bậc
  trên cơ sở dữ liệu: mã cũ đỏ; đã chặn nạp tệp mà chưa khoá hai cửa làm tay thì vẫn lọt; đủ khoá thì xanh. Giá: thêm tay một căn đúng
  lúc người khác nạp thì chờ tối đa 0,92 giây, so với 0,01 giây.
- **Chủ kho định ở Cổng Bằng chứng — một câu đã ký của hàng DT-5 bị đổi.** AC-6 của `du-an-cho-khop` ghi «sau khi lưu mọi căn đã tích
  mang dự án ấy». Nay, nếu một người gán dự án đúng lúc máy đang khớp chính căn ấy, căn vừa khớp xong giữ dự án cũ; các căn còn chờ
  trong cùng lần gán vẫn nhận dự án mới. Màn chỉ báo «Đã khớp 0 căn, còn chờ 0», không nói căn nào không đổi. Bấm trễ một giây trên
  bản cũ cũng ra như vậy. Hai lối: chấp nhận; hoặc mở một hàng sau cho màn nói rõ căn nào không đổi. Hàng này không sửa câu chữ ấy.
- **Chủ kho định ở Cổng Bằng chứng — bài canh đã ký của hàng DT-10 nới ở đúng một ô.** AC-2 và AC-3 của `do-dau-ra-trang-khach` ghi:
  đổi bất kỳ thông tin nội bộ nào thì phần khách nhận không đổi. Theo Hỏi-4 của hàng này, loại hình do máy bổ sung nhường loại hình
  của danh mục, nên nguồn của loại hình (`Listing.propertySubTypeSource`) quyết định khách nhận loại hình nào trong hai loại hình
  vốn công khai; chữ nguồn không ra ngoài. Bài canh vẫn đo ô ấy: mọi nguồn × tin có hay không có loại hình × danh mục có, không có,
  hay chưa có căn, ở cả năm lớp; nguồn của ô khác mà lái được phần khách nhận thì đỏ. Chữ AC của DT-10 không đổi. Chủ kho trả lời
  ngày 22/12: «Bài canh DT-10: cho một ngoại lệ» (h-20261222T103309Z-211). Còn ở Cổng Bằng chứng: chủ kho xem lại phần đã nới.
- Cho thẻ Cổng Bằng chứng: dòng có ô lỗi công thức (`#REF!`, `#N/A`…) ở cột Dự án thì căn vào danh sách chờ khớp mà không có dự án,
  người gán sau; máy không hỏi về chữ lỗi và không điền dự án của tệp vào đó (theo ST-nhap-tep-o-loi của thiết kế đã duyệt).
- Giới hạn đã biết, có từ trước hàng này: «Gắn sang căn khác» (`moveUnit`) đọc «căn đã có lần chào mở chưa» rồi mới ghi, không
  giữ khoá lượt khớp; trùng đúng lúc với một lượt nạp thì về lý vẫn có thể để hai lần chào mở trên một căn. Chưa đo. Khuyến nghị: sửa
  ở hàng sau bằng một lời gọi `holdMatches`.
- Cho thẻ Cổng Bằng chứng — hai lỗi «Hoàn tác» chạm dữ liệu, thấy ở vòng chấm 1, đã sửa trong hàng này (quyết định 0056, luật L2):
  - Hoàn tác một lần đổi dự án ở hồ sơ căn từng làm mất phân khu và nguồn; nay trả lại đủ. Căn có dự án từ trước
    khi lưu nguồn thì sau hoàn tác hiện nguồn «sàn gõ», vì trước đó chỉ người gán dự án.
  - Hoàn tác một lần nạp từng để căn đã khớp danh mục ở lại dự án sai, và nạp lại đúng dự án thì bị chặn; nay trả lại cả lần khớp.
- Chủ kho chọn ngày 22/12: «Trả về chờ khớp» (h-20261222T130520Z-213). Hoàn tác một lần nạp thì mọi căn nhận dự án từ lần nạp ấy bỏ
  dự án và lần khớp, kể cả căn còn tin đứng trên: tin khác đặt lên sau, hay tin của lần nạp đã được người sửa nên giữ lại. Tin giữ
  nguyên; dự án do người gán sau đó cũng giữ. Giá: dự án vốn đúng thì phải gán lại một lần.
- Cho thẻ Cổng Bằng chứng — lỗi «Hoàn tác» thứ ba, thấy khi đọc mã trước vòng chấm 2, đã sửa: thêm căn và chọn lại đúng dự án mà tệp đã
  cho thì hoàn tác lần nạp từng xoá luôn dự án người vừa chọn; nay dự án ấy là lời của người và ở lại.
- Cho thẻ Cổng Bằng chứng — lỗi «Hoàn tác» thứ tư, vòng chấm 2 tìm ra, do bản sửa ngày 22/12 của hàng này, đã sửa: hoàn tác một lần nạp
  từng xoá cả dự án và lần khớp mà một lần nạp khác còn hiệu lực đã cho căn ấy; nay mỗi lần nạp ghi lại căn nào nó nói thuộc dự án nào,
  và hoàn tác chỉ lấy lại điều không lần nạp còn hiệu lực nào khác nói.
- Cho thẻ Cổng Bằng chứng — đóng cả lớp lỗi «Hoàn tác» (quyết định 0056, luật L3): sau hoàn tác một lần nạp, dự án, phân khu, nguồn
  và lần khớp của mỗi căn bằng trạng thái nếu lần nạp ấy chưa từng chạy, còn lần nạp khác và việc người làm vẫn giữ. Bài kiểm chạy 170
  chuỗi việc qua cửa thật, so với chạy lại chuỗi ấy bỏ lần nạp đã hoàn tác. Ngoại lệ, đều không mất gì:
  - Tin người đã sửa thì ở lại trên căn, nên căn ở lại; lần nạp ấy coi như không nói gì về dự án.
  - Tin mà lần nạp đặt thẳng lên căn danh mục thì ở nguyên căn ấy.
- Giới hạn đã biết: người đổi dự án ở hồ sơ, rồi lần nạp bị hoàn tác, rồi người ấy bấm «Hoàn tác» trên lần đổi của mình thì dự án cũ của
  lần nạp quay lại, nguồn ghi «Máy bổ sung». Không mất gì; sửa lại ở hồ sơ được.
- Giới hạn đã biết: người đổi căn sang dự án khác rồi đổi về đúng dự án cũ, sau đó một lần nạp bị hoàn tác, thì phân khu mà một lần nạp
  còn hiệu lực nói cho dự án ấy có thể hiện lại. Không mất gì; đổi ở hồ sơ được.
- Giới hạn đã biết: căn đang chờ vì căn danh mục có lần chào mở thì không tự khớp ngay khi hoàn tác làm lần chào ấy mất đi; nút khớp hoặc
  lần nạp kế tiếp sẽ khớp, như khi một lần chào đóng lại.
- Lần nạp có từ trước hàng này không ghi lời của nó. Hoàn tác không coi đó là «không ai nói»: dự án của căn giữ nguyên.
- Luật `pending-unit-matches-once` của `PendingUnit` ở `ontology/` thêm một câu về hoàn tác lần nạp.

- **Chữ của chủ kho ngày 23/12** ở thẻ `loi-ra-vong-4.html` (h-20261222T225925Z-219): «Lối ra NT-D vòng 4: 1 ; dự án lần trước: c».
  AC-3 và AC-6 mang câu mới của thẻ ấy. Chủ kho cũng nhận hành vi mới khi sàn đang bận:
  - Ai nạp tệp hay hoàn tác lúc sàn có lần nạp khác chạy thì đợi tối đa 60 giây, rồi màn nói sàn đang bận; bấm tiếp thì đi từ đúng bước ấy.
  - Ai thêm căn, gán dự án, khớp căn hay đổi dự án trong hồ sơ thì đợi tối đa khoảng 40 giây rồi được báo; không ghi gì. Trong lúc đợi,
    chỗ bấm nói «Đang lưu…» hay «Đang khớp…» và không nhận bấm lần hai.
- **Vá sau thẻ ấy, 23/12:** chuyển một tin sang căn khác đúng lúc có lượt khớp thì căn ấy thành hai lần chào mở (máy MacBook tìm ra khi đọc
  mã, dựng lại được 4/4 cảnh). Cửa chuyển tin nay đợi như các cửa trên, nên người bấm cũng có thể được báo bận. Nút «Hoàn tác» và «Thử lại»
  nói «Đang hoàn tác…» và không nhận bấm lần hai. Không câu tiêu chí nào đổi: AC-5 đã đòi một căn một lần chào mở.
- Giới hạn đã biết, chủ kho đã đọc ở thẻ ấy:
  - Tiêu đề cột giá có từ máy chưa biết thì mỗi tệp hỏi đơn vị một lần, kể cả vài tiêu đề đã ghi đủ đơn vị như «Giá (ĐVT: tỷ)».
  - Người chọn nhầm cột thuế, phí có chữ «gồm», «chưa», «đã» làm cột giá thì ô 2 thành 2 tỷ mà không hỏi; bản đang chạy hỏi ở ca này.
  - Số trần từ một triệu trở lên đọc là đồng, kể cả dưới «$» hay «nghìn đồng»; bản đang chạy cũng vậy.
  - Mở một tệp khoảng 5.000 dòng thì khoảng một nửa số lượt bấm của năm người cùng sàn có thể bị báo bận. Các hạn chờ là tạm, chốt sau khi đo
    trên bản thử.

- Known limits — chọn ở Cổng Bằng chứng 2026-12-23:
  - Ngoài-1: Sửa bộ kiểm cách ly giữa các sàn thì phép E11 không tự bị coi là cũ; người sửa phải tự chạy lại.
  - Ngoài-2: Bảy phép kiểm còn xếp hàng chờ chung một cơ sở dữ liệu, nên chạy cả bộ có thể hết giờ và phải chạy lại riêng.
  - Ngoài-3: Bản mô tả nghiệp vụ về đơn vị giá còn theo cách đọc cũ, chưa ghi luật «một từ lạ thì hỏi».
  - Ngoài-5: Hai người cùng bấm khớp căn thì người bấm sau có thể thấy sai số căn còn chờ; tải lại là đúng.
  - Ngoài-6: Chưa có bài kiểm chứng minh các cửa đổi dự án, chuyển tin, gán dự án không ghi gì khi báo sàn bận.
  - Ngoài-7: Bài kiểm giá lạ chỉ thấy ô trống, chưa kiểm việc máy có hỏi người.
  - Ngoài-8: Bốn trên mười hai cảnh «chuyển tin đúng lúc có người nạp tệp» chưa có bài kiểm.
  - Ngoài-10: Lệnh cho căn chờ thôi dùng khi hoàn tác còn nằm ở phần nạp tệp, chưa ở phần giữ căn chờ.
  - Ngoài-11: Bản mô tả nghiệp vụ chưa ghi rằng hoàn tác có thể cho thôi dùng cả căn do lần nạp đã hoàn tác trước đó tạo ra.
  - Ngoài-12: Bản mô tả nghiệp vụ chưa chỉ tới chỗ trong mã quyết định dự án của căn sau hoàn tác.
  - Ngoài-14: Bài kiểm hoàn tác theo chuỗi có bốn trường hợp bỏ qua khác biệt mà không đếm.
  - Ngoài-15: Bài kiểm hoàn tác theo chuỗi tra lại danh mục trước khi so, nên không thấy một lần khớp bị mất; chỉ có bài riêng canh việc ấy.
  - Ngoài-17: Cảnh mã căn nói một dự án, tên trang nói dự án khác chưa có bài kiểm.
  - Nút «Tiếp»: tệp 1.515 dòng chờ khoảng 1,85 giây, bản trước hàng này chưa tới 0,1 giây; đo trên bản thử rồi mới quyết có sửa.
- Known limits — chủ kho chọn 2026-12-23 sau khi ghép với DT-9 («Gộp, ghi hạn chế»):
  - Căn thấp tầng do lần nạp tạo ra mang đúng dự án nhưng chưa tự khớp danh mục ngay; bấm nút khớp ở «Căn chờ khớp», hoặc lần nạp sau
    có mã ấy, thì khớp, và kết quả giống như khớp từ đầu. Căn hộ cao tầng gắn thẳng vào căn danh mục khi nạp. Một hàng riêng
    làm việc tự khớp, xong trước khi nạp danh mục thấp tầng.
  - Phân khu của danh mục chỉ hiện khi sàn đã có ít nhất một căn khớp trong toà ấy.
  - Số trên nút «Tiếp» ở bước Ghép cột chỉ đếm câu hỏi về giá trị, không đếm câu của khối máy bổ sung.
- Giới hạn đo thêm 2026-12-23, sau lời chọn trên; giám sát yêu cầu ghi, chủ kho chưa được hỏi riêng:
  - Căn chờ chưa khớp, do chính lần nạp tạo ra và không còn tin nào, thì hoàn tác lần nạp rút cả căn, kể cả khi người đã gán dự án cho nó.
    Nhánh chính trước hàng này cũng làm vậy.
  - Căn chờ mang tên gọi riêng đã khớp danh mục trong dự án tệp nói, rồi người thêm tin bằng mã danh mục kèm đúng dự án ấy: tin mới gắn thẳng vào
    căn danh mục, căn chờ không được ghi là lời của người, nên hoàn tác lần nạp gỡ dự án, phân khu và khớp của căn chờ. Tin vừa thêm giữ nguyên.
    Đã tái hiện trên Postgres; DT-6 đóng đường này.

### Bài cũ đổi

| Tệp | Câu so cũ | Câu so mới | Vì sao |
| --- | --- | --- | --- |
| `tests/db/nhap-excel.db.test.ts` | bảng lần nhập có 20 cột | 21 cột, tên cột vẫn so khớp từng tên với ontology | thêm cột `contexts` |
| `tests/nap-tep-ai-man.test.tsx` | lời gọi gợi ý bằng nguyên lời gọi xem trước | bằng lời gọi xem trước trừ `about`; thêm hai câu: lời xem trước có `about`, lời gợi ý không có; ba khoá được gửi vẫn đòi đúng | chỉ lời xem trước mang bối cảnh (AC-9). Hồ sơ đã ký `nap-tep-ai-de-xuat` đo cả `src/modules/imports/**` nên bằng chứng của nó cũ đi vì mã của hàng này; nó vào lượt ghim của NT-D |
| `tests/db/bang-quyen.db.test.ts` | bảng quyền có 580 ô ở cơ sở dữ liệu | 600 ô: thêm 20 ô của bảng `company_work_areas` (5 cửa × 4 vai); mọi ô cũ giữ nguyên | bảng mới phải có đủ ô quyền |
| `tests/db/bang-quyen.db.test.ts` | vai ứng dụng gọi được 32 hàm | 34 hàm: thêm hai hàm chỉ đọc hỏi căn nào đang có lần chào mở (067), khai ở ontology; mọi hàm cũ giữ nguyên | lớp chặn hai lần chào trên một căn |
| `tests/nhap-excel-ontology.test.ts` | bảng lần nhập có 20 cột | 21 cột, tên từng cột vẫn so khớp với ontology | thêm cột `contexts` (067) |
| `tests/db/lich-su-muc-thue-phi.db.test.ts` | không có dòng cũ nào đổi | thêm tên hai cột `stories`, `stories_source`, đòi rỗng ở mọi tin cũ | bài đòi gọi tên từng cột mới của `listings`; hàng DT-8 đã làm cùng cách (34155a73f) |
| `tests/db/xoa-du-lieu-khong-sot.db.test.ts` | không có dòng cũ nào đổi | thêm `company_work_areas` vào danh sách bảng phải quét | bảng mới có `company_id` |
| `tests/nhap-excel-luu.test.ts` | không có dòng cũ nào đổi | thêm một câu trả lời rỗng cho câu xin khoá, và hai câu so: khoá đứng trước lần ghi đầu tiên của một lượt gỡ | cơ sở dữ liệu giả của ca trả lời theo thứ tự câu hỏi, nay có thêm câu xin khoá |
| `tests/db/du-an-cho-khop.db.test.ts` | giữa lúc máy đang khớp căn, một người gán căn ấy sang dự án khác qua cửa gán thì lời gán thắng | **hành vi đã ký bị đổi:** cửa gán nay đợi lượt khớp, nên lời gán không đổi căn vừa khớp. Ca ghi thẳng vào cơ sở dữ liệu thay cho gọi cửa; mọi câu so giữ nguyên. Việc đợi có ca riêng ở `tests/db/nap-tep-boi-canh.db.test.ts` (E6) | mỗi lúc một sàn chỉ một lượt khớp, mà gán vào dự án của danh mục cũng là một lượt khớp |
| `tests/e2e-db/nhap-excel.spec.ts` | sau khi bấm «Tiếp», chờ thấy tên bước ở đâu đó trên màn | chờ đúng thẻ của bước ấy được chọn: chặt hơn, không đổi đáp án nào | tên bước luôn có trên màn, nên bài cũ không chờ gì; chủ kho đọc ở thẻ «Lối ra» ngày 23/12 |
| `tests/support/customer-output.ts` | mọi thông tin nội bộ của tin và của căn: đổi giá trị thì phần khách nhận y nguyên | **bài đã ký bị nới ở một ô, chủ kho cho phép 22/12:** nguồn của loại hình được chọn giữa loại hình của tin và của danh mục, không được đổi gì khác; mọi ô còn lại đo như cũ. Không ca cũ nào bị bớt; thêm 35 ca ở `tests/do-dau-ra-trang-khach.test.ts` | Hỏi-4: loại hình do máy bổ sung nhường danh mục |
| `tests/lop-rieng-ontology.test.ts` | bộ đọc migration chỉ thấy cột đầu của mỗi lệnh `alter table` | thấy mọi cột của một lệnh, ở cả hai hàng rào; thêm hai ca phá | 066 thêm ba cột trong một lệnh; bài đọc nhiều hơn, không nới |
