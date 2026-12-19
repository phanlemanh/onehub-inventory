---
schema_version: 1
feature: Bài kiểm canh dữ liệu gửi cho AI khi nạp tệp đỏ khi luật bị làm hỏng; hai luật gửi dữ liệu có trong ontology; hoàn tác một lần nhập lớn chạy thời gian tăng đều theo số căn chờ
slug: nap-tep-ai-siet-bai-canh
risk_tier: T3
surfaces: [backend, tests, ontology]
screens: []
status: signed-off
approved_by: Phan Le Manh
approved_at: 2026-12-19
design_doc: docs/superpowers/specs/2026-12-18-nap-tep-ai-siet-bai-canh-design.md
owner: phanlemanh@gmail.com
---

# Acceptance Contract: nap-tep-ai-siet-bai-canh

> Đọc trên `origin/main` `9e3f87bca` (NT-E và NT-K đã gộp). Số «hôm nay» lấy từ ba nguồn đã ghi:
> `_acceptance/nap-tep-ai-de-xuat/evidence/muc-con-mo-r13.txt` (nhóm A), sổ NT-E dòng 131–144, bảng đo hoàn tác 16/12 của
> dãy làm NT-G (`docs/tri-thuc/raw/2026-12-17-viec-phat-sinh-cong-bang-chung/loi-chu-kho-va-muc-con-mo.md` mục 4). KC6 đo lại
> ngày 18/12 (mục «Đo lại hôm nay» cuối tệp).

## Context

Hàng lộ trình NT-K2 (đợt `phat-sinh-1612`, mã KC1–KC12; mốc Ra mắt 21/12). Cổng Đáng: «Build cả sáu» (17/12) và «NT-K2: build» (18/12),
ghi ở `opportunity.md` và sổ của hồ sơ này. Đứng trên NT-E và NT-K, cả hai đã gộp.

Lời ký Cổng Bằng chứng của NT-E (16/12, sổ NT-E dòng 144) gửi sang đây: «Ngoài-1: mở hợp đồng mới; Ngoài-4: mở hợp đồng mới;
Ngoài-6: mở hợp đồng mới; bài kiểm cũ: làm cùng NT-K trước khi bật AI». Cái giá chủ kho đã nhận nếu làm muộn: «một lần sửa
mã sau này có thể làm hỏng luật gửi mà bài kiểm vẫn xanh». Hoàn tác (KC12) là lỗi có sẵn trên main, G chốt chữa trước 21/12.

Hàng gói hai kết quả rời (bài canh dữ liệu gửi AI, tốc độ hoàn tác) đúng như bảng chủ kho duyệt 17/12. Không có màn.

Điều đọc mã cho thấy, khác hoặc chi tiết hơn lộ trình:

1. **KC6 còn nguyên trên main.** Đo ngày 18/12: `redactCell("Ghi chú / Note")` và `headerToSend("Ghi chú / Note")` cùng ra
   «Ghi chú / [Tên]»; «Ghi chú/Note», «Ghi chú - Note» cũng vậy. Gốc: luật kính ngữ đọc «chú» là kính ngữ và chữ hoa sau nó
   là tên (`redact.ts`, `AFTER_HONORIFIC`). Sửa KC6 là **đổi cái gì rời máy** (che ít đi), không chỉ siết bài.
2. **Ma trận chọn cột thiếu đúng ba kết cục:** `ColumnWhy` (`mark.ts:56`) có 20 giá trị; bài «columns sent»
   (`tests/nap-tep-ai-de-xuat.test.ts:484`) liệt tay 7 gửi + 10 không gửi, thiếu `same-target`, `no-unit-column`,
   `field-refused`. Danh sách viết tay nên kết cục thứ 21 thêm sau cũng lọt.
