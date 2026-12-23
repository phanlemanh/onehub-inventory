# Căn mới nạp tự khớp danh mục: kế hoạch

> **Cho phiên làm việc:** dùng superpowers:executing-plans, làm từng việc, đánh dấu ô khi xong. Bài đỏ trước, thấy đỏ đúng câu, rồi mới viết mã.

**Mục tiêu:** nạp xong một tệp, căn thấp tầng mà danh mục có đúng một căn cùng mã trong dự án đã chốt thì khớp luôn, không ai bấm nút.

**Cách làm:** `placeUnits` trong `src/modules/imports/store.ts` đã nhận cả căn lần nạp vừa tạo (`made`) nhưng chỉ đưa căn chưa có dự án qua bước khớp. Đưa
thêm căn vừa tạo qua đúng bước ấy (`setUnitProject`, giữ khoá `second-offer`), khi dự án có căn thấp tầng trong danh mục. Không viết luật khớp thứ hai.

**Hồ sơ:** `design.md` · `contract.md` (AC-1 tới AC-8) · `evals.yaml` (E1 tới E8), cùng thư mục.

## Ràng buộc chung

- Vùng tệp: hồ sơ này, `src/modules/imports/store.ts`, `tests/db/can-moi-nap-tu-khop.db.test.ts`. Cần tệp khác thì hỏi giám sát trước.
- `match-hold.ts` đã đóng, không sửa. Đổi `store.ts` thì báo giám sát.
- Không đổi kỳ vọng của bài cũ để lấy xanh. Bài cũ nào đỏ vì căn vừa nạp nay đã khớp: dừng, nêu tên bài và hỏi giám sát.
- Không chạy bài cơ sở dữ liệu trên Studio khi dãy khác giữ `s4`; không chạy cùng lúc với trình duyệt hay `make check` trên một máy.

## Điều kiện bắt đầu

- Nền là nhánh chính `fc61af886`, không ghép NT-S (giám sát đổi thứ tự ngày 23/12). Hàng nào xong trước vào trước, hàng sau ghép lại.
- Đường nền: xin `duong-nen`, chạy trên một cây sạch đúng commit bắt đầu viết mã.

## Phần dễ sai, soi khi rà

- Căn cao tầng không khớp được lúc xem trước (mã trùng nhiều dự án) cũng là căn `made`; nếu dự án có cả thấp tầng thì nay cũng được tra trong dự án. Chỉ
  khớp khi đúng một căn, nên đúng luật; phải có trong danh sách «Vừa học» nếu vẫn chờ.
- Tệp có nhiều dự án: câu hỏi «có căn thấp tầng không» hỏi một lần cho mỗi dự án, không cho mỗi phân khu.
- Gửi lại một lượt đã ghi: không khớp hay kể căn hai lần.
- Phân khu người nạp đã nói phải còn nguyên sau khi khớp: truyền lại `complex` cho `setUnitProject`.

## Việc 1. Khớp căn vừa tạo

**Tệp:** `src/modules/imports/store.ts` (`placeUnits`), bài `E1` ca đầu, `E2`, `E3`, `E4`, `E5`, `E7`, `E8`.

- [ ] Chạy bài trên cây chưa sửa. Mong đợi đỏ: E1 ca đầu, E2, E3 (ca đối chứng), E4 bốn ca, E8 với «a unit the import made still waits»; E7 với căn chưa
      khớp. E5 xanh sẵn, vì khớp ở lần nạp sau là việc của NT-D: nó giữ cho hàng này không làm hỏng.
- [ ] Thêm hàm riêng `hasLowRise(c: Queryable, project: string): Promise<boolean>`: một câu `select exists` trên `catalog_units` theo `subdivision_key` và
      `property_sub_type = any(LOW_RISE_SUB_TYPES)`, hằng lấy từ `@/modules/catalog` để cùng nghĩa với bước tra mã.
