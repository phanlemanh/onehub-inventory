# temp-dir-chi-trong-worker — thiết kế

## Vấn đề

`tests/support/temp-dir.ts` là cửa duy nhất lấy thư mục tạm trong bài kiểm. Nó gắn `afterAll(removeAll)` của vitest để
xoá thư mục khi tệp bài kiểm xong, và `process.once("exit")` làm lưới cuối. Trước bản sửa, nó gắn `afterAll` mỗi khi có
biến môi trường `VITEST`.

Một tiến trình con mở từ tệp vitest thừa hưởng biến ấy nhưng không phải worker vitest. `tools/e2e_templates/e2e-templates.test.ts`
chạy `playwright --list`; spec Playwright nào nạp `tempDir()` (qua `tests/db/helpers.ts`) thì gọi `afterAll` ngoài bộ chạy
của vitest và ném «Vitest failed to find the current suite». Lỗi đã đỏ CI quick của #267 ở f2494bb7.

## Cách sửa (đã có trên nhánh, commit 1d2dd3da)

Cửa gắn hook xét biến toàn cục `__vitest_worker__` mà vitest đặt trong chính tiến trình worker. Biến môi trường đi theo
lệnh con, biến toàn cục thì không — nên lệnh con mang `VITEST` không còn gọi `afterAll`, và thư mục của nó vẫn được xoá ở
lưới `exit`. Trong worker, hành vi không đổi.

Ba lối khác đã loại (sổ quyết định):

- bọc `afterAll` trong try/catch: nuốt luôn lỗi thật khi một tệp gọi hook sai chỗ;
- xoá `VITEST` khỏi môi trường lệnh con: phải sửa mọi nơi sinh lệnh con, ngoài vùng của hàng;
- bỏ hẳn `afterAll`, chỉ dọn khi tiến trình thoát: trái lời hứa ghi ở đầu tệp, rằng mỗi thư mục mất khi tệp bài kiểm xong.
  Một worker chạy nhiều tệp, nên thư mục sẽ dồn tới khi worker thoát.

Giá của lối đã chọn: nó dựa vào một biến toàn cục nội bộ của vitest. Ca canh của bài kiểm và E3 đỏ nếu vitest đổi tên biến.

## Bài kiểm

`tests/temp-dir-ngoai-vitest.test.ts` có hai ca:

1. Một lệnh con `node --input-type=module` mang `VITEST=true` nạp `tempDir()`, tạo một thư mục, rồi in đường dẫn và việc
   thư mục có thật lúc ấy. Ca đòi: stderr không có «failed to find the current suite», mã thoát 0, thư mục có thật khi lệnh
   con chạy và không còn sau khi nó thoát.
2. Ca canh: trong worker, `__vitest_worker__` có mặt. Vitest đổi tên biến ấy thì hook bị bỏ qua lặng lẽ; ca này đỏ trước.

## Phép đo hai chiều (rang/cham.mjs)

`rang/cham.mjs E1|E2|E3` suy gốc kho từ vị trí của chính nó (lùi ba cấp từ `rang/`), không từ thư mục đang đứng, và in
gốc ấy. Mỗi chiều đỏ dựng một thư mục tạm dưới `.acceptance-runs/temp-dir-chi-trong-worker/` với một bản sao hỏng của
`temp-dir.ts`. Tệp đang theo dõi không bị sửa, và thư mục tạm xoá ở `finally`. Bản sao cần thư mục riêng vì lệnh con và
bộ nạp Playwright nạp helper bằng đường tệp, nên alias của vitest không tới chúng.

- **E1** (AC-1) chạy bài kiểm trên hai bản sao hỏng. Bản mang dòng hook cũ phải đỏ với «failed to find the current suite»,
  bản bỏ lưới exit phải đỏ với «the folder outlived the child process». Rồi bài kiểm chạy trên tệp thật và phải xanh.
- **E2** (AC-2) chạy `playwright test --list` thật với `VITEST=true` trên một spec dựng trong thư mục tạm. Spec nạp bản
  sao mang hook cũ thì phải đỏ với câu ấy; spec nạp `tests/support/temp-dir.ts` thật thì phải liệt kê được spec.
- **E3** (AC-3) chạy hai tệp thăm dò trong một worker dùng lại không cô lập, theo thứ tự tên. Tệp `a` lấy một thư mục,
  tệp `b` đòi thư mục ấy đã mất. Bản sao mà phép xét worker luôn sai thì phải đỏ với «the folder outlived its test file».

## Không chạm giao diện

Hàng chỉ đổi một tệp hỗ trợ bài kiểm và thêm một bài kiểm; không màn hình, không dữ liệu, không API.
