# Review findings: hom-nay (round 2)

## Trong hợp đồng

(không có)

## Ngoài hợp đồng — người quyết ở Gate 2

Các lỗi dưới đây nằm ngoài phạm vi đã duyệt ở Cổng Phạm vi và CHƯA qua bác bỏ đối kháng — người quyết, máy không sửa và không chấm thứ máy không được sửa.

- **The new Today rule (price held 10 days or never confirmed) is in code but not in ontology/**
  Người dùng thấy gì: Luat 'gia giu tu 10 ngay' chay dung cho nguoi dung nhung chua duoc ghi vao tai lieu mo hinh nghiep vu. Nguoi dung khong thay gi, nhung nguoi bao tri sau nay co the khong biet luat nay ton tai.
  Căn cứ: Khong anh huong gi toi nguoi dung luc nay, khong mat du lieu, va co the bo sung tai lieu sau voi chi phi thap trong mot viec rieng.
  file: `src/modules/listings/today-queue.ts`
  severity: medium
  Đề xuất: new-contract

- **The «who has Today» role rule is written again with a hard-coded "ListAgent" instead of the shared TODAY_ROLE/hasToday**
  Người dùng thấy gì: Quy tac 'ai co man Hom nay' duoc viet o nhieu cho. Hien nguoi dung thay dung, nhung neu sau nay doi vai thi de sot mot cho va hai man hien khac nhau.
  Căn cứ: Hien tai moi cho cho ket qua giong nhau nen nguoi dung khong bi anh huong, chi la rui ro khi sua sau, va gop lai sau khong ton nhieu.
  file: `src/modules/listings/server.ts`
  severity: low
  Đề xuất: known-limits

- **The action word «Ghi cuộc gọi» and the list name «Gọi chỉnh giá» are hard-coded, the button word twice, instead of coming from labels.yaml**
  Người dùng thấy gì: Chu nut 'Ghi cuoc goi' va ten danh sach 'Goi chinh gia' nam cung trong ma, nen mot san khong the tu doi ten hai chu nay. Nguoi dung van thay chu dung.
  Căn cứ: Nguoi dung van thay dung chu va khong mat gi, chi thieu kha nang tuy bien theo san, sua sau tuong doi re.
  file: `src/modules/workspace/ui/today-copy.ts`
  severity: low
  Đề xuất: known-limits

- **Call result panel saves through the real HTTP door on the sample company, so every save there fails**
  Người dùng thấy gì: Tren ban dung thu voi du lieu mau, bam Luu ket qua cuoc goi se bao loi va khong luu. Ban chay that voi co so du lieu khong bi anh huong.
  Căn cứ: Chi anh huong ban dung thu cho nha phat trien, khong cham nguoi dung that va khong mat du lieu that, de tranh bang cach dung du lieu that.
  file: `src/modules/listings/ui/record-parts/call-result.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 6 (đường dẫn không neo vào cây đang kiểm): bản vá script chấm vòng 2 bỏ chốt cd của lệnh dài và ghi cứng đường dẫn của checkout chính**
  Người dùng thấy gì: Mot so lenh do dai o vong cham lai thu hai co the da chay tren ban ma khac voi ban dang duoc kiem, nen ket qua cua chung chua chac phan anh dung san pham. Nguoi dung cuoi khong thay anh huong truc tiep.
  Căn cứ: Khong anh huong nguoi dung va khong mat du lieu, chi lam giam do tin cay cua bang chung nghiem thu, co the chay lai vong cham de khang dinh.
  file: `_acceptance/hom-nay/evidence/r2b-grader-script.diff`
  severity: medium
  Đề xuất: known-limits

- **Hình dạng 3 (assert «có mặt» thay cho quan hệ): ca 'da-mo-so-5-o' chỉ kiểm dấu khác null, trong khi E11 hứa dấu mang giờ của lần mở muộn nhất**
  Người dùng thấy gì: Bai kiem chi xac nhan co dau 'Da mo so hom nay' chu khong kiem gio hien thi la lan mo muon nhat. Neu co loi, gio tren dau co the sai ma khong ai phat hien.
  Căn cứ: Chua co bang chung gio hien sai, rui ro nho va nguoi dung tu thay duoc, bo sung bai kiem sau re.
  file: `tests/db/hom-nay.db.test.ts`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): 'goi-3-o: mất mạng' khẳng định «nothing is asked» mà không bấm nút nào**
  Người dùng thấy gì: Bai kiem chua chung minh rang khi mat mang thi khong co yeu cau mo so nao duoc gui di, du nut da bi tat. Neu co loi, nguoi dung co the bi mo so ngoai y muon khi mat mang.
  Căn cứ: Nut da bi tat nen kha nang xay ra thap, anh huong nho va tu khac phuc duoc, bo sung bai kiem sau re.
  file: `tests/hom-nay-goi.test.tsx`
  severity: low
  Đề xuất: known-limits

- **Hình dạng 4 (assertion âm tính một mình): 'khong-dau-chu-3-o' đếm `reads === 0` mà không có đối chứng dương cho bộ đếm**
  Người dùng thấy gì: Bai kiem chua chung minh duoc rang nguoi khong phai Dau chu khong bi doc danh sach tu co so du lieu. Neu co loi, he thong co the doc du lieu thua nhung nguoi dung van khong thay danh sach.
  Căn cứ: Man hinh van chan nguoi sai vai nen khong lo du lieu cho nguoi dung, chi la doc thua, bo sung bai kiem sau re.
  file: `tests/db/hom-nay.db.test.ts`
  severity: low
  Đề xuất: known-limits

⚠ Cụm ngoài vùng phủ: 2/8 lỗi rơi vào file không bộ đo nào phủ (_acceptance/hom-nay/evidence/r2b-grader-script.diff, tests/hom-nay-goi.test.tsx) — dừng và quyết: mở rộng hợp đồng hay rút phạm vi.