- [ ] Trong `placeUnits`, với mỗi nhóm có `made` và dự án mang `subdivisionKey`: nếu `hasLowRise` thì gọi `setUnitProject` cho `made`, cùng `source`,
      `complex`, `hold: "second-offer"`, không có `onlyWithout` vì căn đã mang dự án ấy. Nhớ câu trả lời theo dự án trong một lần gọi.
- [ ] Chạy lại. Mong đợi: các ca trên xanh.
- [ ] Commit `feat(imports): match the units an import made as it ends`.

## Việc 2. Danh sách «Vừa học» chỉ kể căn còn chờ

**Tệp:** `src/modules/imports/store.ts` (`learnAtEnd`), bài `E1` ca hai.

- [ ] Chạy ca hai. Mong đợi đỏ «a matched unit is called waiting».
- [ ] Ở cuối `learnAtEnd`, đọc lại một câu những căn của `learned.pendingUnits` còn `unit_key is null and retired_at is null`; `items.PendingUnit` chỉ nhận
      các căn ấy, giữ thứ tự. `learned.pendingUnits` không đổi, vì hoàn tác đọc nó.
- [ ] Chạy lại. Mong đợi: xanh.
- [ ] Commit `fix(imports): the learned list names only the units that still wait`.

## Việc 3. Lệnh đo và chiều đỏ

**Tệp:** `_acceptance/can-moi-nap-tu-khop/rang/chay.sh`, `pha.json`, `hai-chieu.mjs`, `dem-cau.mjs`.

- [ ] `chay.sh <E>`: xoá `DATABASE_URL` và `ANTHROPIC_API_KEY`, chạy đúng nhóm của eval, đòi đúng số ca qua (E1 2, E2 1, E3 2, E4 4, E5 3, E6 3, E7 1, E8 1).
      Thoát 1 khi đỏ, 2 khi tên lạ, 3 khi thiếu ca, 4 khi thiếu tệp.
- [ ] `dem-cau.mjs`: chạy nhóm E6 trên cây và trên một bản chép ngoài kho đã bỏ bước khớp, mỗi bản ghi kết quả qua `TU_KHOP_OUT`; so từng ca với 5, 450,
      650 câu và số căn khớp 0, 200, 0 (bản chép: 0). Vượt thì in «a batch takes N statements more» kèm tên ca, thoát 1.
- [ ] `pha.json`: mỗi câu đỏ ghi trong `evals.yaml` một lần phá một dòng, trên bản chép: bỏ bước khớp; chỉ lọc lượt cuối; tra không theo dự án; giữ khoá
      `none`; hoàn tác giữ `unit_key`; hoàn tác lấy cả căn lần nạp khác còn nói; khớp theo dự án của tệp; khớp ghi đè giá; khớp ghi đè loại hình; tra hai lần;
      bỏ câu hỏi về dự án; khoá lấy sau căn; khớp bằng quyền chủ bảng.
- [ ] `hai-chieu.mjs`: mượn khuôn của NT-D; chỉ chép tệp git biết, không chép `.env`. Mỗi lần phá phải đỏ đúng câu, rồi cây lành xanh lại.
- [ ] Commit `test(imports): the measures of the units an import matches`.

## Việc 4. Trước khi chấm

- [ ] Ghép thử với #418 (`ef5f8fb17`), DT-6 (`a3fc49787`) và đầu nhánh NT-H; đụng thì báo giám sát trước khi đẩy.
- [ ] Trọn `tests/db`, `make check`, rồi `make e2e`, trên một máy phụ, nối nhau chứ không chồng nhau.
- [ ] Cập nhật `wiki/entities/pending-unit.md` (căn vừa nạp khớp lúc nạp) và một mục nhật ký bằng `make log`. Giám sát đã cho phép; viết sau khi #426 và DT-6 vào nhánh chính.
- [ ] Chạy thử mọi eval đúng ở đầu nhánh, lập bảng mã thoát từng eval, rồi mới xin `s4`.
