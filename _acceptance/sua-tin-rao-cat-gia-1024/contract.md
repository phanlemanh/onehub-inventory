---
schema_version: 1
feature: Hồ sơ căn — «Các lần chào» đổi bố cục theo bề ngang hồ sơ, giá và ngày không bao giờ bị cắt
slug: sua-tin-rao-cat-gia-1024
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [ui]
screens: [inventory]
status: verified
design_doc: _acceptance/sua-tin-rao-cat-gia-1024/design.md
approved_by: Phan Le Manh
approved_at: 2026-12-16
---

# Acceptance Contract: sua-tin-rao-cat-gia-1024

## Context

Phần «Các lần chào» trong hồ sơ căn chọn một dòng hay hai dòng theo bề ngang màn hình. Ngăn hồ sơ ở màn 1024 lại hẹp hơn
hồ sơ trên điện thoại 414, nên giá và ngày của lần đang xem bị cắt «…». Trên máy Linux của CI chữ rộng hơn vài pixel: bài
kiểm của `main` đỏ ở đúng ca này và chặn mọi lần gộp. Hàng này cho phần ấy đổi bố cục theo bề ngang của chính hồ sơ.

Source input: phiên giám sát đợt studio giao ngày 15/12/2026; chủ kho đã chọn «mở hợp đồng mới» cho lỗi này ở Cổng Bằng chứng
ngày 13/12/2026 (`khung-luoi-va-ngan-chi-tiet-3#d-20261213T112905Z-65`). CI đỏ: run 49434451437 ở `d6a708b56`.

## Criteria

«Lòng hồ sơ» là bề ngang chỗ danh sách các lần chào nằm, sau khi trừ lề.

- AC-1: Given một căn có ba lần chào, When hồ sơ mở ở chỗ có lòng từ 376 px (điện thoại 412 và 414, ngăn nổi ở màn 1024 và 1440, cột ghim kéo rộng), Then mỗi lần chào đúng một dòng, giá và ngày hiện đủ và thẳng mép phải với nhau, ở nền sáng và nền tối; ở màn 1024 dòng dài nhất còn đủ chỗ khi nó rộng tới 372 px, mức cao nhất suy cho máy Linux của CI. (Theo Hỏi-1.)
- AC-2: Given cùng căn ấy, When lòng hồ sơ hẹp hơn 376 px (điện thoại 320 và 360, ngăn nổi ở màn 768, cột ghim 320 px ở màn 1024 và 1440), Then mỗi lần chào đúng hai dòng cao bằng nhau: lần và trạng thái ở trên, giá và ngày ở dưới, hiện đủ và thẳng mép trái với nhau. (Theo Hỏi-1.)
- AC-3: Given hồ sơ ghim thành cột ở màn 1440, When người dùng kéo vạch chia mà không nạp lại trang, Then lòng hồ sơ 375 px vẫn là hai dòng, 377 px là một dòng, và kéo về thì lại hai dòng.
- AC-4: Given chữ rộng hơn dự kiến (font của máy khác, trạng thái dài nhất, giá dài nhất), When hồ sơ hiện ở bất kỳ bề ngang nào của AC-1 và AC-2, Then giá và ngày không bao giờ bị cắt hay tràn khỏi hồ sơ: không đủ chỗ thì xuống dòng dưới, kể cả khi trạng thái dài nhất, giá dài nhất và chữ giãn rộng đi cùng nhau.
- AC-5: Given phần «Các lần chào» như hôm nay, When hàng này xong, Then chữ, thứ tự, dấu «đang xem», đường dẫn có mũi tên, chữ gợi ý ngày đầy đủ và việc bấm để mở lần khác giữ nguyên, và mọi bài kiểm cũ của hồ sơ căn vẫn xanh mà không bị sửa hay bớt.

## Vai × Màn

Không đổi vai nào vào màn nào.

| Màn | Đầu chủ | Đầu khách | Trưởng nhóm | Quản trị sàn |
| --- | --- | --- | --- | --- |
| inventory | được — phần «Các lần chào» của hồ sơ căn (AC-1…5) | được — cùng phần ấy (AC-1…5) | được — cùng phần ấy (AC-1…5) | được — cùng phần ấy (AC-1…5) |

## Coverage

Trục quét bằng tay (dòng sổ «bỏ coverage-scan»); mỗi ô có một ca đếm được.

