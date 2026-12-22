---
schema_version: 1
feature: Ba bài e2e chập chờn chờ đúng tín hiệu trước bước kế — Space chờ bảng nhận tiêu điểm sau Escape, phím mũi tên chờ dòng đầu của danh sách trạng thái nhận tiêu điểm, quét axe chờ lời báo đứng yên ở trạng thái cuối; chỉ sửa bài kiểm
slug: e2e-cho-tieu-diem-va-dung
owner: phanlemanh@gmail.com
risk_tier: T2
surfaces: [tests]
status: signed-off
veto_state: mo
veto_opened_at: 2026-12-21T23:34:45Z
design_doc: _acceptance/e2e-cho-tieu-diem-va-dung/design.md
---

# Acceptance Contract: e2e-cho-tieu-diem-va-dung

## Context

Ba ca e2e đỏ thất thường trên máy tải cao và bị gọi tên là «chập chờn của main» ở nhiều lượt chấm:
`tests/e2e/sua-tren-o.spec.ts:278` (ca «phim-giu-nguyen», khổ 1440), `tests/e2e/bang-hang-mot-dong-cong-cu.spec.ts:826`
(ca «AC-9 · phone and keys», khổ 1440) và `tests/e2e-db/dong-hop-xoa.spec.ts:482` (ca «ảnh cổng · hai khổ · axe», khổ
360, lượt sáng). Bản phân tích bằng Chrome DevTools ngày 22/12 của giám sát tìm ra gốc của cả ba. Gốc nằm ở bài kiểm,
không ở thiếu thời gian:

- Sau Escape, trình sửa ô gỡ khỏi trang trước, còn tiêu điểm chỉ về bảng ở khung hình sau. Bài nhấn Space ngay khi
  trình sửa biến mất, nên Space rơi vào `body` và hồ sơ không mở.
- Danh sách trạng thái mở ra trước, còn tiêu điểm chỉ vào dòng đầu ở khung hình sau. Bài chờ dòng đầu hiện rồi bấm hai
  lần mũi tên xuống. Hai phím rơi vào nút, nên vùng sáng tới dòng thứ ba và địa chỉ thành `status=Incomplete`.
- axe quét khi lời báo (toast) còn đang hiện dần với độ mờ thấp, nên chữ mờ trượt phép tương phản.

Ba lỗi lộ ra khi khung hình đến muộn so với lệnh của Playwright. Giả CPU chậm tới 10 lần không làm lộ chúng, còn tiêm
trễ 1000 ms vào mỗi `requestAnimationFrame` (`DELAY_RAF=1000`) thì làm lộ kể cả khi máy đang bận. Hàng này chỉ sửa bốn tệp bài
kiểm, không đổi mã sản phẩm.

## Criteria

- **AC-1** — Space sau Escape chờ bảng nhận tiêu điểm
  - Given: ca «phim-giu-nguyen» ở khổ 1440, mỗi `requestAnimationFrame` của trang trễ 1000 ms.
  - When: bài đóng trình sửa ô bằng Escape rồi nhấn Space để mở hồ sơ.
  - Then: bản sửa chờ phần tử bảng nhận tiêu điểm rồi mới nhấn, và ca xanh trọn. Bản trên nhánh chính, cùng phép tiêm,
    đỏ ở bước chờ khung hồ sơ (`record-panel`) hiện ra.
- **AC-2** — mọi phím sau Escape trong cùng ca đều chờ tiêu điểm
  - Given: ca «phim-giu-nguyen» còn một chỗ Escape rồi phím mũi tên xuống (sau khi gõ giá rồi Escape).
  - When: bài nhấn phím kế sau Escape.
  - Then: chỗ ấy cũng chờ bảng nhận tiêu điểm trước phím, bằng cùng hàm `gridHasKeys`. Hàm ấy chứa `toBeFocused()` trên
    đúng phần tử bảng nhận phím và không chứa `waitForTimeout(` hay `setTimeout(`. Bảng quét lớp (AC-4) liệt cả hai chỗ.
    Trong trình duyệt, bản sửa bỏ riêng lời chờ trước ArrowDown, dưới cùng phép làm chậm khung hình của AC-1, đỏ ở bước
    chờ ô kế (căn 1202) được chọn: bản trên nhánh chính đỏ ngay ở Space nên không chạm được chỗ này.
- **AC-3** — phím mũi tên chờ dòng đầu của danh sách trạng thái nhận tiêu điểm
  - Given: ca «AC-9 · phone and keys» ở khổ 1440, mỗi `requestAnimationFrame` trễ 1000 ms.
  - When: bài mở danh sách trạng thái bằng phím (Enter, rồi sau đó Space) và bấm phím kế.
  - Then: tệp bước có một hàm mở danh sách bằng phím (`openStatusListByKey`), chờ dòng đầu nhận tiêu điểm
    (`toBeFocused()` trên dòng đầu, không có giấc ngủ cố định) rồi mới trả về. Hai chỗ mở bằng phím
    của ca dùng hàm ấy. Bản sửa xanh trọn ca. Bản trên nhánh chính, cùng phép tiêm, đỏ ở bước chờ địa chỉ có
    `status=Active`.