3. **KC7 không sửa ở hồ sơ NT-E đã ký** (G, 18/12): hồ sơ này có phép đo bảng quyền riêng (AC-8). `paths` của E4/E10/E11/E12 (NT-E) đã có
   `src/modules/identity/**`, `ontology/actions.yaml`, `ontology/roles.yaml`; còn thiếu chỗ quyền được quyết ở cơ sở dữ liệu
   (chính sách RLS và hàm quyền trong `db/migrations/*.sql`) và cửa của các module khác mà bảng quyền gọi
   (`tests/db/bang-quyen-api.db.test.ts` dựng handler của identity, listings…).
4. **Hoàn tác chậm vì mỗi căn chờ một câu**: vòng `for (const p of l.pendingUnits)` của `undoImport`
   (`store.ts:749`) so `id::text = $1` và `pending_unit_id::text = $1` — ép kiểu nên không dùng được chỉ mục, mỗi câu quét mọi
   căn chờ của sàn, luật theo dòng hỏi lại từng dòng. Bảng đo 16/12: 400 → 18,0 giây; 800 → 65,5; 1.600 → 287,8 (hạn 300).
   Chỉ mục sẵn có `listing_pending_units_one_open (company_id, pending_unit_id) where open` không phủ câu «không còn tin nào»
   (không lọc `open`). Cách chữa gợi ý (chưa thử): một câu cho cả danh sách, `id = any($1::uuid[])`, chống-nối một lần.

## Criteria

Mọi tiêu chí về bài kiểm có chung một luật đo (bat_khi): **mỗi bài được siết có một lần phá thử** — làm hỏng đúng thứ nó canh
thì bài đỏ và thông báo lỗi gọi tên chỗ hỏng. Lần phá thử là mã của bài (chạy được trong `make test`), không phải lời kể.

- AC-1 (KC1, KC4): Given luật che nhận 16 họ (`VIET_SURNAMES`) và dạng không dấu của chúng, When bài thử luật che chạy, Then
  mỗi họ trong 16 họ, ở ba cách gõ (hoa đầu, hoa cả, không dấu) và đứng sau mọi kính ngữ, đều bị che; và bài che tên xét cả
  hai vế: có dấu «[Tên]» **và** không còn chữ gốc nào của tên trong chuỗi gửi đi (so theo `fold`, từng từ của tên).
  Phá thử: bỏ một họ khỏi danh sách → bài đỏ gọi tên họ ấy; cho luật trả «[Tên] Mẫu» (giữ lại một từ của tên) → bài đỏ
  «original word survived».
- AC-2 (KC2, KC3): Given một số điện thoại hay số tài khoản viết thành các nhóm, When bài về dấu ngăn chạy, Then bài đòi
  dấu che đúng loại («[SĐT]» hay «[STK]») ở mọi ca, có đối chứng dương (cùng nhóm số không phải số người, ví dụ diện tích
  «75,5», mã căn «A-12-05», đi ra nguyên chữ), và thử **mọi** dấu ngăn luật nhận ở **mỗi** khe giữa hai nhóm; giá trị của chữ
  số lạ (chữ số Unicode ngoài 0–9) lấy từ nguồn độc lập với bảng của luật (`Number()` hay `Intl`/`\p{Nd}` của bộ máy, không
  đọc `unicode-numerals.ts`). Phá thử: bỏ một dấu khỏi bảng dấu ngăn → bài đỏ gọi tên dấu và khe; làm lệch một chữ số trong
  bảng của luật → bài đỏ gọi tên chữ số ấy (bài cũ xanh vì cùng đọc bảng sai).
