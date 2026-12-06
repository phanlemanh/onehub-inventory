# Review findings: lich-su-muc-thue-phi (round 4)

## Trong hợp đồng

- **Tuyên quét LỚP nhưng chỉ có điểm-case (hình 5): ca chuyen-doi-ve-tay-bang khai so «mọi tin của bộ mẫu + bảng ca», nhưng chỉ duyệt 72 tin tự chèn** — `tests/db/lich-su-muc-thue-phi.db.test.ts:186` · medium · AC: AC-7
  Ma trận viết trước trong evals.yaml (AC-7) ghi «mọi tin của bộ mẫu + bảng ca». Expected của E7 đòi «in số tin = số tin của bộ mẫu + bảng ca». Test thì dựng `world(..., 21)`, mà world (tests/db/bang-quyen-world.ts) không chèn listing nào, và test không gọi seedSampleInventory. Vòng `for (const l of listings)` chỉ đi qua mảng `listings` do chính test chèn (3 sàn × 6 trạng thái × 4 điều kiện), không đọc mọi dòng của bảng listings sau migration. Hằng ghim `expect(compared).toBe(STATUSES.length * CONDITIONS.length * 3)` = 72 không có phần bộ mẫu. Lớp «mọi tin» đã khai không được duyệt: tin của bộ mẫu không có mặt, và một tin nào nằm ngoài mảng tự chèn cũng không bị so.
- **Tuyên ma trận nhưng thiếu ô (hình 5): ve-tay-giu-sau-doi-muc chỉ đọc tin của B một lần, không đủ 3 thời điểm như ma trận AC-4** — `tests/e2e-db/lich-su-muc-thue-phi.spec.ts:506` · medium · AC: AC-4
  Ma trận viết trước trong evals.yaml ghi «AC-4: 5 tin (X, Y, Z, W, tin của B) × 3 thời điểm (trước đổi mức · sau đổi mức · sau đặt lại X) = 15 ô». Expected của E4 ghi «tin của B 2,895 tỷ suốt». Trong scenarioE4, tin của B chỉ được đọc một lần, ở bước 5 sau cùng: `seeAmount(other, b, X, ..., "san B mac dinh")`. Hai ô B×«trước đổi mức» và B×«sau đổi mức» không có. Tổng vẫn đúng 15 lần seeAmount, nhưng chỉ do trùng số: X và Y mỗi tin đọc 4 lần (thêm mốc «sau Y dat gia»), Z và W mỗi tin 3 lần, B 1 lần. Tổng không khớp từng ô của ma trận, và test cũng không đếm hay in số ô. Lời hứa «B không đổi suốt» khi sàn A đổi mức (tức sàn A đổi mức không làm lệch sàn B) chưa được đo ở hai thời điểm.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new entity FeeScheduleVersion has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Nguoi dung khong thay gi khac. Chi la danh sach module trong kho chua ghi ben nao giu khai niem lich su muc thue phi, nen nguoi sua code sau nay co the lung tung.
  Căn cứ: Khong anh huong nguoi dung va khong mat du lieu; chi la ghi chu kien truc, bo sung sau rat re.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **A hand-written FeeScheduleVersion type has the same name as the generated domain type but a different shape**
  Người dùng thấy gì: Nguoi dung khong thay khac biet. Trong code co hai kieu cung ten nhung khac dang, de nham khi sua sau nay.
  Căn cứ: Chi la rui ro bao tri cho nguoi viet code, khong lam sai so lieu nao tren man hinh, sua sau van re.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: medium
  Đề xuất: known-limits

- **The 'mức cũ' rule lives in src/app and compares schedules differently from fee-store**
  Người dùng thấy gì: Hom nay dau 'muc cu' tren can van hien dung. Nhung luat so sanh hai muc nam o hai cho, nen sau nay sua mot noi co the lam hai noi lech nhau.
  Căn cứ: Hien chua sai voi nguoi dung va khong mat du lieu; chi la nguy co lech ve sau, sua som thi re hon sua muon.
  file: `src/app/(app)/inventory-fees.ts`
  severity: medium
  Đề xuất: known-limits

- **readFeeItems is exported but nothing uses it**
  Người dùng thấy gì: Nguoi dung khong thay gi. Co mot ham doc khoan phi khong ai dung, chi lam code dai hon.
  Căn cứ: Khong co hau qua nao voi nguoi dung va xoa di rat re bat cu luc nao, khong dang mo viec rieng.
  file: `src/modules/company-config/fee-store.ts`
  severity: low
  Đề xuất: wont-fix

- **The two new glossary rows are cut off from the table by a blank line**
  Người dùng thấy gì: Hai thuat ngu moi trong bang thuat ngu co the hien thanh mot doan chu roi thay vi hai dong cua bang. Nguoi dung cuoi khong thay trang nay.
  Căn cứ: Chi anh huong cach hien tai lieu noi bo, noi dung van co du va sua chi mot dong trong.
  file: `ontology/glossary.md`
  severity: low
  Đề xuất: known-limits

- **Assertion âm-tính-một-mình (hình 4): ô 'nhap-lai' của lua-ghi-10-o đúng sẵn vì lần ghi không chạm tới tin, nên pha-thu-bo-ep-old không thể làm nó đỏ**
  Người dùng thấy gì: Hanh vi cho nguoi dung van dung: nhap lai tep voi gia cu khong doi thoi diem dat gia. Chi la bai kiem tra o nay khong bat duoc loi neu sau nay co nguoi lam hong quy tac do.
  Căn cứ: Khong sai voi nguoi dung hom nay; chi la luoi an toan thieu mot mat, bo sung sau khong mat du lieu.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 3/8 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
