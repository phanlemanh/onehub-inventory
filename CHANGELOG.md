# Changelog

All notable changes to this project are documented here.
This file is maintained automatically by release-please from Conventional Commits.

## [0.2.0](https://github.com/phanlemanh/onehub-inventory/compare/onehub-inventory-v0.1.0...onehub-inventory-v0.2.0) (2026-12-12)


### Features

* **db:** owner_calls table for calls to the owner ([c860e7a](https://github.com/phanlemanh/onehub-inventory/commit/c860e7a8a6612e458ab1ed648782133f4c4812f2))
* **fees:** price for a wanted net, rounded up to a million ([1fa63a7](https://github.com/phanlemanh/onehub-inventory/commit/1fa63a77bf0a34fc5b317f43d48c9ae334c63a7c))
* **hom-nay:** Today queue for price calls (row 14) ([24c3d89](https://github.com/phanlemanh/onehub-inventory/commit/24c3d89d7d214a06fcc1d1e233f683f66f5755d2))
* **imports:** read the right sheet and header row, keep formula-error cells, fix the step bar (NT-A) ([94e8192](https://github.com/phanlemanh/onehub-inventory/commit/94e8192d534d253c459285103191700726e5db1f))
* **listings:** calls in the record history, note by owner-phone permission ([76242c8](https://github.com/phanlemanh/onehub-inventory/commit/76242c84cc2dce7de9c6f3bec08d6351d5ec055c))
* **listings:** ghi cuoc goi on the listing record (row 14a) ([b7d1124](https://github.com/phanlemanh/onehub-inventory/commit/b7d1124b7ff5e2af1de2cacbfbc50cf62027dcf0))
* **listings:** save a call to the owner in one transaction ([4970f31](https://github.com/phanlemanh/onehub-inventory/commit/4970f31b15a18cff0199aebd4a316220ea1a524e))
* **nav:** hide «Đã gửi» until row ZL-8 (row 16a) ([82c4768](https://github.com/phanlemanh/onehub-inventory/commit/82c47685533c99c720ed24e75fd8e2ce6b86797d))
* **ontology:** import and low-rise concepts against RESO (NT-F) ([e2012e7](https://github.com/phanlemanh/onehub-inventory/commit/e2012e7ef8714f61e9988faed1259742ea65c95f))
* **ontology:** OwnerCall and its six outcomes ([de10ea1](https://github.com/phanlemanh/onehub-inventory/commit/de10ea1b2668e198341cd23d99ad4a041bbc047f))
* **record:** the call mode of the unit record ([be8c9ac](https://github.com/phanlemanh/onehub-inventory/commit/be8c9acd13438c5607fed79c81a15d131b2c31fd))
* **record:** the call mode's head reads the listing's dates and fee condition ([e0d94b7](https://github.com/phanlemanh/onehub-inventory/commit/e0d94b7397949e135075098aeb3931b8783ba370))
* **record:** width and head rules of the call mode ([ac16c13](https://github.com/phanlemanh/onehub-inventory/commit/ac16c13bd00db8c469928130f2d5eebcec49b4e6))
* **sharing:** a sent link stays as history, row 18 leaves the roadmap (row 16a) ([7ad7dd4](https://github.com/phanlemanh/onehub-inventory/commit/7ad7dd41fbed9e2e6c8e21fc0037debcb6dfca48))
* **sharing:** copy or share a unit's public part for the customer, no link (row 16a) ([1a747c1](https://github.com/phanlemanh/onehub-inventory/commit/1a747c18335692d3a4023806b7bcb82b0749b546))
* **sharing:** photos of a unit come from one listings door (row 16a) ([9885380](https://github.com/phanlemanh/onehub-inventory/commit/9885380a8611aa00aee54876472e0235cb7c1b0c))
* **sharing:** the send panel copies or shares in layout B′, no link (row 16a) ([4d197c7](https://github.com/phanlemanh/onehub-inventory/commit/4d197c75067e51de46a2769bcd24cf1028852a1f))


### Bug Fixes

* **acceptance:** declare the paths E6 reads in e2e-main-het-gio ([74e14d0](https://github.com/phanlemanh/onehub-inventory/commit/74e14d0c3fe27b011b9d56f9610e1a37e11ef161))
* **e2e:** give the Contacts walks over 20 s on main 60 s at 414 too ([27f9d58](https://github.com/phanlemanh/onehub-inventory/commit/27f9d5841e5b93f839f3d6c801275942f0445b35))
* **ghi-cuoc-goi:** declare recordOwnerCall and its owner_calls doors ([94f6c8d](https://github.com/phanlemanh/onehub-inventory/commit/94f6c8d3b0feade5829b9e1bde66603a190952b1))
* **ghi-cuoc-goi:** measure what round 1 found loose, and read history only where Xem does ([5d9cf41](https://github.com/phanlemanh/onehub-inventory/commit/5d9cf41a3fb6123f2201bc061b9015acabcb044e))
* **ghi-cuoc-goi:** no label words in the new comments ([c306d4e](https://github.com/phanlemanh/onehub-inventory/commit/c306d4e74f2ffdd8610c81a6bd83e3a05598486f))
* **ghi-cuoc-goi:** read the call button from the label table ([a9043c6](https://github.com/phanlemanh/onehub-inventory/commit/a9043c63a79c01719ecc0ab8f0e7306884401317))
* **ghi-cuoc-goi:** shorter recordOwnerCall label and its structure row ([c8bd782](https://github.com/phanlemanh/onehub-inventory/commit/c8bd782ddcc143de1ecd2f627914b4bcc4e49b28))
* **ghi-cuoc-goi:** the call mode's parts go through the shared doors ([29f7232](https://github.com/phanlemanh/onehub-inventory/commit/29f7232e82f8e226dccaadbff578ba4b184577c4))
* **ghi-cuoc-goi:** the prototype's discard words come from the label table ([5487a6d](https://github.com/phanlemanh/onehub-inventory/commit/5487a6d2c12177b4fc51ee89e36410b511a6372a))
* **ghi-cuoc-goi:** the typed net holds when the fee condition or rate changes ([571216e](https://github.com/phanlemanh/onehub-inventory/commit/571216eef898cf7914092169fd83caa4b7bda262))
* **ghi-cuoc-goi:** write the E1K record-parts area without a trailing slash ([ec9200a](https://github.com/phanlemanh/onehub-inventory/commit/ec9200a55b0c1fea992f9a353d8f5b3ae5dc6d01))
* **ontology:** name CompanyWorkArea fields as the catalog does ([4f9aa5b](https://github.com/phanlemanh/onehub-inventory/commit/4f9aa5bde080d464e87a2f7aeb9febbb05012d1b))
* **record:** the call mode store is a client module ([79bfe61](https://github.com/phanlemanh/onehub-inventory/commit/79bfe617b16990c45c6608beeddf3490493dcaca))
* **sharing:** a refused photo is not a file, and the send panel's state words show in pictures (row 16a) ([8a1f2a0](https://github.com/phanlemanh/onehub-inventory/commit/8a1f2a0a3af700476ce28091a560638c3c251344))
* **sharing:** each opening of the send panel asks the photo rule again; row 16's menu tests follow Hỏi-3 (row 16a) ([6fff011](https://github.com/phanlemanh/onehub-inventory/commit/6fff0114fa3bea39ef2b270c9148d9c2a95cd010))
* **sharing:** photos are named by the unit's place when sent; tests measure what the page builds (row 16a) ([8219dbd](https://github.com/phanlemanh/onehub-inventory/commit/8219dbde2fd8b5c7029f9d5620ea2609406c7f08))

## 0.2.0 — in plain words

- On a phone (below 768 px) the inventory is a full-width list of listing cards with a sticky toolbar, a filter sheet with sort and filter chips, and the full-screen record on tap; the table is unchanged from 768 px (row 2b).
- The shared grid has no region search box: filter by the always-shown row of boxes under the column headers; column filters and the top bar's ⌘K box ignore Vietnamese marks (row 2e).
- Saved views no longer keep search text: migration 011 drops the stored chữ tìm from old views (owner ruling 2026-11-13, rows 2c and 2e).

## 0.1.0 (2026-11-09)

- Repository set up from the team template.
