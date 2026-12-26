### S4 round 1 — wf_c2fc328e-f1f (19 agent, 95,421 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 19 | 19,684 | 38 | 1,084,452 | 1808 |
| review:bugs | claude-opus-5-6 | 10 | 13,856 | 20 | 1,164,303 | 141 |
| synthesize:report | claude-sonnet-5-6 | 5 | 13,272 | 10 | 300,351 | 78 |
| review:measurement | claude-opus-5-6 | 6 | 13,082 | 12 | 472,073 | 125 |
| review:conventions | claude-opus-5-6 | 7 | 9,535 | 14 | 687,443 | 103 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 6,860 | 6 | 105,469 | 45 |
| ui:E8 | claude-sonnet-5-6 | 6 | 5,620 | 12 | 617,970 | 45 |
| triage | claude-sonnet-5-6 | 2 | 4,044 | 4 | 45,294 | 26 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 2,058 | 4 | 42,524 | 58 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,053 | 4 | 42,256 | 29 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 912 | 4 | 42,524 | 12 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 889 | 4 | 42,524 | 12 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 851 | 4 | 42,524 | 10 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 794 | 4 | 42,524 | 289 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 708 | 4 | 42,524 | 11 |
| machine:bash _acceptance/doi-vai-khong-de-len-nh | claude-haiku-5-5 | 2 | 648 | 4 | 38,770 | 7 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 562 | 4 | 37,721 | 5 |
| capture:provenance | claude-sonnet-5-6 | 2 | 502 | 4 | 37,816 | 8 |
| machine:make check | claude-haiku-5-5 | 2 | 491 | 4 | 3,536 | 576 |


wall: 2935s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 10 | 28,088 | 1,424,158 | 2816 | 22:09:15 | 22:56:11 |
| review | 3 | 36,473 | 2,323,819 | 142 | 22:09:15 | 22:11:38 |
| baseline | 1 | 6,860 | 105,469 | 45 | 22:09:15 | 22:10:01 |
| ui | 1 | 5,620 | 617,970 | 45 | 22:09:15 | 22:10:01 |
| chep-anh | 1 | 562 | 37,721 | 5 | 22:56:12 | 22:56:17 |
| triage | 1 | 4,044 | 45,294 | 26 | 22:56:17 | 22:56:43 |
| capture | 1 | 502 | 37,816 | 9 | 22:56:43 | 22:56:52 |
| synthesize | 1 | 13,272 | 300,351 | 78 | 22:56:52 | 22:58:10 |

- **claude-haiku-5-5**: 11 agent · 39 calls · out 28,650 · in 78 · cache_read 1,461,879 · cache_create 562,517
- **claude-opus-5-6**: 3 agent · 23 calls · out 36,473 · in 46 · cache_read 2,323,819 · cache_create 453,743
- **claude-sonnet-5-6**: 5 agent · 18 calls · out 30,298 · in 36 · cache_read 1,106,900 · cache_create 389,468
### S4 round 2 — wf_fdc147c7-459 (22 agent, 99,989 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 20 | 21,000 | 40 | 1,177,739 | 1766 |
| review:bugs | claude-opus-5-6 | 9 | 13,716 | 20 | 969,032 | 146 |
| review:measurement | claude-opus-5-6 | 5 | 13,384 | 10 | 342,291 | 136 |
| synthesize:report | claude-sonnet-5-6 | 3 | 10,495 | 6 | 125,131 | 58 |
| review:conventions | claude-opus-5-6 | 5 | 8,564 | 12 | 374,393 | 84 |
| ui:E8 | claude-sonnet-5-6 | 9 | 7,479 | 18 | 1,027,422 | 92 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 6,774 | 6 | 106,226 | 45 |
| refute:member-dialogs.tsx | claude-sonnet-5-6 | 4 | 2,373 | 8 | 147,617 | 22 |
| refute:member-dialogs.tsx | claude-sonnet-5-6 | 4 | 2,350 | 8 | 156,881 | 23 |
| refute:doi-vai-mot-cho-goi.test.ts | claude-sonnet-5-6 | 3 | 2,239 | 6 | 100,600 | 20 |
| triage | claude-sonnet-5-6 | 2 | 1,665 | 4 | 43,091 | 12 |
| machine:make check | claude-haiku-5-5 | 3 | 1,261 | 6 | 51,528 | 615 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 1,097 | 4 | 42,760 | 247 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,078 | 4 | 42,663 | 14 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 966 | 4 | 42,760 | 12 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 949 | 4 | 42,760 | 11 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 930 | 4 | 42,760 | 11 |
| machine:bash _acceptance/doi-vai-khong-de-len-nh | claude-haiku-5-5 | 2 | 863 | 4 | 39,177 | 8 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 805 | 4 | 42,760 | 57 |
| machine:DB_LANE=${DB_LANE:-c} DB_PORT=${DB_PORT: | claude-haiku-5-5 | 2 | 750 | 4 | 42,760 | 10 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 749 | 4 | 37,957 | 6 |
| capture:provenance | claude-sonnet-5-6 | 2 | 502 | 4 | 38,157 | 8 |


wall: 2861s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| ui | 1 | 7,479 | 1,027,422 | 92 | 03:52:44 | 03:54:16 |
| baseline | 1 | 6,774 | 106,226 | 45 | 03:52:44 | 03:53:29 |
| machine | 10 | 29,699 | 1,567,667 | 2754 | 03:52:44 | 04:38:38 |
| review | 3 | 35,664 | 1,685,716 | 148 | 03:52:44 | 03:55:12 |
| chep-anh | 1 | 749 | 37,957 | 6 | 04:38:38 | 04:38:43 |
| triage | 1 | 1,665 | 43,091 | 12 | 04:38:44 | 04:38:55 |
| refute | 3 | 6,962 | 405,098 | 24 | 04:38:55 | 04:39:19 |
| capture | 1 | 502 | 38,157 | 8 | 04:39:19 | 04:39:27 |
| synthesize | 1 | 10,495 | 125,131 | 58 | 04:39:27 | 04:40:25 |

- **claude-haiku-5-5**: 11 agent · 41 calls · out 30,448 · in 82 · cache_read 1,605,624 · cache_create 572,851
- **claude-opus-5-6**: 3 agent · 19 calls · out 35,664 · in 42 · cache_read 1,685,716 · cache_create 466,126
- **claude-sonnet-5-6**: 8 agent · 30 calls · out 33,877 · in 60 · cache_read 1,745,125 · cache_create 588,890
