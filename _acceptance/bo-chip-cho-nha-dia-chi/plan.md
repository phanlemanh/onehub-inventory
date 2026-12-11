# Kế hoạch thi công — bo-chip-cho-nha-dia-chi

Phạm vi đã duyệt ở Cổng Phạm vi 12/12/2026 (Hỏi-1 lối A, Hỏi-2 giữ không ảnh màn). Bản sửa nhỏ, một tệp mã và hai tệp
bài kiểm; đã viết nháp trước cổng theo nhịp đỏ-trước.

1. `src/modules/listings/ui/use-filter-address.ts`: thêm cờ «bộ lọc chỗ đã từng rời lúc mở» (`placeMoved`), bật khi bộ
   lọc Dự án hay Toà khác lúc mở; `placeToWrite` chỉ giữ `place=` của lúc mở khi cờ chưa bật và chỗ hiện tại bằng lúc mở.
2. `tests/dang-nhap-giu-du-bo-loc.test.ts`: thêm ca 7–14 (ma trận E1); sáu ca đã ký giữ nguyên lời.
3. `tests/e2e-db/bo-chip-cho-nha-dia-chi.spec.ts`: ba ca trên trình duyệt (AC-1, AC-2, AC-3).
4. Commit mã và bài kiểm; chiều đỏ trình duyệt (E2 trên main, E3/E6 với bộ ghi cố ý sai, E4 lặp trên main) và đường nền
   chạy khi được cấp lượt máy `s4`, đường nền đo trên bản chưa có bản sửa.
5. S4 chấm, CI xanh trên đúng đỉnh đã chấm, Cổng Bằng chứng, nhật ký wiki, gộp qua lệnh gộp của đợt.
