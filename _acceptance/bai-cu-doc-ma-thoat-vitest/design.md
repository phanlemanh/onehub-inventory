# Thiết kế: bài cũ của DT-8 đọc mã thoát của vitest

Hàng Ngoài-13 của 18d (chủ kho chọn «mở hợp đồng mới» ở Cổng Bằng chứng 21/12), gạch luôn Ngoài-5 (cùng chỗ hở, chủ kho
đã ghi Known limits). Dãy U, đợt studio.

## Vấn đề

`_acceptance/dat-va-duong-thap-tang/rang/bai-cu.mjs` là phép đo E10 của DT-8: chạy lại bài cũ của các hàng 3h, 12,
NT-G, DT-4, DT-7 và so số ca đạt với `bai-cu.json`. Tệp gọi `spawnSync("npx", ["vitest", …])` rồi bỏ qua kết quả: chỉ đọc
báo cáo JSON. Vitest thoát khác 0 mà mọi ca vẫn đạt — lỗi ngoài ca («Unhandled errors»), một tệp hỏng lúc dọn, bị ngắt
giữa chừng sau khi đã ghi báo cáo — thì bảng đếm khớp và tệp in «all green», thoát 0. Khi vitest không ghi được báo cáo,
tệp ném lỗi đọc tệp không tên.

## Cách làm

1. Một hàm thuần `oldSuitesVerdict(pinned, ran, run)`: `ran` là bảng đếm đọc từ báo cáo, hay `null` khi không có báo
   cáo; `run` là `{ status, signal, error }` của `spawnSync`, đọc đúng bằng ba tên ấy. Thứ tự:
   - có báo cáo, và một bộ cũ đỏ, thiếu ca hay không chạy → lời cũ của `oldSuiteWrong` (giữ nguyên chữ);
   - `run.error` (vitest không khởi được) → «vitest did not start: <lỗi> — old suites not trusted»;
   - `run.signal` (bị ngắt) → «vitest stopped by <tín hiệu> — old suites not trusted», có báo cáo hay không;
   - không có báo cáo → «vitest wrote no report — old suites not trusted»;
   - báo cáo có mà không đọc được (cắt dở vì bị ngắt giữa lúc ghi, không phải JSON, không có danh sách `testResults`, một
     tệp thiếu `name` hay `assertionResults`) → «vitest wrote a report that cannot be read (<vì sao>) — old suites not
     trusted»; hàm `readReport` đặt việc đọc JSON và việc đếm ca trong MỘT khối bắt lỗi, nên báo cáo hỏng ở bất kỳ tầng nào
     (tệp, ca, trường) đều thành `{ unreadable }` thay vì ném lỗi; cả lớp đóng theo cấu trúc, không theo danh sách dạng
     (chủ kho chọn lối «đổi khuôn» sau vòng 2); tín hiệu và lỗi khởi động vẫn đứng trước;
   - `run.status` khác 0 → «vitest exited <mã> — old suites not trusted»;
   - còn lại → `null` (xanh).
   Khi `ran` là `null`, bước đầu bỏ qua (không coi là bảng rỗng), nên bị ngắt trước khi ghi báo cáo vẫn nói «stopped by»,
   không nói «ran 0 cases». Bộ cũ đỏ đứng trước mã thoát: vitest thoát 1 khi có ca đỏ, và tên bộ đỏ có ích hơn mã thoát.
2. `main` giữ kết quả `spawnSync`, đọc báo cáo khi có, gọi hàm trên. Dòng «all green» chỉ in khi hàm trả `null`.
3. `--thu` chạy bảng tự kiểm qua `oldSuitesVerdict`, in một dòng «bai-cu --thu: <tên> ok» cho mỗi ca và dòng cuối
   «bai-cu --thu: 10 made-up runs named as they should be». Mười ca: bốn ca cũ (`green`, `short`, `red`, `not-run`) và
   sáu ca mới (`exit-1-all-passed`, `sigterm`, `sigterm-no-report`, `did-not-start`, `no-report`, `red-with-exit-1`).
4. Ghim lại DT-8 một lượt: `repin-lane --slug dat-va-duong-thap-tang --write` trên khe mini sau khi sửa. Lượt chạy mọi
   eval máy của DT-8 (E10 khai `long_running: 50`); kho đặt trần 140 phút và lượt dài nhất đo được là 120 phút, nên dự
   tính 60 tới 120 phút máy, không cần người. Lượt ghi một dòng `repin` vào `run-log.jsonl` của DT-8 và đổi
   `verified_commit` trong `evidence-report.md`; chữ ký của chủ kho trên DT-8 giữ nguyên.

## Đo chiều đỏ trên script thật

Bộ đo của hồ sơ đặt một `npx` giả đầu `PATH` (tệp trong `.acceptance-runs/<slug>/`, không trong kho). Bản giả đọc đối
số `--outputFile=…`, ghi một báo cáo JSON có đúng số ca đã ghim của `bai-cu.json` (mọi ca đạt), rồi thoát theo biến môi
trường: 0, 1, tự ngắt bằng SIGTERM sau hay trước khi ghi báo cáo, thoát 1 mà không ghi báo cáo, hay một ca đỏ. Cùng một bộ
dựng: 0 → «all green» thoát 0; các ca còn lại → đỏ với đúng lời ghim. Ca «không khởi được» chạy script thật với `PATH` chỉ
có `git`: `spawnSync("npx")` trả `ENOENT`. Phá thử: ba bản chép tạm của `bai-cu.mjs`, mỗi bản làm chết một nhánh
(`run.status` → 0, `run.signal` → null, `run.error` → undefined), thì `--thu` phải đỏ và gọi đúng lời của nhánh ấy. E5 đọc
đầu ra của `--thu`, không đọc mã nguồn.

Báo cáo của `npx` giả viết tay theo dạng bộ đọc. Chiều đỏ không dựa vào dạng ấy: nhánh đỏ mới chỉ đọc `run.status`,
`run.signal`, `run.error`, nên báo cáo lệch dạng không biến đỏ thành xanh. Chiều xanh với vitest thật được đo trong lượt
ghim lại DT-8 (E10 chạy `bai-cu.mjs` đã sửa trên 47 tệp, 797 ca thật).

E6 đòi dòng ghim lại của DT-8 mới hơn bản sửa: commit cuối trên nhánh đổi `bai-cu.mjs` phải là tổ tiên của `sha` trong
dòng ấy. Chữ ký so với chữ ký của DT-8 trên nhánh chính (`git show <gốc so>:…/evidence-report.md`). Bộ đọc dòng ghim có
đối chứng dương trên một dòng ghim thật do repin-lane ghi (`_acceptance/adopt-design-assembly`).

## Lối đã bỏ

- Đổi E10 của DT-8 sang lệnh khác (`dem-ca.mjs` của 18d): đổi phép đo đã ký của DT-8, rộng hơn mục Ngoài-13.
- Để mã thoát của vitest thắng lời bộ đỏ: mất tên bộ đỏ trong mọi lượt đỏ thường gặp.
- Bỏ lượt ghim lại DT-8: lưới trước-gộp đỏ «evidence is stale» cho DT-8 vì PR chạm `_acceptance/dat-va-duong-thap-tang/`.

## Đặc tả UX

Không có: hàng không chạm màn nào (sổ quyết định, dòng «bỏ đặc-tả-UX»).
