## Trong hợp đồng

- **Hình dạng 4 (assertion âm tính một mình): phần SubPlan của quet-luat không có đối chứng dương, và bỏ qua lỗi 42501 mà không đếm** — `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts:430` · medium · AC: AC-2
  Ca 'after 063 no rule asks for each row, and no table's plan asks in a SubPlan' kết luận bằng `expect(asking).toEqual([])` (dòng 430). Hàm `subPlansAsking` (dòng 366-377) không được chạy trên một kế hoạch nào có SubPlan chứa app.allowed, nên chưa có gì chứng tỏ nó bắt được lỗi. Ca đơn vị ở dòng 392 chỉ kiểm `scanRules`, không kiểm `subPlansAsking`. Ngoài ra `plan()` (dòng 359) chạy `explain ${sql}` không có VERBOSE. Ở dạng này PostgreSQL không in danh sách cột ra của các nút, nên với một lớp bọc tương quan `( SELECT app.allowed(t.action) ... FROM t WHERE ...)`, lời gọi app.allowed nằm trong danh sách cột ra của nút con dưới SubPlan và không hiện trong văn bản kế hoạch. Như vậy phép quét không thấy được đúng loại lỗi mà evals.yaml (E1/E2, AC-2 'không SubPlan chứa app.allowed') giao cho nó bắt. Thêm nữa, dòng 426-428 nuốt mọi lỗi 42501 và không có assert nào về số bảng thật sự lấy được kế hoạch, cũng không kiểm `read.size > 0`. Nếu mọi bảng bị từ chối thì ca vẫn xanh mà không đo gì. Kết quả rỗng ở đây chưa chứng minh được điều gì.
- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): mot-lan chỉ dò chữ 'InitPlan', không gắn InitPlan với app.allowed** — `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts:500` · medium · AC: AC-4
  evals.yaml E1/E7 (AC-4) hứa: 'kế hoạch của STATUS_EVENTS dưới vai ứng dụng có InitPlan chứa app.allowed'. Assert ở dòng 500, `expect(at063.some((l) => /InitPlan/.test(l))).toBe(true)`, chỉ kiểm chữ InitPlan có mặt ở bất kỳ dòng nào của kế hoạch. Nó không kiểm cây con của InitPlan có gọi app.allowed, và cũng không kiểm Filter tham chiếu đúng tham số do InitPlan đó trả về. Vì `plan()` chạy EXPLAIN không VERBOSE, nút Result dưới InitPlan không in biểu thức, nên phần 'chứa app.allowed' của lời hứa không được đo. Bất kỳ câu con hằng nào khác sinh ra InitPlan (ví dụ một luật khác được bọc) cũng làm assert này xanh. Assert không có thông điệp ghim, và không có đối chứng 'DB dừng 062 không có InitPlan'.
- **Hình dạng 3 (assert chuỗi có mặt trong khi lời hứa là quan hệ): thông điệp rò rỉ tự ghép tên luật từ tên bảng, nên chiều đỏ không chứng minh được việc nêu đúng luật** — `tests/db/hoi-quyen-mot-lan-moi-luat.db.test.ts:262` · low · AC: AC-1
  evals.yaml E1 hứa chiều đỏ '→ rows of another company visible: <bảng>.<luật>', tức là thông điệp phải nêu đúng luật đã bỏ vế company_id. Nhưng `reads()` dựng thông điệp bằng `` `rows of another company visible: ${t}.${t}_read` `` (dòng 262): tên luật được ghép từ tên bảng và không lấy từ luật thật nào. Ca đỏ ở dòng 476-483 làm hỏng `listing_events_read` rồi so với chuỗi 'listing_events.listing_events_read'. Ca này xanh chỉ vì tên luật trùng với khuôn `${t}_read`. Nếu làm hỏng một luật khác của cùng bảng, thông điệp vẫn y như vậy. Assert chỉ ghim một chuỗi cố định theo bảng, không đo quan hệ giữa thông điệp và luật bị đổi.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **Gate 1 card still shows the scope before Hỏi-2 and before the recount (50 rules on 22 tables, OOS-2 forbids changing Today's read, no AC-7)**
  Người dùng thấy gì: Thẻ chủ kho đọc vẫn ghi phạm vi cũ (ít luật hơn, chưa có việc viết lại câu đọc trạng thái của Hôm nay). Người đọc có thể tưởng vòng làm vượt phạm vi, dù chủ kho đã duyệt phần đó.
  Căn cứ: Chỉ làm người đọc hiểu lệch, không ảnh hưởng ai được xem gì hay dữ liệu, và sửa lại thẻ thì rẻ.
  file: `_acceptance/doc-moc-nhac-nhanh-e10-cua/card-plain.json`
  severity: low
  Đề xuất: known-limits

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
