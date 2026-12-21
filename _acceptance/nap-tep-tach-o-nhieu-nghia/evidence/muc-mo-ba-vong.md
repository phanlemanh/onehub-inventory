# Mục mở qua ba vòng chấm — nap-tep-tach-o-nhieu-nghia

Lượt chấm vòng 3 chạy với `--no-carry`, nên báo cáo vòng 3 không mang mục của vòng 1 và vòng 2. Bảng này dựng lại từ
`review-findings.md` của cả ba vòng: vòng 1 ở `cec15d9af`, vòng 2 ở `f83094437`, vòng 3 ở commit hồ sơ vòng 3. Mỗi
mục ghi trạng thái ở đỉnh chấm vòng 3 `6b91088ef`.

Mục đứng đầu là mục nặng theo luật 47 (mất dữ liệu): thẻ ghi khuyến nghị «sửa» bên cạnh, ô quyết để `___` (NT-C3 không phải hàng DT; G 21/12 ~10:5xZ).

## Mục nặng — mất chữ

| Mã | Mục | Vòng | Trạng thái | Khuyến nghị |
| --- | --- | --- | --- | --- |
| Ngoài-A | Trường mới có/không chỉ đọc chữ đầu (`readYesNo`, `src/modules/imports/guess.ts:63`): «Có, chủ k nghe máy» ghi `true`, phần sau mất | sweep A, vòng 2 | mở; có từ trước NT-C3 (`2822af696`) | sửa — có thể là hợp đồng mới thay vì một lượt của NT-C3 |
| r3-t3 | Ô trạng thái bị thay bằng «status-needs» hay trả lời của dòng thì mất phần tách: chữ ghi chú và chữ báo bán của ô không tới đâu; bản xem trước khác lô cuối (`src/modules/imports/table.ts:424`) | 3, trong hợp đồng AC-2 | mở | sửa |

## Trong hợp đồng, còn mở sau vòng 3

| Mã | Mục | Vòng | Ghi chú |
| --- | --- | --- | --- |
| r3-t5 | L2 bản sao bị che: phép đo âm tính không có đối chứng dương (`tests/nhap-tep-tach-o-du-lieu-nguoi.test.ts:51`), cao | 1 (ngoài hợp đồng) → 3 (trong hợp đồng AC-1) | **lặp**: vòng 1 đã nêu cùng hình |
| r3-t6 | E1 khai quét bảng nhưng vài trục chỉ có ca điểm (`tests/nhap-tep-tach-o.test.ts:505`) | 3, AC-1 | |
| r3-t7 | E6 dựng tin bằng tay theo hình của bên đọc (`tests/chep-cho-khach-luat-an.test.ts:287`) | 2 (ngoài hợp đồng) → 3 (trong hợp đồng AC-6) | **lặp** |
| r3-t8 | E5 chỉ kiểm id tin đã sửa còn đó, không kiểm tin không đổi (`tests/db/nhap-tep-tach-o.db.test.ts:923`) | 3, AC-5 | |

## Ngoài hợp đồng, vòng 3

| Mã | Mục | Đề xuất của người chấm (nguyên văn) |
| --- | --- | --- |
| r3-t1 | Đề xuất bán hiện dòng trạng thái rỗng cho dòng chỉ khác qua cột lý do (`src/modules/imports/ui/value-questions.tsx:170`) | known-limits |
| r3-t4 | Hộp đề xuất gọi tên cột trạng thái cho dòng «against» chỉ vì cột lý do (`value-questions.tsx:171`) | known-limits |
| r3-t2 | Hai chú thích nằm trên khai báo sai (`src/modules/imports/split-write.ts:105`) | wont-fix |

r3-t1 và r3-t4 cùng một chỗ: lỗi do bản sửa soát độc lập ở `cff274cda` (dòng nói khác qua cột lý do) chưa đưa tới
màn hình. Khi tệp không có cột trạng thái, nhận đề xuất không đổi gì cho dòng ấy và không hỏi.

## Mục của vòng 1 và vòng 2 đã đóng