- AC-3 (KC5, KC6): Given mọi tên cột mà bộ tệp thử (`tests/fixtures/nhap-excel/**` cùng 55 tệp của NT-E) gửi đi trong lời
  gọi, When bài về tên cột chạy, Then tên nào không chứa dữ liệu người đi ra nguyên chữ — bài chạy trên **toàn bộ** tên cột
  bộ tệp gửi (hôm nay 227 tên, bài chỉ chạy 29), danh sách tên lấy bằng cách dựng lời gọi thật, không chép tay; «Ghi chú /
  Note», «Ghi chú/Note», «Ghi chú - Note» đi ra nguyên chữ ở tên cột; chỗ sửa áp [theo Hỏi-3; khuyến nghị: chỉ tên cột,
  `headerToSend`], nên luật che ô (`redactCell`) giữ nguyên; mọi ca của bộ 245 tên người vẫn bị che như trước ở cả tên cột lẫn
  ô, và mọi tên riêng trùng một từ của từ điển tiêu đề («Nam», «Đông», «Mai»…) đứng sau mọi kính ngữ vẫn bị che ở ô. Bản chép
  «trước khi sửa» sinh bằng `redactCell` và `headerToSend` của commit gốc nhánh, không viết tay. [Hỏi-2] Phá thử: bài trên mã
  hôm nay đỏ ở «Ghi chú / Note» ('masked a header word'); che thêm một từ thường (ví dụ «Note») → bài đỏ; cho ngoại lệ chạy cả
  ở ô → bài đỏ gọi tên «chú Nam».
- AC-4 (KC9): Given 20 kết cục của ba tầng đoán (`ColumnWhy`), When bài «columns sent» chạy, Then mỗi kết cục có đúng một
  lời đáp gửi hay không gửi, khai trong một bảng kiểu `Record<ColumnWhy, "sent" | "kept">` để thêm kết cục thứ 21 mà không
  khai là lỗi kiểu; bài chạy cả 20 qua `columnsToAsk` thật, có ca `same-target`, `no-unit-column`, `field-refused`. Phá
  thử: đổi một kết cục «kept» thành gửi trong `columnsToAsk` → bài đỏ gọi tên kết cục; xoá một dòng của bảng → `tsc` đỏ.
- AC-5 (KC10, KC7): Given danh sách từ được gửi nguyên chữ (`WORD_GROUPS`, `HEADER_PHRASES`, `NUMBER_FIELD_WORDS` của
  `known-words.ts`), When bài về nguồn của từ chạy, Then mọi từ, kể cả từ của trường số, có nguồn ngoài chính danh sách ấy
  (nhãn trong `ontology/labels.yaml`, tên khái niệm trong ontology, hay một dòng lý do viết tay trong bài), và bộ đọc độc lập
  của bộ kiểm rò rỉ không lấy `NUMBER_FIELD_WORDS` làm chuẩn. Phá thử: thêm một từ không nguồn («Hoa», một tên đệm) vào
  `NUMBER_FIELD_WORDS` → bài đỏ gọi tên từ.
- AC-6 (KC8): Given hai luật NT-E viết trong mã («cái gì được rời máy để gửi cho AI», «khi nào một cột số có tên được coi là
  giá hay diện tích»), When người đọc `ontology/entities/ImportRun.yaml`, Then hai luật có ở mục `rules`, mỗi luật có `id`,
  câu mô tả nói đúng điều mã làm, `implemented_in` trỏ đúng tệp (luật gửi: `src/modules/imports/send-rule.ts`, `redact.ts`; luật cột số:
  `src/modules/imports/guess.ts`, chỗ đọc tên cột nói giá hay diện tích), và `make ontology` xanh. Đo: bài đọc YAML so `implemented_in` với tệp có thật và có tên hàm
  khai; phá thử: đổi `implemented_in` sang tệp không có → `make ontology` hay bài đỏ. Đổi điều nghiệp vụ được ghi: nêu ở mô tả
  PR.
- AC-7 (KC12) (cross-layer): Given một lần nhập tạo N căn chờ (N = 400, 800, 1.600; mọi mã ngoài danh mục), When người
  hoàn tác qua cửa `/api/v1/imports` thật, vai không sở hữu bảng, Then hoàn tác N = 1.600 xong dưới ngưỡng [Hỏi-1], thời gian
  tăng đều theo N (tỉ số t(1.600)/t(400) dưới ngưỡng [Hỏi-1]; tăng theo bình phương cho tỉ số 16, hôm nay 16,0), và kết quả
  hoàn tác **không đổi** so với hôm nay: cùng `removed`, `kept`, `keptCodes`, `retired`, cùng dòng `company_pending_units` bị
  đặt `retired_at` (căn chờ còn tin khác của lần nhập khác, căn chờ đã khớp danh mục `unit_key is not null` vẫn giữ); bộ
  kiểm rò rỉ (NT-E E2) và bộ kiểm cách ly vẫn xanh. Hai công ty: công ty B có căn chờ cùng mã và tin đang mở; hoàn tác ở A
  để nguyên mọi dòng của B và cho kết quả của A giống hệt bản chụp.
