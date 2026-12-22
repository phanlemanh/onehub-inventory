# Chiều đỏ của các phép đo NT-D

Mỗi dòng dưới là một chỗ cố ý làm hỏng mã (`rang/pha.json`). Bộ thử `rang/hai-chieu.mjs` làm hỏng đúng chỗ ấy trong một bản chép của
kho, chạy phép đo, đòi phép đo đỏ và nói đúng câu đã ghi; trả mã về thì phép đo xanh lại. Tất cả 85 chỗ:

- E1 tới E10, E16, E17 ở mã `74fc97da6` trên Mac Studio, 16:29Z tới 17:47Z ngày 22/12: 81 chỗ đỏ đúng câu, mười hai phép đo xanh lại.
  Ba chỗ làm hỏng của lượt đầu (hai ở E6, mốc của E16) là lỗi của chính bộ thử, đã sửa rồi chạy lại trọn E6 và E16.
- E11 và E12 ở mã `759659712` trên Mini M6-01, 11:05Z ngày 22/12: 4 chỗ đỏ đúng câu. Hai phép đo ấy xanh ở `74fc97da6`.
- Hai ca cũ của DT-5 và chỗ phá điều kiện ghi: `ca-cu-dt-5.md`.

## E1

```text
settled «Khu đô thị Sông Mẫu» though the title row says another
initials «SM» settled without a question
sheet «B» lost to the file name
one project with three subdivisions still asked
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
```

## E7

```text
cell «980tr» read as billions
price computed from the area
an old unit was read over what the price column says
«Giá công ty» was taken for a unit's name
«Giá (VNĐ)» was read as a unit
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
