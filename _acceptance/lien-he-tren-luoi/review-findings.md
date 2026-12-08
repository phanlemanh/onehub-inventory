# Review findings: lien-he-tren-luoi (round 8)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **New Vietnamese query key `?loai=` on /contacts, against the English identifier rule the english-route-names row enforced**
  Người dùng thấy gì: Dia chi loc theo loai lien he dung chu tieng Viet, trong khi cac man khac da doi sang tieng Anh. Nguoi dung khong thay khac biet, chi la dia chi khong dong nhat.
  Căn cứ: Khong anh huong chuc nang hay du lieu, nguoi dung khong nhin thay, va doi ten sau nay re neu chu kho muon.
  file: `src/modules/contacts/ui/index.ts`
  severity: low
  Đề xuất: known-limits

- **mergeContacts declares only `table contacts update`, but the merge also reads and writes listing_owners and calls app.contact_phones**
  Người dùng thấy gì: Bang quyen khai thieu mot so bang ma thao tac gop lien he cung cham toi. Hien tai moi vai co quyen deu gop duoc binh thuong.
  Căn cứ: Chua gay loi cho ai; chi co the gay loi khi sau nay chia quyen gop cho vai khac, va luc do se thay ngay va sua duoc.
  file: `ontology/actions.yaml`
  severity: low
  Đề xuất: known-limits

- **Merging two contacts with long notes always fails with an unexplained 400**
  Người dùng thấy gì: Khi gop hai lien he ma ghi chu cong lai dai qua 1000 ky tu, viec gop that bai va man chi bao loi chung chung, khong noi vi sao.
  Căn cứ: Chi xay ra voi ghi chu rat dai, khong mat du lieu, nguoi dung tu go duoc bang cach rut ngan ghi chu roi gop lai.
  file: `src/modules/contacts/contacts-http.ts`
  severity: medium
  Đề xuất: known-limits

- **Merge ignores the 5-number limit, so the merged contact cannot be saved from its record**
  Người dùng thấy gì: Gop hai lien he co the tao ra lien he co hon 5 so; sau do muon sua email hay ghi chu cung bi tu choi cho den khi xoa bot so.
  Căn cứ: Chi gap voi cac cap lien he nhieu so, khong mat du lieu, nguoi dung go duoc bang cach xoa bot so thua.
  file: `src/modules/contacts/contacts-http.ts`
  severity: low
  Đề xuất: known-limits

- **A merged contact's old numbers keep pointing at the kept contact after it drops them**
  Người dùng thấy gì: Sau khi gop, neu nguoi giu lai bo di mot so cu, so do van bi coi la cua nguoi nay: khong the gan cho ai khac va co the gan nham chu nha.
  Căn cứ: Co the gay gan nham nguoi that nhung chi o truong hop hiem (gop roi bo so), can sua o co so du lieu nen khong tu go duoc.
  file: `db/migrations/028_lien_he_tren_luoi.sql`
  severity: medium
  Đề xuất: new-contract

- **Number lookup reports a rate limit, network failure or server error as 'no contact'**
  Người dùng thấy gì: Khi tra cuu so gap loi mang hay bi gioi han luot tra, man hien nhu khong co lien he nao co so do, du that ra co. Nguoi dung co the them lien he trung.
  Căn cứ: De dan toi quyet dinh sai (them trung) ma khong duoc bao, nhung tai lai hay thu lai la thay dung.
  file: `src/modules/contacts/ui/contacts-door.ts`
  severity: medium
  Đề xuất: new-contract

- **Hình dạng 2 — Fixture viết tay đúng khuôn bên đọc: thân 409 mà cửa HTTP của trình duyệt đọc chưa bao giờ lấy từ bộ xử lý thật**
  Người dùng thấy gì: Neu may chu doi cach bao loi trung so, cac bai kiem tra van xanh nhung man co the mat cau "So nay da la cua ...".
  Căn cứ: Khong anh huong nguoi dung hom nay; chi la luoi bao ve yeu, loi neu co se hien ra ngay khi dung that.
  file: `src/modules/contacts/ui/contacts-door.test.ts`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 4 — Assertion âm tính một mình: tiêu đề hứa «cho biết vì sao số bị ẩn, và không có Sửa» nhưng chỉ kiểm nút Hiện số vắng**
  Người dùng thấy gì: Bai kiem tra chua bat duoc truong hop man bo loi giai thich vi sao so bi an hoac van hien nut Sua cho ho so cua nguoi khac.
  Căn cứ: Tac dong nhe, chi la bai kiem tra long; sua sau re nhung khong dang mo viec rieng.
  file: `tests/contacts-screen-ui.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 1 — Đo mã nguồn thay vì đầu ra: «ghep-framed-list» grep dòng import thay vì soát khung đã dựng**
  Người dùng thấy gì: Bai kiem tra khung danh sach phi chi doc chu trong tep nguon, nen co the xanh du khung ve khong dung kieu.
  Căn cứ: Chi la bai kiem tra long, khong anh huong du lieu hay nguoi dung, nguoi xem se thay ngay neu khung sai.
  file: `src/modules/company-config/ui/fee-versions-part.test.tsx`
  severity: low
  Đề xuất: wont-fix

- **Hình dạng 4 — Trần 429 chỉ kiểm phía bị chặn, không kiểm lần thứ 30 còn được trả lời**
  Người dùng thấy gì: Bai kiem tra gioi han tra cuu chi xac nhan luot thu 31 bi chan, khong xac nhan 30 luot dau van duoc tra loi.
  Căn cứ: Bai don vi da kiem dung ranh gioi nen nguy co thap, sua chi ton cong kiem tra va khong dang mo viec.
  file: `tests/db/lien-he.db.test.ts`
  severity: low
  Đề xuất: wont-fix

Cụm ngoài vùng phủ: cluster: n-a (không đo được — không eval nào khai paths, hoặc dưới ngưỡng cụm).