- AC-8 (KC7) (cross-layer): Given bảng quyền của Nạp tệp gọi AI (Đầu chủ và Trưởng nhóm được hỏi AI, Đầu khách và Quản trị
  sàn bị từ chối) chạy qua cửa `/api/v1/imports` thật, When phép đo bảng quyền của hồ sơ này chạy, Then nó chạy bảng quyền
  ấy trên Postgres của dãy dưới vai không sở hữu bảng, và `paths` của nó kể **mọi** tệp quyết định quyền mà bảng chạy qua:
  cửa và luật của `src/modules/identity/**`, `ontology/actions.yaml`, `ontology/roles.yaml`, các tệp `db/migrations/*.sql`
  khai chính sách hàng hay hàm quyền mà bảng chạm, và cửa của module khác mà `tests/db/bang-quyen-api.db.test.ts` dựng. Danh
  sách tệp quyền lấy bằng máy (đọc các tệp ấy), không chép tay; hồ sơ NT-E giữ nguyên như đã ký. Phá thử: bỏ một tệp quyền
  khỏi `paths` của eval → bài kiểm `paths` đỏ gọi tên tệp; đổi một vai được phép thành bị từ chối trong bảng → bảng đỏ.

## Vai × Màn

Hàng này không có màn, không đổi vai nào vào màn nào.

## Coverage

- Trục họ của tên: 16 họ × 3 cách gõ × mọi kính ngữ × đứng một mình / trong câu → AC-1.
- Trục số: điện thoại / tài khoản / đối chứng dương × mọi dấu ngăn × mọi khe × chữ số ASCII / chữ số lạ → AC-2.
- Trục tên cột: tên của bộ tệp thử (đủ, dựng từ lời gọi thật) · tên có «chú/cô/anh…» theo sau là từ thường · tên người → AC-3.
- Trục kết cục ba tầng: 20 `ColumnWhy` → AC-4.
- Trục nguồn của từ: nhóm từ · cụm tiêu đề · từ trường số · từ không nguồn → AC-5.
- Trục tệp quyền: tệp trong `paths` · tệp quyết định quyền ngoài `paths` → AC-8.
- Trục cỡ hoàn tác: 400 · 800 · 1.600 căn chờ × căn chờ trơn · căn chờ còn tin khác · căn chờ đã khớp danh mục → AC-7.
- Trục lớp: hàm thuần · YAML ontology · Postgres qua cửa API → mọi AC.

## Đường đo

| Thước | Hôm nay | Ngưỡng đề xuất | Số từ | Bảo đảm bởi |
| --- | --- | --- | --- | --- |
| Họ được bài luật che thử | 2 / 16 | 16 / 16 | E1 | AC-1 |
| Tên cột của bộ tệp thử bài «giữ nguyên chữ» chạy | 29 / 227 | 227 / 227 (đủ, dựng từ lời gọi) | E3 | AC-3 |
| «Ghi chú / Note» gửi đi | «Ghi chú / [Tên]» | nguyên chữ | E3 | AC-3 |
| Kết cục ba tầng có trong ma trận | 17 / 20 | 20 / 20, khai bằng kiểu | E4 | AC-4 |
| Bài siết có lần phá thử đỏ | 0 / 7 | 7 / 7 | E1–E6, E8 | AC-1…AC-6, AC-8 |
| Tệp quyết định quyền trong `paths` của phép đo bảng quyền | thiếu tệp `db/` và cửa module khác | đủ, dựng bằng máy | E8 | AC-8 |
| Hoàn tác 1.600 căn chờ | 287,8 giây | [Hỏi-1; đề xuất ≤ 15 giây trên Postgres của dãy] | E7 | AC-7 |
| t(1.600) / t(400) | 16,0 | [Hỏi-1; đề xuất ≤ 6] | E7 | AC-7 |
| Kết quả hoàn tác khác hôm nay | — | 0 khác | E7 (so với bản chụp mã cũ) | AC-7 |
| Dòng của công ty khác đổi sau hoàn tác | — | 0 | E7 (ca hai công ty) | AC-7 |
| Bộ kiểm rò rỉ (NT-E E2) và bộ kiểm cách ly | xanh | xanh | E9 | AC-7, AC-3 |