- **AC-4** — quét cả lớp trong vùng hàng
  - Given: ba luật đếm theo cú pháp và bảng mười dòng của design doc, viết trước khi sửa: lớp A (phím đi sau Escape, 3
    chỗ), lớp B (phím đi sau khi mở danh sách trạng thái bằng phím, 2 chỗ), lớp C (mỗi lần quét axe, 5 chỗ); số đếm
    đã chạy trên gốc nhánh.
  - When: máy chạy ba luật trên bốn tệp ở gốc nhánh và ở HEAD, rồi so với bảng.
  - Then: số chỗ ở mỗi lớp bằng số dòng của lớp ấy trong bảng, và mỗi chỗ có đúng lời chờ bảng ghi (hay lời miễn có lý
    do) ngay trước bước kế. Một chỗ mới không có trong bảng, một chỗ thiếu lời chờ, hay một ruột lời chờ không có tín
    hiệu đã định, là đỏ có tên tệp và dòng.
- **AC-5** — axe chờ lời báo đứng yên ở trạng thái cuối
  - Given: ca «ảnh cổng · hai khổ · axe» ở khổ 360, chuyển cảnh độ mờ của lời báo bị kéo dài thành 8 giây (giữ nguyên
    chuyển cảnh vị trí 400 ms), trên Postgres của dãy.
  - When: bài di chuột lên lời báo rồi đo tràn và quét axe.
  - Then: bản sửa chờ lời báo ở trạng thái cuối (`data-mounted="true"`, độ mờ tính ra là 1) rồi chờ trang đứng yên,
    trước cả phép đo tràn lẫn phép quét axe; ca xanh. Bản trên nhánh chính, cùng phép kéo dài, đỏ ở phép quét axe với
    lỗi `color-contrast`.
- **AC-6** — không bỏ hay nới phép kiểm nào
  - Given: diff của bốn tệp so với gốc nhánh.
  - When: máy so từng dòng.
  - Then: mọi câu `expect(` của bản cũ, tính trọn từ `expect` tới dấu chấm phẩy kể cả khi viết nhiều dòng, còn
    nguyên văn ở bản mới và không nằm trong chú thích. Dòng bị bỏ chỉ nằm trong danh sách viết trước (hai cặp «nhấn
    phím rồi chờ dòng đầu hiện ra» của AC-9, thay bằng hàm của AC-3). Chuỗi `new AxeBuilder(` tới `.analyze()` của
    mỗi lần quét giống nguyên văn bản cũ: không thêm `exclude`, `disableRules` hay đổi `withTags`, `include`. Dòng thêm
    không có `test.skip`, `test.fixme`, `retries`, `waitForTimeout(`, `setTimeout(`, hay `timeout:` lớn hơn số lớn nhất
    tệp ấy đã có ở gốc nhánh.
- **AC-7** — các ca vẫn xanh khi không tiêm
  - Given: máy chạy ba ca không có phép tiêm nào, không thử lại, ở mọi khổ cấu hình của kho chạy ca ấy (danh sách lấy
    từ `playwright test --list`, không viết tay).
  - When: hai ca e2e chạy một lượt ở mọi khổ và thêm hai lượt ở 1440; ca e2e-db chạy một lượt ở mọi khổ của cấu hình
    e2e-db, trên Postgres của dãy.
  - Then: không lần nào đỏ hay chập chờn; số lần xanh cộng số lần ca tự bỏ qua (khổ hẹp mà chính ca khai bỏ) bằng số
    lần chạy mong đợi, và mỗi ca xanh ít nhất ở một khổ.
- **AC-8** — chỉ đổi đúng vùng hàng
  - Given: diff của nhánh so với gốc nhánh.
  - When: máy liệt các tệp đổi.
  - Then: chỉ có bốn tệp bài kiểm, các tệp trong `_acceptance/e2e-cho-tieu-diem-va-dung/`, và đúng hai số dòng của
    `bang-hang-mot-dong-cong-cu.spec.ts` trong bảng `HAND_WAITS` của `tools/e2e_templates/e2e-templates.test.ts` (570 → 571,
    909 → 908; chủ kho cho thêm ngày 2026-12-23, dòng sổ 27). Không tệp nào dưới `src/`,
    không đổi `tests/e2e/dung-yen.ts`, `tools/e2e_templates/settle.ts` hay `tests/e2e/settle.spec.ts`.

## Coverage

