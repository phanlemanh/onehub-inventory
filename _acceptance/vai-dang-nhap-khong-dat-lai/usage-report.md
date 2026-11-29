### S4 round 1 — wf_bfaccacc-0a9 (13 agent, 50,793 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 13 | 9,332 | 26 | 510,760 | 115 |
| review:measurement | claude-opus-5-5 | 7 | 8,059 | 14 | 211,684 | 88 |
| synthesize:report | claude-sonnet-5-5 | 2 | 6,738 | 4 | 29,450 | 37 |
| review:invariants | claude-opus-5-5 | 11 | 6,735 | 24 | 361,973 | 82 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,670 | 6 | 48,416 | 333 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 5 | 4,119 | 10 | 63,667 | 739 |
| triage | claude-sonnet-5-5 | 2 | 3,889 | 4 | 20,538 | 26 |
| machine:npx vitest run tools/deploy --coverage.e | claude-haiku-5-5 | 2 | 3,268 | 4 | 19,067 | 179 |
| machine:make check | claude-haiku-5-5 | 2 | 1,077 | 4 | 15,642 | 230 |
| machine:DB_LANE=${DB_LANE:-d} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 1,015 | 4 | 19,139 | 10 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,005 | 4 | 19,027 | 13 |
| machine:node _acceptance/vai-dang-nhap-khong-dat | claude-haiku-5-5 | 2 | 548 | 4 | 19,081 | 4 |
| capture:provenance | claude-sonnet-5-5 | 2 | 338 | 4 | 14,432 | 4 |


wall: 1050s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 4,670 | 48,416 | 333 | 08:45:27 | 08:51:00 |
| review | 3 | 24,126 | 1,084,417 | 117 | 08:45:27 | 08:47:23 |
| machine | 6 | 11,032 | 155,623 | 982 | 08:45:27 | 09:01:49 |
| triage | 1 | 3,889 | 20,538 | 27 | 09:01:49 | 09:02:15 |
| capture | 1 | 338 | 14,432 | 4 | 09:02:16 | 09:02:19 |
| synthesize | 1 | 6,738 | 29,450 | 37 | 09:02:20 | 09:02:56 |

- **claude-opus-5-5**: 3 agent · 31 calls · out 24,126 · in 64 · cache_read 1,084,417 · cache_create 172,343
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 15,635 · in 18 · cache_read 112,836 · cache_create 116,350
- **claude-haiku-5-5**: 6 agent · 15 calls · out 11,032 · in 30 · cache_read 155,623 · cache_create 123,022

### S4 round 2 — wf_6d0f1cca-20c (14 agent, 38,936 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:invariants | claude-opus-5-5 | 16 | 8,287 | 34 | 550,303 | 106 |
| review:bugs | claude-opus-5-5 | 12 | 5,539 | 26 | 421,903 | 129 |
| synthesize:report | claude-sonnet-5-5 | 4 | 5,486 | 8 | 105,008 | 35 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,603 | 6 | 47,813 | 295 |
| machine:npx vitest run tools/deploy --coverage.e | claude-haiku-5-5 | 2 | 3,508 | 4 | 18,858 | 172 |
| review:measurement | claude-opus-5-5 | 6 | 2,485 | 12 | 142,976 | 34 |
| triage | claude-sonnet-5-5 | 2 | 2,128 | 4 | 17,856 | 17 |
| machine:make check | claude-haiku-5-5 | 2 | 1,680 | 4 | 15,433 | 208 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 3 | 1,546 | 6 | 22,629 | 670 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,071 | 4 | 18,818 | 10 |
| machine:bash _acceptance/vai-dang-nhap-khong-dat | claude-haiku-5-5 | 2 | 825 | 4 | 18,868 | 8 |
| refute:len-ban.mjs | claude-sonnet-5-5 | 3 | 808 | 6 | 33,251 | 9 |
| machine:node _acceptance/vai-dang-nhap-khong-dat | claude-haiku-5-5 | 2 | 626 | 4 | 18,872 | 4 |
| capture:provenance | claude-sonnet-5-5 | 2 | 344 | 4 | 14,223 | 4 |


wall: 954s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 16,311 | 1,115,182 | 132 | 09:15:34 | 09:17:46 |
| baseline | 1 | 4,603 | 47,813 | 295 | 09:15:34 | 09:20:29 |
| machine | 6 | 9,256 | 113,478 | 887 | 09:15:34 | 09:30:21 |
| triage | 1 | 2,128 | 17,856 | 17 | 09:30:21 | 09:30:39 |
| refute | 1 | 808 | 33,251 | 10 | 09:30:39 | 09:30:48 |
| capture | 1 | 344 | 14,223 | 4 | 09:30:48 | 09:30:52 |
| synthesize | 1 | 5,486 | 105,008 | 35 | 09:30:52 | 09:31:27 |

- **claude-opus-5-5**: 3 agent · 34 calls · out 16,311 · in 72 · cache_read 1,115,182 · cache_create 157,013
- **claude-sonnet-5-5**: 5 agent · 14 calls · out 13,369 · in 28 · cache_read 218,151 · cache_create 132,895
- **claude-haiku-5-5**: 6 agent · 13 calls · out 9,256 · in 26 · cache_read 113,478 · cache_create 119,538

### S4 round 3 — wf_195418ca-33e (13 agent, 43,962 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:invariants | claude-opus-5-5 | 18 | 10,067 | 38 | 791,176 | 128 |
| review:measurement | claude-opus-5-5 | 8 | 6,058 | 16 | 226,570 | 69 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,743 | 4 | 29,400 | 31 |
| review:bugs | claude-opus-5-5 | 11 | 4,855 | 24 | 297,477 | 64 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 4,601 | 6 | 47,873 | 290 |
| triage | claude-sonnet-5-5 | 2 | 3,676 | 4 | 20,297 | 26 |
| machine:npx vitest run tools/deploy --coverage.e | claude-haiku-5-5 | 2 | 3,504 | 4 | 18,890 | 160 |
| machine:make check | claude-haiku-5-5 | 2 | 1,172 | 4 | 15,465 | 195 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,156 | 4 | 18,850 | 10 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,151 | 8 | 42,880 | 652 |
| machine:bash _acceptance/vai-dang-nhap-khong-dat | claude-haiku-5-5 | 2 | 888 | 4 | 18,900 | 9 |
| machine:node _acceptance/vai-dang-nhap-khong-dat | claude-haiku-5-5 | 2 | 661 | 4 | 18,904 | 5 |
| capture:provenance | claude-sonnet-5-5 | 2 | 430 | 4 | 14,255 | 4 |


wall: 919s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 20,980 | 1,315,223 | 128 | 10:09:11 | 10:11:18 |
| baseline | 1 | 4,601 | 47,873 | 290 | 10:09:11 | 10:14:00 |
| machine | 6 | 8,532 | 133,889 | 858 | 10:09:11 | 10:23:28 |
| triage | 1 | 3,676 | 20,297 | 26 | 10:23:28 | 10:23:54 |
| capture | 1 | 430 | 14,255 | 4 | 10:23:54 | 10:23:58 |
| synthesize | 1 | 5,743 | 29,400 | 31 | 10:23:58 | 10:24:29 |

- **claude-opus-5-5**: 3 agent · 37 calls · out 20,980 · in 78 · cache_read 1,315,223 · cache_create 152,913
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 14,450 · in 18 · cache_read 111,825 · cache_create 115,738
- **claude-haiku-5-5**: 6 agent · 14 calls · out 8,532 · in 28 · cache_read 133,889 · cache_create 120,843
