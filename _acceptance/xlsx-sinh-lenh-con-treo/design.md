# Thiết kế — xlsx-sinh-lenh-con-treo

Ngày 2026-12-10 · dãy C, đợt studio · hạng T2 · mặt `tests`.

## Vấn đề

`tests/fixtures/nhap-excel/xlsx-sinh.ts` nén phần ≥ 1 MiB của tệp `.xlsx` mẫu trong một lệnh con Node:
`execFileSync(process.execPath, ["-e", …], { input: raw })`. Dữ liệu đi qua stdin, lệnh con đọc `readFileSync(0)` tới hết
dòng nhập, và lời gọi không có giới hạn thời gian.

Lần treo có ghi ở `_acceptance/pyyaml-tuy-chon/decisions.jsonl` dòng `d-20261207T042328Z-29`: lệnh con chờ hết dòng nhập
trong khi đầu ghi vẫn bị một tiến trình thợ vitest giữ, 36 phút ở 0% CPU, phải kill tay. Giám sát nói nó đã làm treo
lượt chấm hai lần.

`execFileSync` chặn vòng lặp sự kiện, nên giới hạn thời gian của ca vitest (`SLOW = 120_000` ở
`tests/nhap-tep-qua-nhieu-dong.test.ts`) không bao giờ nổ được trong lúc lệnh con treo. Chỉ một giới hạn đặt trên chính
lệnh con mới cắt được nó.

## Cách sửa (chỉ `xlsx-sinh.ts`)

1. **Bỏ đường stdin.** Phần lớn được ghi ra một tệp tạm riêng cho mỗi lần nén, đặt thẳng trong thư mục tạm của hệ điều
   hành, tên mang pid, số thứ tự và một mã ngẫu nhiên. Không tạo thư mục: kho chỉ cho tạo thư mục tạm qua `tempDir()`
   (`tests/support/temp-dir.ts`), mà hàm ấy gắn móc của vitest, nên ném lỗi khi Playwright nạp tệp mẫu từ một tiến trình
   thừa hưởng biến `VITEST`. Lệnh con đọc theo đường dẫn ở `argv`, stdin của nó là `ignore`. Tệp tạm bị xoá ở `finally`,
   ở cả ca xong, ca quá hạn và ca lệnh con lỗi.
2. **Giới hạn thời gian.** Hằng có tên `CHILD_LIMIT_MS = 90_000`, nằm dưới giới hạn 120 giây của ca vitest, để lỗi có tên
   hiện ra trước; ca 1.600.000 dòng mất khoảng 30 giây cả hàm khi máy đang chạy bộ kiểm khác (đo 2026-12-10), nên 90 giây
   còn khoảng ba lần dư. Quá hạn thì `execFileSync` cắt lệnh con bằng `SIGKILL` (`killSignal`), và hàm ném `ChildDeflateTimeout`
   nêu tệp mẫu, cỡ phần và giới hạn. Lệnh con lỗi vì lý do khác thì ném lỗi nêu tệp mẫu, cỡ phần và mã thoát.
3. **Cửa cho bài kiểm.** Hàm `deflateInChild(raw, { limitMs, script, tmpRoot })` được xuất ra: bài kiểm truyền giới hạn
   ngắn, một lệnh con giả và một thư mục tạm riêng để đếm tệp sót. `xlsxOf` vẫn gọi nó với giá trị mặc định.
4. **Byte không đổi.** Lệnh con vẫn dùng đúng bản cài fflate mà `createRequire(import.meta.url).resolve("fflate")` trỏ
   tới, cùng `deflateSync(input, { level: 9 })`.

## Bài kiểm mới: `tests/xlsx-sinh-gioi-han.test.ts`

Chạy trong `make check` như mọi bài kiểm đơn vị.

- Quá hạn: lệnh con giả ngủ 5 giây và không in gì, giới hạn 300 ms. Phải ném `ChildDeflateTimeout`; pid trong lỗi không
  còn sống (`process.kill(pid, 0)` ném `ESRCH`). Không khẳng định thời gian sát nút. Bỏ giới hạn thì lệnh con giả tự
  thoát sau 5 giây, không lỗi nào được ném, và ca đỏ với thông điệp ghim.
- Không qua stdin: lệnh con giả in ra stdin của nó có phải ống hay không và cỡ tệp ở `argv[2]`. Phải: không phải ống, cỡ
  tệp bằng cỡ phần.
- Tệp tạm không sót: với `tmpRoot` riêng, sau ca xong, ca quá hạn và ca lệnh con thoát mã 3, thư mục ấy rỗng.
- Byte không đổi: một phần ≥ 1 MiB dựng từ `manyNumbers`; đầu ra của `deflateInChild` bằng từng byte đầu ra của
  `deflateSync(raw, { level: 9 })` nạp bằng `createRequire` từ đúng đường fflate mà lệnh con dùng.

Bằng chứng ngoài bộ kiểm (điều kiện 2 của giám sát): SHA-256 của `xlsxOf([{ name: "Bảng hàng", rows: manyNumbers(1600000) }])`
đo bằng `_acceptance/xlsx-sinh-lenh-con-treo/rang/bam.mts`, trước và sau khi sửa, cùng máy, cùng N.

Byte thô của `xlsxOf` KHÔNG lặp lại được giữa hai lần chạy: fflate ghi giờ hiện tại vào trường giờ và ngày DOS của mỗi mục
zip (`node_modules/fflate/lib/node.cjs`: `f.mtime == null ? Date.now() : f.mtime`). Ngày 2026-12-10 hai lần chạy liền trên
mã chưa sửa cho hai băm khác nhau, và không lần nào ra băm `7711020…` đo ngày 2026-12-08. Vì vậy lệnh đo đặt về 0 đúng hai
trường ấy (đầu mục cục bộ, offset 10–13; thư mục trung tâm, offset 12–15) rồi mới băm; mọi byte khác giữ nguyên. Băm trước
khi sửa, đo 2026-12-10 trên HEAD `c45f8ae9` (`xlsx-sinh.ts` trùng từng byte với `870dec6d`), Mac Studio, node v24.16.0,
fflate 0.8.3, hai lần liền ra cùng một số: `a8baee62ba46c976c4f5c86531a843aa8a424a24d6afa871f871c08985f36d26`
(10007033 byte).

## Ngoài phạm vi

- `tests/e2e-db/nhap-excel.spec.ts` (người gọi, không sửa).
- `tests/fixtures/nhap-excel/tao.mjs` và các tệp `.xlsx` đã có.
- Đổi thư viện nén, hay nén trong cùng tiến trình.

## Đặc tả UX

Không có: việc không chạm màn nào (sổ `descope` «bỏ đặc-tả-UX»).

## Hai câu chờ chủ kho

```mermaid
flowchart LR
  H1["Hỏi-1 · so băm AC-4<br/>(xlsxOf ghi Date.now() vào zip)"] --> A1["Khuyên: đặt về 0 hai trường giờ<br/>lúc đo, trong rang/bam.mts<br/>giá: không bắt bản sửa đổi giờ zip"]
  H1 --> B1["Lối khác: ghim mtime trong xlsxOf<br/>giá: mọi tệp mẫu đổi trường giờ,<br/>ngoài câu giao của hàng"]
  H2["Hỏi-2 · CHILD_LIMIT_MS<br/>(chậm nhất đo được 32,6 s;<br/>ca vitest 120 s)"] --> A2["Khuyên: 90 s<br/>dư 2,8 lần"]
  H2 --> B2["60 s<br/>dư 1,8 lần — dễ cắt nhầm"]
  H2 --> C2["110 s<br/>chỉ cách 120 s mười giây"]
```