## Phép đo dự kiến (tên định đặt; `rang/chay.sh` của hồ sơ chạy)

| Đo | Tiêu chí | Lệnh / tệp | Đỏ khi |
| --- | --- | --- | --- |
| E1 | AC-1 | `tests/nap-tep-ai-de-xuat.test.ts` (khối «redaction») + `tests/nap-tep-ai-siet-bai.test.ts` (phá thử) | thiếu họ; chữ gốc còn |
| E2 | AC-2 | như E1, khối số | thiếu dấu ở một khe; bảng chữ số lệch |
| E3 | AC-3 | `tests/nap-tep-ai-cho-qua.test.ts` (b5) dựng tên từ lời gọi thật trên bộ tệp | tên thường bị che; «Ghi chú / Note» |
| E4 | AC-4 | `tests/nap-tep-ai-de-xuat.test.ts` «columns sent» + `make typecheck` | kết cục không khai hay đáp sai |
| E5 | AC-5 | `tests/nap-tep-ai-cho-qua.test.ts` «where the words come from», `tests/nap-tep-ai-ro-ri.test.ts` (c) | từ không nguồn |
| E6 | AC-6 | `make ontology` + bài đọc `ImportRun.yaml` | thiếu luật; `implemented_in` sai |
| E7 | AC-7 | `tests/db/hoan-tac-lan-nhap-lon.db.test.ts` (backend-effect, Postgres của dãy, chạy trên máy phụ) | quá ngưỡng; tỉ số; kết quả khác bản chụp |
| E9 | AC-7, AC-3 | bộ kiểm rò rỉ của NT-E (`tests/nap-tep-ai-ro-ri.test.ts`) + bộ kiểm cách ly (`db/scripts/cach-ly.sh` trên Postgres của dãy) | lọt chuỗi gieo; dòng của sàn khác đọc được |
| E8 | AC-8 | `tests/db/nap-tep-ai-de-xuat.db.test.ts` (khối quyền) + `tests/nap-tep-ai-siet-bai.test.ts` (bài `paths`) | tệp quyền ngoài `paths`; vai sai |

E7 dựng lại từ bài đo 16/12: `ntg-do-tep-lon.db.test.ts.txt` ở thư mục ghi chú của dãy NT-G
(`side-session-notes/local_bdb5188c-…/`), lệnh `DO_CA=hoan-tac DO_DONG=1600 …`. Bài mới in bảng ba cỡ và assert ngưỡng; bản
chụp «kết quả hôm nay» lấy bằng chạy cùng bài trên mã trước khi sửa (ca nhỏ, có căn chờ còn tin khác và căn chờ đã khớp).
E7 nặng (khoảng 6 phút trên mã cũ): chạy trên M6-01 hay mini theo luật 34/42, không trên Studio khi dãy khác giữ s4.

## Out of scope

- Giá chín chữ số và ngày kèm giờ bị che như số tài khoản (nhóm B của `muc-con-mo-r13.txt`): chủ kho ký «giá bị che: mở
  việc riêng sau đợt».
