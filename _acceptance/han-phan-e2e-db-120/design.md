# Thiết kế: hạn 150 phút cho các phần của e2e-db

## Số đo

Thời gian cả việc, đọc từ GitHub ở sáu lượt CI ngày 26 và 27/12.

| Lượt | `co-phien-1440-1` | `co-phien-1440-2` |
|---|---|---|
| `main` 26/12 (`121be6504`) | 81 phút | 42 phút |
| `main` 27/12 (`868eafaa6`) | 84 phút, đỏ | 61 phút |
| PR 455 của ZL-3, 26/12 (`05cc5ede9`) | bị dừng ở phút 90 | 82 phút, đỏ |
| PR 455 của ZL-3, 27/12 (`eca1f2418`), bản đã vào `main` | 86 phút, xanh | 81 phút, xanh |
| PR 460, 27/12 (`6165c1f2b`) | bị dừng ở phút 90 | 73 phút, xanh |
| `main` 27/12 (`b2fa5ee9c`, lượt 52123072274) | bị dừng ở phút 90 | 79 phút, xanh |
| Ước cho bản ấy trên máy chậm nhất đã gặp | khoảng 109 phút | khoảng 97 phút |

Dòng cuối là ước tính làm trước lượt 27/12, ghép từ giờ thật của từng bài ở nhiều lượt, không phải một lượt trọn.

PR 460 bị dừng khi còn khoảng 300 ca, nhưng đó không phải nửa công việc: bài chậm đứng đầu danh sách. Ở PR 455, 350 ca đầu mất
74 phút, hơn 300 ca sau chỉ mất 10 phút. PR 460 tới ca 350 ở phút 83, chậm hơn 12%, nên trọn phần ước khoảng 97 phút.

Hai phần chạy bài cơ sở dữ liệu cũng chạm hạn:

| Lượt | `cach-ly-bai-db` | `bai-db-1` |
|---|---|---|
| PR 455, 27/12 (`eca1f2418`, lượt 52107661268) | 70 phút, xanh | 65 phút, xanh |
| `main` 27/12 (`b2fa5ee9c`, lượt 52123072274) | bị dừng ở phút 90 | 89 phút 29 giây, xanh |

Trong hai phần bị dừng của lượt 52123072274 không có ca nào đỏ trước lúc dừng. `co-phien-1440-1` dừng ở ca 545 trên 675; 130 ca
còn lại mất chưa tới 5 phút ở lượt xanh, nên trọn phần ước khoảng 95 phút. `cach-ly-bai-db` thì khác: 36 tệp đã xong chậm gấp 1,73
lần lượt xanh, còn 33 tệp chưa xong. Phần còn lại chậm gấp 1,4 tới 1,9 lần thì trọn phần là 114 tới 124 phút. **Vậy gặp máy chậm như lượt này,
hạn 120 có thể vẫn cắt `cach-ly-bai-db`; hạn 150 còn dư khoảng 26 phút.** Các con số trọn phần đều là ước, không phải đo.

## Cách sửa

1. **Chủ kho** sửa trên nhánh của PR, tệp `.github/workflows/ci.yml`: trong khối `e2e-db-phan`, `timeout-minutes` từ 90 thành
   150. Lời ghi: `ci: raise the ceiling of the e2e-db parts to 150 minutes`. Lời mặc định
   «Update ci.yml» của GitHub làm việc `conventional-commits` đỏ. Nếu muốn, sửa cùng lúc dòng chú thích 113 thành:
   `  # inputs. Ceiling 90 minutes for the key job and the total, 150 for each part (owner, 2026-12-28).`
2. **Máy** áp `rang/bai-kiem.patch` lên `tests/ci-yml-patch.test.ts` (sau khi hồ sơ được duyệt; hiện nhánh chưa mang phần này):
   - một hằng `PART_CEILING` cho hạn của phần;
   - khối «(AC-5)» đòi đúng số của từng việc, và phá cả ba việc thay cho một;
   - phép đọc các phần (dùng ở «(1W-1)» và «(HP-3)») đòi hạn mới.

Bài kiểm mới đỏ khi `ci.yml` còn 90, và bài kiểm cũ đỏ khi `ci.yml` đã là 150. Vì vậy hai việc phải ở cùng một PR.

Thứ tự: chủ kho sửa **trước** vòng chấm. Sửa sau thì kết quả chấm không còn nói về đúng cây ấy.

Không chọn:

- Giữ 120 như lời chủ kho tối 27/12: đủ cho phần 1440 theo số ước, nhưng có thể vẫn cắt `cach-ly-bai-db` trên máy chậm. Đây là lối thay, đã soạn sẵn.
- Nâng cả ba việc lên 150: hai việc kia chạy vài phút, thêm giờ chỉ làm chậm lúc báo treo.
- Bỏ hẳn hạn: một phần bị treo sẽ giữ máy tới 6 giờ.
- Chia 1440 thành ba ngay: phần 1440 dài nhất của lượt 27/12 giảm từ 84 còn khoảng 57 phút (chưa tính ZL-3), nhưng cần đổi
  `db/scripts/**` (hạng T3). Hàng gần giống nhất tốn khoảng 19 giờ máy và ba vòng chấm. Để sau 31/12.

## Phép đo

- `rang/chay.sh E1` chạy bài kiểm thật của kho.
- `rang/chay.sh E2` và `E3` gọi `rang/so-sanh.mjs`. Gốc so luôn tìm bằng `git merge-base HEAD origin/main`, không ghi cứng mã nào.
- Khi hàng đã vào `main`, lịch sử của gốc ấy có lần ghi đưa thay đổi vào: phép đo so lần ấy với cha của nó,
  in rõ mã. Hàng khác đổi tiếp hai tệp này, kể cả đổi con số 150, thì E2 và E3 không đỏ oan. E1 thì đọc cây đang chấm, nên đổi số sẽ đỏ.
- Mỗi chiều đỏ chỉ phá chữ đã đọc vào bộ nhớ, không ghi tệp nào.

## Giới hạn

- Phép đo đọc con số trong `ci.yml`, không chờ một lượt CI thật vượt 90 phút. Lượt đầu tiên vượt 90 mà vẫn chạy tới cùng mới là
  bằng chứng trọn; đó có thể là bất kỳ lượt nào gặp máy chậm.
- Bản vá phải vào nhánh trong một lần ghi. Chia làm hai lần thì E3 vẫn xanh trên nhánh, nhưng sẽ đỏ khi chạy lại sau khi hàng đã
  vào `main`.
- Muốn đổi một chữ trong bài kiểm thì phải đổi cả `rang/bai-kiem.patch`, vì E3 so từng byte.
- `ci.yml` nằm trong nhóm tệp cổng bỏ qua khi xét bằng chứng cũ. Vì vậy phải chạy lại `rang/chay.sh E2` ở đúng lần ghi sẽ gộp,
  ngay trước khi gộp.
