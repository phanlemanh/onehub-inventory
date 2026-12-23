# Chiều đỏ của các phép đo NT-D

Mỗi dòng dưới là một chỗ cố ý làm hỏng mã (`rang/pha.json`). Bộ thử `rang/hai-chieu.mjs` làm hỏng đúng chỗ ấy trong một bản chép của
kho, chạy phép đo, đòi phép đo đỏ và nói đúng câu đã ghi; trả mã về thì phép đo xanh lại. Tất cả 97 chỗ, đo lại trước vòng 4 trên Mac
Studio ngày 22 và 23/12, mã sản phẩm của `b94c9f7aa` (các commit sau chỉ đổi bài kiểm và bộ thử):

- E1, E7, E6, E9: đỏ đúng câu ở lượt đầu, xanh lại.
- E2, E3, E5, E8, E10, E16, E17: 28 chỗ đỏ đúng câu lúc 01:32Z, xanh lại.
- E4, E18: năm chỗ của lượt đầu không ra đúng câu, đều do bài kiểm và bộ thử (lệnh hẹp thiếu cổng cơ sở dữ liệu, bài hết giờ trước khi
  nói câu của nó, chỗ phá chạy thiếu lần nạp đứng trước). Sửa ở `5fdda90cb` và `56589ae20`; chạy lại đỏ đúng câu, xanh lại.
- E19: lượt đầu đỏ giả, vì cây chép thiếu các tệp máy vẽ ngoài git nên không bài trình duyệt nào khởi động; cây lành cũng đỏ nên bộ thử
  lộ ra. Bộ thử nay chép các tệp ấy. Đo lại phần 360-1: cây lành xanh 333 bài
  (01:44Z), cây hỏng đỏ ba bài, gồm đúng bài đã ghim (01:45Z).
- E12: 2 chỗ đỏ đúng câu, xanh lại. E11: 2 chỗ đỏ đúng câu lúc 01:50Z; lượt cây lành của E11 dừng giữa chừng, vì nó chạy lại trọn
  `tests/db` đã xanh ở `b94c9f7aa` lúc 00:46Z và vòng 4 đo lại chính nó.
- Hai ca cũ của DT-5 và chỗ phá điều kiện ghi: `ca-cu-dt-5.md`.

## E1

```text
settled «Khu đô thị Sông Mẫu» though the title row says another
initials «SM» settled without a question
sheet «B» lost to the file name
a project only the last imports name was taken without a word from anybody
work area beat the file name
project guessed from nothing
a formula's error was read as a word of the file
a formula's error was filled in like an empty cell
rows of a sheet still asked about took the file's project
the door refuses the machine's own guess
the door refuses the machine's own guess
gia-cot-gom-thue
```

## E2

```text
unanswered guess was sent as settled
1 write before apply, expected 0
project row is not the shared project field
preview call carries no context
```

## E3

```text
row 201 has no project
batch 2 wrote with another context
blank context wrote kind
```

## E4

```text
a later import wiped what an earlier one said
undo removed a work area another import still uses
an import that finished at the same time failed
work area kept from an unfinished import
undone import still guessed
guessed Sông, the last import chose Đồi
a project nobody confirmed was written
```

## E5

```text
row 0 with a price became a group
group row 0 made a unit
row 4 kept the project of the group above
row 2 lost its project at a subdivision row
a note row ended the group
lost the kind of the first group row
```

## E6

```text
unit LK05-12 moved to another project
row 5 of sheet «Đồi Mẫu» has project «null»
row 201 lost the group of row 190
two open listings on one unit after an import
a unit without a listing was held back
two open listings on one unit from two passes at once
two open listings on one unit after an add by hand
two open listings on one unit after a record is saved
an assignment did not wait for the pass
a formula's error became a name
rows of a sheet still asked about were written with the file's project
a unit kept the match of an undone import
a unit kept the match of an undone import
a unit with a listing kept the project of an undone import
an undo took a project a person had said
an undo took a project another import said as well
an undo left a unit otherwise than if the import had never run
an undo took a project another import said as well
an undo took a project another import said by its name
an undo left a unit otherwise than if the import had never run
two open listings on one unit after a listing is moved
```

## E7

```text
cell «980tr» read as billions
price computed from the area
an old unit was read over what the price column says
«Giá cộng đồng» was taken for a unit's name
«Giá (₫)» was not read
«Giá bán (triệu đô)» gave a unit nobody said
«450» was taken for a price nobody confirmed
a price per square metre was read in billions
```

## E8

```text
company cell «Biệt thự» overwritten without an answer
stories written before «Lấy»
formula error taken as an empty cell
direction supplemented
the company's «Biệt thự», not answered, was not written as said
a question nobody answered changed the company's word
the stories were looked for in a column of days
the stories were looked for in a column of days
«Mua 1 tặng 1» says null stories
```

## E9

```text
filled project reads as from the file
catalog value hidden by a supplemented one
answered stories replaced by the catalog
catalog value copied into the listing
edited value still says supplemented
a source moved a value the machine never supplies
the edit state shows the supplied kind over the catalog's
an undo lost the subdivision or who said it
the edit state shows the supplied kind
the kind picked by hand was not sent
```

## E10

```text
the model input changed with the context
```

## E11

```text
company_work_areas: row security not forced
company B guessed from company A
```

## E12

```text
project of LK01-01 reads —, expected Khu đô thị Sông Mẫu
phân khu of LK01-01 reads —, expected Khu Bến Thuyền
```

## E16

```text
old test changed outside the table: tests/nhap-excel-chu.test.ts
old tests ran 2, expected at least 3
```

## E17

```text
price per square metre written as a whole price
row 201 price written as billions, expected millions
row 1 written in an old unit
```

## E18

```text
a third press waits too
the others wait while the codes are looked up
matched by a code that is no longer the company's
nothing says the add is waiting
nothing says the undo is waiting
a second press was sent
```

## E19

```text
AC-2 · the browser: a phone is told to use a computer
```