- Trục ca × chiều: ba ca (Space sau Escape · mũi tên sau khi mở danh sách · axe trên lời báo) × hai bản (nhánh chính
  đỏ · bản sửa xanh) dưới phép tiêm làm lộ lỗi → AC-1, AC-3, AC-5. Sáu ô, mỗi ô một lần chạy có ghim thông điệp.
- Trục tiêm: có tiêm (đỏ tất định) · không tiêm (đường chạy thường) → AC-1/AC-3/AC-5 và AC-7.
- Trục lớp: mọi chỗ cùng dáng trong vùng hàng, không chỉ ba dòng đã đỏ → AC-2, AC-4.
- Trục không làm hỏng: không bỏ phép kiểm (AC-6), không ra ngoài vùng (AC-8).

## Out of scope

- `tests/e2e/dung-yen.ts`, `tools/e2e_templates/settle.ts` và `tests/e2e/settle.spec.ts`: hàng `cho-ngan-mo-xong-that`
  của dãy A sửa ở đó. Hàm dùng chung kiểu «chờ tiêu điểm tới» trong `settle.ts` thuộc hàng ấy hay một hàng sau.
- Các chỗ cùng dáng ngoài vùng hàng, như `tests/e2e/cot-thu-hai-chi-noi-chon.spec.ts:925`,
  `tests/e2e/tieu-diem-ve-nut-trang-thai.spec.ts:56`, và khoảng 29 tệp tự viết `document.getAnimations()` ngay sau một
  bước mở: quét toàn kho là một hàng riêng.
- Sửa sản phẩm để Escape trả tiêu điểm về bảng trong cùng lần gỡ trình sửa (`closeEditor` của
  `src/components/candidate/data-region.tsx`): người gõ nhanh Escape rồi Space trong một khung hình cũng mất phím. Đây
  là hàng sản phẩm riêng, tuỳ chủ kho.
- Ca `layer-screen.test.tsx` hết giờ khi máy tải cao, và độ chậm khi mở hồ sơ ở 1440: chưa tìm ra gốc là bài kiểm.
- Ghim lại các hồ sơ đã ký có eval chạy bốn tệp này: `sua-tren-o`, `bang-hang-mot-dong-cong-cu`,
  `dong-hop-xoa-ca-lop`, `menu-hien-thi-buoc-chap-chon`, `bang-hang-keo-gian-cot`, `ap-quyet-dinh-thiet-ke-0312`,
  `dan-tu-excel`. Giám sát chọn ngày 22/12: hàng chỉ thêm lời chờ và AC-6 chứng
  không dòng `expect(` nào bị bỏ hay sửa; ghim lại tốn 2–4 giờ máy mà không thêm bằng chứng, và hai eval ui-check trong
  số ấy không chạy lại được. Điều kiện: lưới trước-gộp chạy với `--base origin/main` mới nhất trước khi đẩy và trước
  lượt chấm; lưới đòi ghim lại hồ sơ nào thì dừng, báo giám sát.

## Notes

- Known limits — chọn ở Cổng Bằng chứng 2026-12-22:
  - Ngoài-1: Phép kiểm tĩnh có vế cấm bài kiểm ngủ chờ, nhưng không phép bẻ nào chứng riêng vế đó, nên nếu nó hỏng thì phần tự thử không báo.
  - Ngoài-2: Mô tả của phép đo E4 nói bẻ cả mười dòng và mọi luật; thực tế bẻ chín dòng và một luật, vì dòng thứ ba là dòng miễn.
  - Ngoài-3: Ghi chú đầu tệp tiêu chí còn ghi cơ sở dữ liệu thử của dãy khác (q, cổng 5617); lệnh chạy thật dùng ntg, cổng 5640.
  - Ngoài-4: Bản thiết kế nói bước mở danh sách trạng thái tự đặt tiêu điểm vào nút, nhưng hàm thật không làm bước đó.
  - Ngoài-5: Lượt đo bị cắt ngang có thể để lại một tệp cấu hình tạm ở gốc kho, phải xoá tay.
  - Ngoài-6: Trùng Ngoài-3: ghi chú cơ sở dữ liệu thử trong tệp tiêu chí đã cũ.
  - Ngoài-7: Phép đo E7 đếm số ca bị bỏ qua, không tự xác nhận mỗi lần bỏ qua đúng ở cỡ màn hình mà bài đã khai.
  - Trong hợp đồng, AC-4 (hai mục cùng một lỗ): Phép kiểm tĩnh bỏ cả dấu cách trong bộ chọn, nên lời chờ đổi sang phần tử khác chỉ lệch một dấu cách thì nó không báo.
  - Trong hợp đồng, AC-4: Phép kiểm tĩnh không xét điều kiện đứng trước lời chờ lời báo đứng yên, nên lời chờ bị điều kiện tắt đi vẫn qua E4 và E5.