- Nhóm C của `muc-con-mo-r13.txt` (chú thích «½», bộ sinh bảng chữ số, số trần độ dài số điện thoại, bài giữ chỗ dòng, src/ai
  khai lại năm kiểu trường riêng, lời dặn AI bằng tiếng Việt, lỗi lập trình trong rào im lặng).
- Ngoài-3, Ngoài-5, Ngoài-7, Ngoài-8 của NT-E (đã ghi Known limits).
- Tra mã theo tập khi xem trước (việc thứ hai trong ghi chú NT-G 16/12): không trong bảng mười việc.
- Đổi ngưỡng cấu hình, đổi trần 20 trường (NT-K đã làm), bật AI cho công ty khách.
- Nghĩa của giá trị (NT-J), tách ô nhiều nghĩa (NT-C3).

## Notes

- **KC11 bỏ khỏi hàng** (G, 18/12): không sửa `_acceptance/nap-tep-ai-de-xuat/rang/chay.sh` của hồ sơ NT-E đã ký; câu
  chú thích sai nghĩa ở dòng 6 giữ nguyên. Không cần phép đo nào cho nó.
- KC6 đổi luật che nên đổi lời gọi AI: E6 của NT-E (đo AI thật) có thể bị kit đánh cũ qua `paths`. Xem Hỏi-2 (`_acceptance/nap-tep-ai-siet-bai-canh/decisions.jsonl`).
- Migration: dự kiến **không**. Câu sửa dùng chỉ mục khoá chính `company_pending_units.id` và chống-nối một lần trên
  `listing_pending_units`. Nếu đo cho thấy cần chỉ mục `listing_pending_units (pending_unit_id)` không lọc `open`, xin số
  migration ở G (đừng tự lấy: 054, 056, 057, 058 đã giữ).
- Hạng **T3** (giữ như lộ trình). Lý do: (1) đổi luật che — ranh giới dữ liệu người rời máy tới nhà cung cấp AI (bất biến 3
  về dữ liệu nội bộ, AGENTS «AI trong sản phẩm»); (2) ghi hai luật nghiệp vụ vào ontology — đổi điều nghiệp vụ được ghi; (3) sửa
  câu ghi dưới luật theo dòng trên đường hoàn tác (bất biến 1, cách ly). T3 thêm Cổng 1.5 duyệt kế hoạch. Không có lý do hạ:
  T2 chỉ hợp nếu bỏ KC6 và KC12 ra khỏi hàng.
- Thứ tự gộp (G, 18/12): NT-K2 gộp trước hàng `nap-tep-so-dien-thoai-trong-o` của dãy L (trùng `redact.ts`, `store.ts`,
  `ImportRun.yaml`); hàng ấy gộp `main` sau và chạy lại phép đo của nó.
- Known limits — chọn ở Cổng Bằng chứng 2026-12-19:
  - Ngoài-1: danh sách tệp theo dõi của vài phép đo (E3, E5, E6, E7, E9) thiếu tệp chúng đọc, nên một lần sửa sau chạm tệp ấy có thể không làm phép đo chạy lại.
  - Ngoài-2: bài «từ thường của tiêu đề không phải tên người» chưa có đối chứng dương, nên nếu danh sách tên của nó rỗng thì bài vẫn xanh mà không đo gì.
  - AC-3 (trong hợp đồng): ma trận E3 thử 13 trong 18 kính ngữ luật che nhận; tên đứng sau «Mr / Ms / Mrs / a. / c.» trong tên cột lẫn ô chưa có phép đo riêng.

## Đo lại hôm nay (18/12, mã `ee851b8d6` — `redact.ts`, `send-rule.ts` giống `fa13846af`)

```
"Ghi chú / Note" → cell "Ghi chú / [Tên]"  → header "Ghi chú / [Tên]"
"Ghi chú/Note"   → cell "Ghi chú/[Tên]"    → header "Ghi chú/[Tên]"
"Ghi chú - Note" → cell "Ghi chú - [Tên]"  → header "Ghi chú - [Tên]"
"Ghi chú"        → nguyên chữ
```