| Vòng | Mục | Đóng ở |
| --- | --- | --- |
| 1 | Ô tách mà ghi chú không có chỗ thì mất giá trị (cao, AC-2) | vòng 2 (`keepNoteWhole`), bảng quét 56 ô `9c71a2e92` |
| 1 | Luật nhập mới chưa có trong `ontology/` | `ontology/entities/ImportRun.yaml` có `sale-proposal` |
| 1 | Dấu nối ghi chú khai hai chỗ | `table.ts` dùng `NOTE_PARTS` |
| 1 | E12 gọi `chay.sh anh` mà script không có | `rang/chay.sh` có nhánh `anh` |
| 1 | E8, E9, E7, ô ngờ: các phép đo yếu | siết ở vòng 2 và `4bf241405` |
| 2 | Lô cuối ghi ô trường mới không theo luật giữ nguyên ô (cao, AC-2) | `b25c14878` |
| 2 | Đề xuất «có» đè trả lời của người (AC-3) | `b25c14878` |
| 2 | Ô đọc nguyên mất đếm «đã cọc» (AC-3) | `b25c14878` |
| 2 | E3, E7, E9, ô ngờ: các phép đo yếu | `4bf241405` |
| 2 | Tin ghim của E1 khác lý do `evals.yaml` ghim | sửa ở vòng 2 |

## Lệnh đỏ của vòng 3 ngoài vùng hồ sơ

`DATABASE_URL= make e2e` thoát 2: 2455 đạt, 2 đỏ, cả hai hết giờ 30 s ở khung 1440, cả hai ngoài vùng NT-C3:
`tests/e2e/sua-go-xoa-du-lieu.spec.ts:503` và `tests/e2e/sua-thong-tin-can.spec.ts:97`. Lệnh chạy 03:06Z–03:49Z trên
Studio cùng lúc eval của hai lượt chấm khác; lúc nhả khe (03:51Z) tải 4.79 10.63 19.16. Lượt thử luật 42 ở
`c0ac5288b` (Studio, 02:04Z–02:39Z) cùng lệnh: 2457 đạt. Chạy riêng ×3 ở nhánh và ở `main`: chờ máy (Studio để yên
cho lượt chấm của dãy khác).

## Vòng 4 — đỉnh `ed49977b5`, PASS

Lượt chấm vòng 4 mang sang theo mốc vòng 3 (`--carry-anchor 6b91088ef`, luật 48). Mười ba eval và ba suite thoát 0;
người chấm không xác nhận mục mới nào.

| Mã | Trạng thái ở vòng 4 | Đóng ở |
| --- | --- | --- |
| Ngoài-A | mở, lên đầu thẻ Cổng 2; khuyến nghị «sửa», ô `___` | — |
| r3-t3 | đóng | `6baa77513` (ô bị luật dòng thay vẫn giữ phần tách, cả lời trả lời của dòng) |
| r3-t5 | đóng | `6baa77513` (đối chứng dương cho bản sao bị che) |
| r3-t6 | đóng | `6baa77513` (E1 quét đủ trục) |
| r3-t7 | đóng | `6baa77513` (E6 dựng tin qua cửa thật) |
| r3-t8 | đóng | `6baa77513` (E5 kiểm cả tin không đổi) |
| r3-t1 | mở, thẻ Cổng 2 Ngoài-1; người chấm đề xuất known-limits | — |
| r3-t2 | mở, thẻ Cổng 2 Ngoài-2; người chấm đề xuất wont-fix | — |
| r3-t4 | mở, thẻ Cổng 2 Ngoài-3; người chấm đề xuất known-limits | — |

Hai lệnh e2e đỏ của vòng 3 (`tests/e2e/sua-go-xoa-du-lieu.spec.ts:503`, `tests/e2e/sua-thong-tin-can.spec.ts:97` ở
[1440]) xanh trong `make e2e` trọn ở `084861d6b` (lượt thử, 2457 đạt) và trong suite vòng 4. Lần chạy riêng trên `main`
thành tuỳ chọn (G 09:5xZ): `sua-go-xoa-du-lieu.spec.ts:503` ở `847db93ac` 1 passed (30.9 s); ca còn lại không chạy.
