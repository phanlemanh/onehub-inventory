# Changelog

All notable changes to this project are documented here.
This file is maintained automatically by release-please from Conventional Commits.

## [0.2.0](https://github.com/phanlemanh/onehub-inventory/compare/onehub-inventory-v0.1.0...onehub-inventory-v0.2.0) (2027-01-02)


### Features

* **contacts:** owners and contacts are saved in one place, and from the keyboard ([d0fdd4b](https://github.com/phanlemanh/onehub-inventory/commit/d0fdd4b7c020f4b5ed498d8ac5706734158c426b))
* **imports:** hold every column nobody knows until a person presses keep ([ddc5d11](https://github.com/phanlemanh/onehub-inventory/commit/ddc5d1194ce4d8bcb67b0eeb69c22d31b645d2d4))
* **imports:** mask numbers and addresses typed in unusual forms in a column name ([f3c98e8](https://github.com/phanlemanh/onehub-inventory/commit/f3c98e8a089e22ef2df7b03cad1245a29f2ea8ae))
* mask numbers and addresses typed in unusual forms in a column name ([80f4be1](https://github.com/phanlemanh/onehub-inventory/commit/80f4be1e840cd4113280bc9784b3865cb20675a8))
* **sharing:** leave a field with a contact out of the text built for a customer ([49c68b7](https://github.com/phanlemanh/onehub-inventory/commit/49c68b745d997f8566076c743d65694407f124f1))
* **sharing:** send units to one buyer through the brokerage's Zalo, and read what was sent (ZL-8) ([271dc09](https://github.com/phanlemanh/onehub-inventory/commit/271dc09cc3332ab5dc42a3eb8a3ba30222fd3888))


### Bug Fixes

* **acceptance:** what other rows changed in the old tests is not read as a change of row NQ-F ([01a089f](https://github.com/phanlemanh/onehub-inventory/commit/01a089f2bc25e3ff44719bd3964bca58851c91e5))
* **contacts:** holding Enter in the owner part presses one button once ([d6dd591](https://github.com/phanlemanh/onehub-inventory/commit/d6dd591cb2e82272be0ce1d2a33e2c6725111aff))
* **contacts:** one press in the owner part does one thing ([745f60c](https://github.com/phanlemanh/onehub-inventory/commit/745f60cd3751b1d22a3f980e40d433ce6919bb9a))
* **imports:** ask the signed rules which word names an account before a column name leaves ([997e358](https://github.com/phanlemanh/onehub-inventory/commit/997e35896cf90c1d01cac7ee132da8191de01cac))
* **imports:** keep an Excel fraction a number, and end a very wide import ([5b5500a](https://github.com/phanlemanh/onehub-inventory/commit/5b5500a7ec85bf620e92dec3fec9734efa635560))
* **imports:** keep the fee meaning of the price headers on every import ([f6c98ee](https://github.com/phanlemanh/onehub-inventory/commit/f6c98ee77205fb5166289d159e0a5c9bb05fc7b7))
* **imports:** keep the fee meaning of the price headers on every path ([4e39fa0](https://github.com/phanlemanh/onehub-inventory/commit/4e39fa093a9aa8227a1d9704be51926b7ad62f5f))
* **imports:** know a pasted block from a board opened before the price row ([b2ac305](https://github.com/phanlemanh/onehub-inventory/commit/b2ac30579da8583a3ffcdacd444edddbbd6522c1))
* **imports:** leave a column name with a long dash or a space of Word to the signed rules ([499913d](https://github.com/phanlemanh/onehub-inventory/commit/499913d4a5a03ea984e98768f55128619dd0899f))
* **imports:** let one answer on a person's cells decide both the question and the kind ([56a194a](https://github.com/phanlemanh/onehub-inventory/commit/56a194a056f70e712258d7457a86da88e724785e))
* keep the import screen on its step, and the inbox readable beside a record ([c4bffcf](https://github.com/phanlemanh/onehub-inventory/commit/c4bffcff5c10dc25b1e5d06eb9c0e236cb8bf17e))
* **listings:** a table drawn on a phone reads its width again, and the row's measures follow ([2cb32d3](https://github.com/phanlemanh/onehub-inventory/commit/2cb32d3dd2ec97b51996b97859ed7f9d310b652f))
* **listings:** keep typed words while a record is open (row NQ-E) ([102d55a](https://github.com/phanlemanh/onehub-inventory/commit/102d55a88218f25022fac7af39ac2052ba322d22))
* **listings:** the call sheet hears its keys only on top, and a reopened record starts at its name ([d8d2643](https://github.com/phanlemanh/onehub-inventory/commit/d8d26435f6005678dec7fc8ad19a6253a047ef82))
* **listings:** the grid starts anew only for another person or company it can name ([5531428](https://github.com/phanlemanh/onehub-inventory/commit/553142841da439296fb40e450451d27d334918c6))
* **sharing:** widen the contact check of the text built for a customer ([a1d418d](https://github.com/phanlemanh/onehub-inventory/commit/a1d418d0c1b32129119ae9f86f7626512b9de22a))
* the box that closes a sale stands clear of the press that opened it ([0bcfdca](https://github.com/phanlemanh/onehub-inventory/commit/0bcfdca86bbebfb7ef27f36789d7600b85801c6b))
* typed words in an open record stay when the list, the screen or the unit changes (NQ-E) ([0a23539](https://github.com/phanlemanh/onehub-inventory/commit/0a23539c9d34e2b6cc4e78fffdfe2e4286b45d0e))

## 0.2.0 — in plain words

- On a phone (below 768 px) the inventory is a full-width list of listing cards with a sticky toolbar, a filter sheet with sort and filter chips, and the full-screen record on tap; the table is unchanged from 768 px (row 2b).
- The shared grid has no region search box: filter by the always-shown row of boxes under the column headers; column filters and the top bar's ⌘K box ignore Vietnamese marks (row 2e).
- Saved views no longer keep search text: migration 011 drops the stored chữ tìm from old views (owner ruling 2026-11-13, rows 2c and 2e).

## 0.1.0 (2026-11-09)

- Repository set up from the team template.
