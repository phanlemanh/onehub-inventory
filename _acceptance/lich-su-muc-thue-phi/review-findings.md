# Review findings: lich-su-muc-thue-phi (round 3)

## Trong hợp đồng

- **Hình dạng 4 (assertion âm tính một mình): «không «…» trong khung» kiểm bằng một nhãn không có ở đâu trong sản phẩm** — `src/modules/company-config/ui/fee-versions-part.test.tsx:117` · medium · AC: AC-6
  Ca cac-muc-12-o có dòng `expect(within(frame).queryByLabelText(/Việc khác/)).toBeNull();`, ý là khung «Các mức đã áp» không có nút «…». Chuỗi «Việc khác» không xuất hiện ở đâu trong src/: nút «…» của phần Thuế phí mang aria-label `C.more(name)` = `Việc với ${name}` (fee-copy.ts:23, fee-part.tsx:242). Vì vậy lệnh truy vấn này luôn trả null, dù khung có vẽ nút «…» hay không. Ca này không có đối chứng dương (chưa từng cho thấy truy vấn ấy bắt được nút «…» thật ở khung các khoản) và không ghim thông điệp. Lời hứa «không «…» trong khung» của E6 (evals.yaml) nên ở lớp unit chưa được đo. Ca e2e-db versionsProblems có đo đúng qua `[data-slot="fee-more"]`, nhưng ca đó không nằm trong lệnh E6 của chay.sh.
- **Hình dạng 5 (tuyên quét lớp nhưng ô trùng điểm-case): ô gia-trang-chi-tiet của lua-ghi-10-o đo lại lối ô Giá chào, bỏ sót lối ghi thật của trang chi tiết** — `tests/db/lich-su-muc-thue-phi.db.test.ts:771` · medium · AC: AC-3
  Ma trận AC-3 tuyên «10 lối ghi», trong đó có «đổi giá ở trang chi tiết», và E3 ghi «mỗi lối ghi qua cửa thật của nó (… API trang chi tiết …)». Ô `sets("gia-trang-chi-tiet", priced, () => patch("LA", priced, { field: "listPrice", listPrice: 3_500_000_000 }))` gửi đúng thân `{field:"listPrice"}` như ô gia-tren-o, tức cùng một lối. Lời chú thích (dòng 768) nói trang chi tiết «chỉ gửi { field: "details" }», nhưng ở HEAD điều này không còn đúng. Commit 297a68be (VP10-4) thêm lối `{ field: "record", listPrice, unitAttributes, details }` (listings-http.ts:111-122), và listing-record-edit.tsx:266-269 gửi listPrice qua lối này khi sửa giá ở hồ sơ. Lối `record` không có ô nào đo price_set_at. Bộ đếm vẫn ra `count === 10` vì một phần tử của lớp được thay bằng bản lặp của ô khác.

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New entity FeeScheduleVersion has no owning module in architecture/modules.yaml**
  Người dùng thấy gì: Nguoi dung khong thay gi khac di. Chi la so cai nha chua ghi ro bo phan nao giu du lieu lich su muc thue phi, nen nguoi sua code sau nay co the lung tung.
  Căn cứ: Chi anh huong nguoi lam code, khong mat du lieu, khong anh huong man hinh, them mot dong vao so la xong va rat re.
  file: `architecture/modules.yaml`
  severity: medium
  Đề xuất: known-limits

- **Hand-written FeeScheduleVersion interface reuses the generated entity's name with a different shape**
  Người dùng thấy gì: Nguoi dung khong thay anh huong. Chi co nguy co nguoi lap trinh nham hai kieu du lieu cung ten khi sua sau nay.
  Căn cứ: Khong anh huong man hinh hay du lieu, chi la rui ro bao tri; sua rat re nhung cung co the de den dot don dep sau.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: medium
  Đề xuất: known-limits

- **FeeScheduleVersion.yaml points code.tests at a file with no tests for its rules**
  Người dùng thấy gì: Nguoi dung khong thay gi. Chi la ghi chu trong mo hinh nghiep vu tro nham tep kiem thu, ai lan theo se tim khong ra bai kiem tra.
  Căn cứ: Chi la ghi chu sai, khong anh huong nguoi dung hay du lieu, sua rat re bat cu luc nao.
  file: `ontology/entities/FeeScheduleVersion.yaml`
  severity: low
  Đề xuất: known-limits

- **Undoing a price edit moves the listing to the fee version now in force, so Về tay does not come back**
  Người dùng thấy gì: Neu sau khi doi muc thue phi, nguoi dung sua gia mot can roi bam Hoan tac, gia tro lai nhu cu nhung Ve tay lai tinh theo muc moi va mat dau muc cu. Nguoi dung co the dat lai gia de tinh lai, nhung khong quay ve dung con so cu.
  Căn cứ: Con so Ve tay doi so voi mong doi nhung khong mat du lieu goc, va hop dong da coi dat lai gia la cach chuyen sang muc moi; sua can doi lai cach luu moc thoi gian nen khong re.
  file: `db/migrations/024_lich_su_muc_thue_phi.sql`
  severity: medium
  Đề xuất: known-limits

- **A price edit in the grid does not refresh Về tay or the new «theo mức …» line, which still show the old version**
  Người dùng thấy gì: Sau khi sua gia ngay tren bang, cot Ve tay va dong theo muc van hien con so cu cho den khi tai lai trang. Nguoi dung tai lai la thay dung.
  Căn cứ: Chi hien tam sai den khi tai lai, khong mat du lieu, nguoi dung tu go duoc; loi nay co tu truoc nhanh nay.
  file: `src/modules/listings/ui/use-listing-cell-edit.tsx`
  severity: medium
  Đề xuất: known-limits

- **Comparing version starts at millisecond precision assigns a price set in the same millisecond, just before a save, to the new version**
  Người dùng thấy gì: Hiem khi, neu mot gia duoc dat va muc moi duoc luu trong cung mot phan nghin giay, gia do co the bi tinh theo muc moi du dat truoc.
  Căn cứ: Gan nhu khong xay ra trong thuc te, anh huong mot tin, khong mat du lieu va nguoi dung dat lai gia la xong; sua ton cong hon hau qua.
  file: `src/modules/company-config/fee-schedule.ts`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 (assertion âm tính một mình): ô nhap-lai assert «giữ nguyên» khi lần ghi không chạm tin, nhưng cặp phá thử pha-thu-bo-ep-old lại ghim vào ô này**
  Người dùng thấy gì: Nguoi dung khong thay anh huong. Chi la mot bai kiem tra bao loi sai cho o khi thu pha, nen bang chung ghi ban sai cho kiem tra nao bat loi.
  Căn cứ: Hanh vi van duoc kiem tra o mot bai khac, chi sai ghi chu bang chung; sua re nhung khong cap bach.
  file: `tests/db/lich-su-muc-thue-phi.db.test.ts`
  severity: medium
  Đề xuất: known-limits

## Chưa adversarial-verify (refuter chết)

⚠ Cụm ngoài vùng phủ: 3/9 lỗi rơi vào file không bộ đo nào phủ (architecture/modules.yaml, tests/db/lich-su-muc-thue-phi.db.test.ts) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
