### S4 round 1 — wf_01f31787-b97 (14 agent, 25,576 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,168 | 6 | 50,028 | 27 |
| synthesize:report | claude-sonnet-5-5 | 2 | 3,614 | 4 | 25,599 | 22 |
| review:bugs | claude-opus-5-5 | 7 | 2,785 | 16 | 206,552 | 31 |
| review:measurement | claude-opus-5-5 | 3 | 2,614 | 6 | 50,538 | 27 |
| ui:E3 | claude-sonnet-5-5 | 4 | 2,114 | 8 | 220,567 | 15 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 2,068 | 4 | 20,441 | 11 |
| review:conventions | claude-opus-5-5 | 6 | 2,004 | 12 | 144,710 | 21 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 3 | 1,481 | 6 | 25,779 | 690 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 1,305 | 4 | 20,441 | 22 |
| machine:npm run build | claude-haiku-5-5 | 2 | 975 | 4 | 21,350 | 16 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 864 | 4 | 20,476 | 7 |
| triage | claude-sonnet-5-5 | 2 | 775 | 4 | 19,108 | 7 |
| machine:make check | claude-haiku-5-5 | 2 | 466 | 4 | 16,885 | 178 |
| capture:provenance | claude-sonnet-5-5 | 2 | 343 | 4 | 16,639 | 4 |


wall: 918s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 4,168 | 50,028 | 27 | 07:34:12 | 07:34:39 |
| review | 3 | 7,403 | 401,800 | 32 | 07:34:12 | 07:34:44 |
| ui | 1 | 2,114 | 220,567 | 16 | 07:34:12 | 07:34:27 |
| machine | 6 | 7,159 | 125,372 | 885 | 07:34:12 | 07:48:57 |
| triage | 1 | 775 | 19,108 | 7 | 07:48:57 | 07:49:04 |
| capture | 1 | 343 | 16,639 | 4 | 07:49:04 | 07:49:08 |
| synthesize | 1 | 3,614 | 25,599 | 22 | 07:49:08 | 07:49:30 |

- **claude-sonnet-5-5**: 5 agent · 13 calls · out 11,014 · in 26 · cache_read 331,941 · cache_create 190,873
- **claude-opus-5-5**: 3 agent · 16 calls · out 7,403 · in 34 · cache_read 401,800 · cache_create 104,217
- **claude-haiku-5-5**: 6 agent · 13 calls · out 7,159 · in 26 · cache_read 125,372 · cache_create 134,017
### S4 round 2 — wf_7b932a83-a42 (11 agent, 24,726 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 10 | 4,297 | 20 | 287,260 | 50 |
| synthesize:report | claude-sonnet-5-5 | 2 | 4,144 | 4 | 25,548 | 26 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 3,539 | 8 | 47,860 | 667 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 3,030 | 6 | 46,162 | 21 |
| review:conventions | claude-opus-5-5 | 5 | 2,525 | 10 | 95,390 | 27 |
| machine:make check | claude-haiku-5-5 | 2 | 1,743 | 4 | 19,979 | 171 |
| review:measurement | claude-opus-5-5 | 4 | 1,636 | 8 | 85,521 | 19 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 1,296 | 4 | 20,041 | 22 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,108 | 4 | 20,735 | 10 |
| triage | claude-sonnet-5-5 | 2 | 1,070 | 4 | 18,749 | 9 |
| capture:provenance | claude-sonnet-5-5 | 2 | 338 | 4 | 16,024 | 4 |


wall: 888s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 8,458 | 468,171 | 51 | 07:53:25 | 07:54:16 |
| machine | 4 | 7,686 | 108,615 | 849 | 07:53:25 | 08:07:34 |
| baseline | 1 | 3,030 | 46,162 | 21 | 07:53:25 | 07:53:47 |
| triage | 1 | 1,070 | 18,749 | 10 | 08:07:34 | 08:07:44 |
| capture | 1 | 338 | 16,024 | 4 | 08:07:44 | 08:07:47 |
| synthesize | 1 | 4,144 | 25,548 | 26 | 08:07:47 | 08:08:13 |

- **claude-opus-5-5**: 3 agent · 19 calls · out 8,458 · in 38 · cache_read 468,171 · cache_create 103,069
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 8,582 · in 18 · cache_read 106,483 · cache_create 108,419
- **claude-haiku-5-5**: 4 agent · 10 calls · out 7,686 · in 20 · cache_read 108,615 · cache_create 93,276

### S4 round 3 — wf_e186cd26-cc3 (14 agent, 26,020 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| synthesize:report | claude-sonnet-5-5 | 5 | 4,184 | 10 | 136,401 | 26 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,118 | 6 | 49,150 | 26 |
| ui:E3 | claude-sonnet-5-5 | 4 | 2,820 | 8 | 221,219 | 21 |
| review:bugs | claude-opus-5-5 | 7 | 2,687 | 14 | 207,599 | 29 |
| review:conventions | claude-opus-5-5 | 6 | 2,492 | 12 | 124,137 | 26 |
| review:measurement | claude-opus-5-5 | 5 | 2,039 | 10 | 107,043 | 24 |
| machine:make check | claude-haiku-5-5 | 2 | 1,729 | 4 | 16,455 | 159 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,489 | 8 | 46,606 | 671 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 1,174 | 4 | 20,011 | 19 |
| machine:npm run build | claude-haiku-5-5 | 2 | 986 | 4 | 20,120 | 9 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 769 | 4 | 20,046 | 6 |
| triage | claude-sonnet-5-5 | 2 | 597 | 4 | 17,637 | 6 |
| machine:bash _acceptance/dang-nhap-bao-thieu-ma- | claude-haiku-5-5 | 2 | 592 | 4 | 20,011 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 344 | 4 | 15,409 | 3 |


wall: 875s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 4,118 | 49,150 | 26 | 08:15:06 | 08:15:33 |
| ui | 1 | 2,820 | 221,219 | 21 | 08:15:06 | 08:15:27 |
| review | 3 | 7,218 | 438,779 | 30 | 08:15:06 | 08:15:36 |
| machine | 6 | 6,739 | 143,249 | 840 | 08:15:06 | 08:29:06 |
| triage | 1 | 597 | 17,637 | 6 | 08:29:06 | 08:29:12 |
| capture | 1 | 344 | 15,409 | 3 | 08:29:12 | 08:29:15 |
| synthesize | 1 | 4,184 | 136,401 | 26 | 08:29:16 | 08:29:42 |

- **claude-sonnet-5-5**: 5 agent · 16 calls · out 12,063 · in 32 · cache_read 439,816 · cache_create 189,611
- **claude-opus-5-5**: 3 agent · 18 calls · out 7,218 · in 36 · cache_read 438,779 · cache_create 109,561
- **claude-haiku-5-5**: 6 agent · 14 calls · out 6,739 · in 28 · cache_read 143,249 · cache_create 130,864