- Trục chỗ mở hồ sơ: toàn màn điện thoại · ngăn nổi · cột ghim [thước CE: ba nhánh dựng của `src/components/candidate/record-panel.tsx`] → AC-1, AC-2, AC-3.
- Trục lòng hồ sơ: 288 · 328 · 380 · 382 (điện thoại) · 287 · 376,6 · 479 (ngăn nổi 768, 1024, 1440) · cột ghim 320 · hai bên mốc 376 [thước CE: `floatWidth` và `PIN_MIN_WIDTH` cùng tệp] → AC-1, AC-2, AC-3. Hồ sơ ở chế độ Gọi không vẽ phần này.
- Trục độ rộng chữ: như máy đang chạy · giãn bốn nấc · trạng thái dài nhất · giá dài nhất · cả ba ghép lại → AC-4.
- Trục nền: sáng · tối → AC-1, AC-2.
- Trục máy: macOS · Linux [thước CE: hai máy chạy bài kiểm của kho] → AC-1 (ca dòng rộng 372 px ở màn 1024); đo thật trong container Linux trên Mac mini: xem Notes.

## Out of scope

- OOS-1 — Các phần khác của hồ sơ căn còn đổi bố cục theo bề ngang màn hình: không sửa ở đây.
- OOS-2 — Độ rộng ngăn hồ sơ và mốc kéo cột ghim: giữ nguyên.
- OOS-3 — Cài lại CI hay đổi font của bài kiểm: không chạm `.github/workflows/`, không nới phép đo nào.

## Notes

- Hệ quả nhìn thấy: điện thoại rộng 408–413 px (ví dụ 412) nay có một dòng mỗi lần, trước đây hai dòng.
  Ngăn nổi ở màn 768–1022 và cột ghim dưới khoảng 409 px nay có hai dòng, trước đây một dòng bị cắt.
- Đo trên Linux: bài trình duyệt của CI chỉ chạy sau khi gộp vào `main`. Cận suy từ nhật ký CI: cùng một dòng đạt ở lòng
  382 px và bị cắt ở 376,6 px, nên dòng ấy trên Linux cần khoảng 377 tới 382 px; hàng này bớt 10 px, còn cao nhất khoảng
  372 px. Đo thật trước khi gộp bằng ảnh Playwright cho
  Linux trên Mac mini (`rang/linux.sh`; chủ kho cho tải ngày 15/12, giám sát chuyển lời). Nhật ký nằm ở `evidence/linux-*.txt`:
  ca AC-8 gốc trên mã cũ đỏ với đúng câu lỗi của CI, trên mã sửa xanh cùng mọi bài LC;
  không thành eval, vì lời cho phép chỉ gồm Mac mini còn lượt chấm và ghim lại chạy ở máy khác.
  Ảnh ấy là bản arm64 còn CI chạy ubuntu-24.04 amd64, nên số đo chỉ gần đúng.
- Ngưỡng 376 px nằm ngay dưới lòng của ngăn ở màn 1024 (376,6 px): con số ấy từ phép tính bề ngang, không từ bề ngang chữ.
- Không đổi `ontology/`, cơ sở dữ liệu, cửa `/api/v1`.
- Câu luật ở `design/behaviors.md`, mục «Thân hồ sơ căn», đổi cùng hàng: «dưới 414 px mỗi lần hai dòng đều nhau» thành «lòng hồ sơ
  dưới 376 px thì mỗi lần hai dòng đều nhau». Đi theo câu trả lời của Hỏi-1.
- Ngoài-1 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Người dùng tăng cỡ chữ gốc của trình duyệt có thể thấy các lần chào xuống dòng không đều nhau. Giá và ngày vẫn hiện đủ. — `src/modules/listings/ui/listing-record-full.tsx`
- Ngoài-5 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Nếu sau này ai đó trả lại phần lề đã bớt, bài kiểm trên máy Mac vẫn xanh, và lỗi giá bị cắt trên máy Linux chỉ lộ sau khi gộp. — `tests/e2e/khung-luoi-3.spec.ts`
- Ngoài-6 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Trên máy có thanh cuộn luôn hiện, hồ sơ dài ở màn 1024 có thể hiện mỗi lần chào hai dòng thay vì một. Giá và ngày vẫn hiện đủ. — `src/modules/listings/ui/listing-record-full.tsx`
- Ngoài-7 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Phần lề đã bớt để vừa máy Linux không được bài kiểm trên Mac canh; nếu bị trả lại, lỗi chỉ lộ ở CI sau khi gộp. — `tests/e2e/khung-luoi-3.spec.ts`
- Ngoài-8 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Nếu chữ gợi ý ngày đầy đủ bị mất hay đổi, không bài kiểm nào báo; hiện chưa có dấu hiệu nó đã đổi. — `_acceptance/sua-tin-rao-cat-gia-1024/evals.yaml`
- Ngoài-9 (máy định tuyến 2026-12-15, đề xuất S4 known-limits): Một bài kiểm bị bỏ qua lặng lẽ trong tương lai có thể không bị phát hiện; hiện chưa xảy ra. — `_acceptance/sua-tin-rao-cat-gia-1024/rang/chay.sh`
