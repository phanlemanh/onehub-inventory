# Phá thử — chiều đỏ của các phép đo (S3)

Mỗi lần phá sửa tạm mã trên cây làm việc tại commit 003e65a29, chạy `tests/nhap-tep-co-khong-giu-chu.test.ts`, rồi
`git checkout -- src/modules/imports` để trả mã về. Sau mỗi lần phá, bài chạy lại xanh.

| Lần phá | Sửa tạm | Kết quả | Thông điệp đỏ (mẫu) |
| --- | --- | --- | --- |
| b1 | `markWhole` đọc lại bằng `readYesNo(raw)`, tức theo chữ đầu như cũ | 20 đỏ / 131 | `yes-no read without a question: có 2 ảnh` · `yes-no guessed from inner word: Có, chủ k nghe máy` |
| b2 | `planYesNo` bỏ phần ghi chú (`note = []`) | 24 đỏ / 131 | `yes-no rest lost: Có, chủ k nghe máy` · `yes-no rest lost: có 2 ảnh` |
| b3 | `markWhole` đọc «có» ở cuối ô khi chữ đầu không phải có/không | 16 đỏ / 131 | `yes-no guessed from inner word: chủ nói có` · `yes-no read without a question: chủ k nghe máy, có` |
| b4 | `readYesNoPart` bỏ luật chữ tên trường, mọi chữ sau từ có/không vào ghi chú | 35 đỏ / 131 | `field-name words noted` · `yes-no rest lost: có ảnh` |
| b5 (E4) | bỏ kiểm `personalPart` ở `splitOfText` và ở `splitFacts` | 4 đỏ / 6 | `personal text in note: Có, 0900 000 001` · `personal text in note: Có, chị [Tên] đi vắng` |
| b7 (E5) | trả ba tệp lõi về bản 8561483fc (trước khi sửa) | thoát 1 | `boolean · có dấu phân cách · «Có, chủ đi vắng» → mất` · `mất chữ: 2 dòng` |
| b6 (E2) | `planYesNo` bỏ các phần sau phần đọc | 2 đỏ / 27 | `char lost: có 2 ảnh, thiếu sổ h` (và từng ký tự của «thiếu sổ») |
| b8 (E3) | không phải phá tay: commit d0c0c00a2, trước khi `store.ts` đọc `file.layer`, chạy trên M6-01 | 2 đỏ / 16 do mã (cùng 2 đỏ do bài, xem dưới) | `text lost: «Có, chủ k nghe máy», home dai, lô thường, moi: expected true to be 'absent'` (và lô cuối) |

b8 còn đỏ ở «có 2 sổ» × ghi chú dài, nhưng đó là lỗi của bài: `LONG` dài LIMIT−7 nên «2 sổ» cộng « · » vẫn vừa, mã ghi
đúng. Bài nay dùng `LONG` dài LIMIT−2, để mọi phần ghi chú đều tràn.

Chưa phá: chiều đỏ «tự áp đề xuất» (`status changed without a person`). Hàng này không đụng đường nhận đề xuất của NT-C3,
nên assert chỉ canh rằng `statusTaken` vẫn trống. Biến thể «bản sao của ô bị che» không đỏ ở b5 vì luật bản sao (`twinsOf`) giữ nó nguyên cả ô độc lập với
`personalPart`; nó có ca riêng trong E4.
