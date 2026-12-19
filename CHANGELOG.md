# Changelog

All notable changes to this project are documented here.
This file is maintained automatically by release-please from Conventional Commits.

## [0.2.0](https://github.com/phanlemanh/onehub-inventory/compare/onehub-inventory-v0.1.0...onehub-inventory-v0.2.0) (2026-12-19)


### Features

* **contacts:** the erase box says the true outcome however the Team Lead closes it (row 18f) ([7517c3d](https://github.com/phanlemanh/onehub-inventory/commit/7517c3d7240db2ff804372847feed4f6ed52958c))
* **db:** catalog columns for lot and road (DT-4) ([2b33cd9](https://github.com/phanlemanh/onehub-inventory/commit/2b33cd9c0fa2fafb4a0782459489d267ddb136fe))
* **imports:** limit AI column suggestions per company (NT-K) ([584c7dc](https://github.com/phanlemanh/onehub-inventory/commit/584c7dce76c5c1a4dc22bcb702f92ddc88aa4aea))
* **listings:** one-line inventory toolbar with a status button and «Hiển thị» ([26d209e](https://github.com/phanlemanh/onehub-inventory/commit/26d209e435e3671f849476705e7accd3f61d9dd1))
* **listings:** show and find the full unit code on Bảng hàng (BH-2) ([535e52d](https://github.com/phanlemanh/onehub-inventory/commit/535e52d6ef11242056202e176fef2f6d0ca42a8b))
* **ontology:** DT-4 lot, road, address and pending project concepts ([9b848e5](https://github.com/phanlemanh/onehub-inventory/commit/9b848e5c0a28ef62945303f6f0ea3fda021a19e9))
* **ontology:** lot, road and street number on units and rows (DT-4) ([f2dccd7](https://github.com/phanlemanh/onehub-inventory/commit/f2dccd7dd721914339ed69b5b59fc54f7f1d1727))
* **ontology:** pending project of a company (DT-4) ([8387218](https://github.com/phanlemanh/onehub-inventory/commit/8387218b7ca4174a3ff7499d66702795a2b0b80d))
* **ontology:** unit subtypes and their field sets (DT-4) ([87acdb9](https://github.com/phanlemanh/onehub-inventory/commit/87acdb93f3558d1e9e1bcae5fc8666dd25067978))


### Bug Fixes

* **acceptance:** BH-1 round measurement record for the signed UI round ([881f688](https://github.com/phanlemanh/onehub-inventory/commit/881f68841bd4fc31c4ceb8320fca4a0fbd7dc781))
* **acceptance:** DT-4 round 1 findings — one-sentence glossary, tighter E11, E12 pin ([312fd05](https://github.com/phanlemanh/onehub-inventory/commit/312fd0560bcce149b3bb2ba2dedda7b811461660))
* **deploy:** run the isolation suite on production too ([fa13846](https://github.com/phanlemanh/onehub-inventory/commit/fa13846af08d6074c871e0f169d68c230fa6c845))
* **e2e:** the 7 s hidden-block break watches the document, not &lt;html&gt; (CM-5) ([19b86fe](https://github.com/phanlemanh/onehub-inventory/commit/19b86fe53cda76637f0bfaaa79514d4df82db629))
* **imports:** send a plain word after an honorific as typed in a column name, never in a cell ([0e05fb9](https://github.com/phanlemanh/onehub-inventory/commit/0e05fb985117db33922fec057a4a532d7ac0a356))
* **imports:** tighten the AI-send tests and undo large imports in one statement ([bc32c80](https://github.com/phanlemanh/onehub-inventory/commit/bc32c803dd68b7bb87061091ab70bc6a75232682))
* **inventory:** coming back to a place follows it; fold arrows are 24 px (BH-1) ([b4879e0](https://github.com/phanlemanh/onehub-inventory/commit/b4879e013eef16a89248f1f84f4d09b118df6a47))
* **inventory:** fold arrows take the column's 28 px button size and show their name on hover (BH-1) ([3be5b43](https://github.com/phanlemanh/onehub-inventory/commit/3be5b4314852fff38a220c1087bd70bf27548ea3))
* **listings:** a low-rise suggestion carries its project to the grid ([fb4e7a0](https://github.com/phanlemanh/onehub-inventory/commit/fb4e7a0d3614a6423253c55ac6c2dbb744afbee0))
* **listings:** a low-rise unit opened with its project filters the project by whole name ([b54a513](https://github.com/phanlemanh/onehub-inventory/commit/b54a51399b9b83b0e8ebd4dac87273f1cbce0967))
* **listings:** a matched pending unit shows its catalog unit's code ([f140d00](https://github.com/phanlemanh/onehub-inventory/commit/f140d00ff655516338c160128abfa9a8a71f763f))
* **listings:** keep BH-4's toolbar on one line beside the record, fix its first browser runs ([4bc1112](https://github.com/phanlemanh/onehub-inventory/commit/4bc1112e834d6d9bddd8a8b03792cb9aadc12ed3))
* **listings:** the palette tells low-rise twins apart by project ([199ee53](https://github.com/phanlemanh/onehub-inventory/commit/199ee5368024133020e3b0d93a5581bcb8281d47))
* **listings:** the unit search answers its wire type only ([3b50f92](https://github.com/phanlemanh/onehub-inventory/commit/3b50f926b37d5f99c708dc53aba578b503b95815))


### Performance Improvements

* **catalog:** index company codes by unit so the inventory reads 5,000 coded units in time ([32ab131](https://github.com/phanlemanh/onehub-inventory/commit/32ab131feef21e3eb4e2219d521d0cd650d77101))
* **imports:** retire the pending units of an undone import in one statement ([32ec8d0](https://github.com/phanlemanh/onehub-inventory/commit/32ec8d0e7cdafa9c25f4a7c898ede993b5d4a308))

## 0.2.0 — in plain words

- On a phone (below 768 px) the inventory is a full-width list of listing cards with a sticky toolbar, a filter sheet with sort and filter chips, and the full-screen record on tap; the table is unchanged from 768 px (row 2b).
- The shared grid has no region search box: filter by the always-shown row of boxes under the column headers; column filters and the top bar's ⌘K box ignore Vietnamese marks (row 2e).
- Saved views no longer keep search text: migration 011 drops the stored chữ tìm from old views (owner ruling 2026-11-13, rows 2c and 2e).

## 0.1.0 (2026-11-09)

- Repository set up from the team template.
