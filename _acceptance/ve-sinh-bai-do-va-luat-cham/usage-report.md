### S4 round 3 — wf_cb17f757-a42 (32 agent, 122,225 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:measurement | claude-opus-5-5 | 21 | 24,959 | 42 | 2,069,223 | 239 |
| review:bugs | claude-opus-5-5 | 31 | 20,715 | 66 | 2,215,321 | 305 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 15,555 | 6 | 81,824 | 85 |
| synthesize:report | claude-sonnet-5-5 | 2 | 14,341 | 4 | 46,372 | 80 |
| review:conventions | claude-opus-5-5 | 20 | 13,048 | 40 | 957,830 | 140 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 6 | 4,719 | 12 | 94,046 | 814 |
| triage | claude-sonnet-5-5 | 2 | 3,983 | 4 | 22,725 | 27 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 2,440 | 4 | 20,690 | 118 |
| refute:kiem-vung.mjs | claude-sonnet-5-5 | 5 | 1,779 | 10 | 92,518 | 17 |
| machine:make check | claude-haiku-5-5 | 2 | 1,688 | 4 | 16,769 | 206 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,639 | 4 | 20,398 | 21 |
| refute:kiem.mjs | claude-sonnet-5-5 | 3 | 1,290 | 6 | 41,110 | 12 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,188 | 4 | 20,430 | 157 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,171 | 4 | 20,380 | 129 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,068 | 4 | 20,333 | 218 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,061 | 4 | 20,267 | 11 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 944 | 4 | 20,378 | 118 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 932 | 4 | 6,988 | 460 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 917 | 4 | 20,330 | 276 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 836 | 4 | 20,330 | 26 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 764 | 4 | 20,333 | 17 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 749 | 4 | 20,331 | 23 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 745 | 4 | 20,329 | 154 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 743 | 4 | 20,328 | 66 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 738 | 4 | 20,333 | 20 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 726 | 4 | 20,333 | 19 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 678 | 4 | 20,329 | 6 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 666 | 4 | 20,329 | 15 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 610 | 4 | 20,323 | 7 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 608 | 4 | 20,324 | 280 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 590 | 4 | 20,330 | 18 |
| capture:provenance | claude-sonnet-5-5 | 2 | 335 | 4 | 15,560 | 4 |


wall: 1158s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 15,555 | 81,824 | 86 | 06:46:28 | 06:47:53 |
| machine | 23 | 26,220 | 524,961 | 1030 | 06:46:28 | 07:03:38 |
| review | 3 | 58,722 | 5,242,374 | 324 | 06:47:57 | 06:53:21 |
| triage | 1 | 3,983 | 22,725 | 27 | 07:03:38 | 07:04:05 |
| refute | 2 | 3,069 | 133,628 | 17 | 07:04:05 | 07:04:21 |
| capture | 1 | 335 | 15,560 | 4 | 07:04:21 | 07:04:26 |
| synthesize | 1 | 14,341 | 46,372 | 80 | 07:04:26 | 07:05:46 |

- **claude-opus-5-5**: 3 agent · 72 calls · out 58,722 · in 148 · cache_read 5,242,374 · cache_create 336,510
- **claude-sonnet-5-5**: 6 agent · 17 calls · out 37,283 · in 34 · cache_read 300,109 · cache_create 210,494
- **claude-haiku-5-5**: 23 agent · 50 calls · out 26,220 · in 100 · cache_read 524,961 · cache_create 456,739
### S4 round 4 (wf_980e04c0-047) — wf_980e04c0-047 (29 agent, 106,650 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 27 | 24,994 | 54 | 2,145,260 | 260 |
| review:measurement | claude-opus-5-5 | 19 | 15,635 | 38 | 1,342,719 | 158 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 14,942 | 6 | 80,507 | 81 |
| synthesize:report | claude-sonnet-5-5 | 2 | 13,269 | 4 | 47,502 | 76 |
| review:conventions | claude-opus-5-5 | 14 | 10,196 | 28 | 701,362 | 106 |
| triage | claude-sonnet-5-5 | 2 | 5,076 | 4 | 23,113 | 35 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 5 | 2,772 | 10 | 76,257 | 717 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 2,417 | 4 | 20,883 | 108 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,571 | 4 | 6,988 | 514 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 1,143 | 4 | 20,623 | 142 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,076 | 4 | 20,460 | 11 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 970 | 4 | 20,526 | 202 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 941 | 4 | 20,523 | 246 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 920 | 4 | 20,526 | 18 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 913 | 4 | 20,523 | 27 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 872 | 4 | 20,526 | 19 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 848 | 4 | 20,571 | 112 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 829 | 4 | 20,573 | 119 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 792 | 4 | 20,522 | 7 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 767 | 4 | 20,517 | 243 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 762 | 4 | 20,524 | 24 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 736 | 4 | 20,526 | 19 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 734 | 4 | 20,522 | 15 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 702 | 4 | 20,521 | 64 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 685 | 4 | 20,523 | 17 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 676 | 4 | 20,522 | 144 |
| machine:node _acceptance/ve-sinh-bai-do-va-luat- | claude-haiku-5-5 | 2 | 576 | 4 | 20,516 | 6 |
| machine:make check | claude-haiku-5-5 | 2 | 497 | 4 | 16,962 | 200 |
| capture:provenance | claude-sonnet-5-5 | 2 | 339 | 4 | 15,753 | 4 |


wall: 1044s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 14,942 | 80,507 | 81 | 08:57:28 | 08:58:49 |
| machine | 22 | 22,199 | 490,634 | 928 | 08:57:28 | 09:12:56 |
| review | 3 | 50,825 | 4,189,341 | 279 | 08:58:54 | 09:03:32 |
| triage | 1 | 5,076 | 23,113 | 35 | 09:12:56 | 09:13:31 |
| capture | 1 | 339 | 15,753 | 4 | 09:13:31 | 09:13:35 |
| synthesize | 1 | 13,269 | 47,502 | 76 | 09:13:35 | 09:14:52 |

- **claude-opus-5-5**: 3 agent · 60 calls · out 50,825 · in 120 · cache_read 4,189,341 · cache_create 311,876
- **claude-sonnet-5-5**: 4 agent · 9 calls · out 33,626 · in 18 · cache_read 166,875 · cache_create 162,903
- **claude-haiku-5-5**: 22 agent · 47 calls · out 22,199 · in 94 · cache_read 490,634 · cache_create 440,751
### S4 round 5 (wf_5f390c13-7a9) — wf_5f390c13-7a9 (9 agent, 61,276 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:measurement | claude-opus-5-5 | 19 | 18,978 | 38 | 1,404,019 | 183 |
| review:bugs | claude-opus-5-5 | 27 | 17,472 | 56 | 2,255,374 | 228 |
| synthesize:report | claude-sonnet-5-5 | 2 | 8,359 | 4 | 46,898 | 45 |
| review:conventions | claude-opus-5-5 | 20 | 7,635 | 40 | 1,167,393 | 110 |
| triage | claude-sonnet-5-5 | 2 | 4,010 | 4 | 21,207 | 28 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,917 | 8 | 47,409 | 738 |
| machine:make check | claude-haiku-5-5 | 2 | 1,549 | 4 | 16,783 | 163 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,006 | 4 | 20,281 | 10 |
| capture:provenance | claude-sonnet-5-5 | 2 | 350 | 4 | 15,574 | 4 |


wall: 989s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 44,085 | 4,826,786 | 229 | 09:18:20 | 09:22:09 |
| machine | 3 | 4,472 | 84,473 | 911 | 09:18:20 | 09:33:31 |
| triage | 1 | 4,010 | 21,207 | 28 | 09:33:31 | 09:33:59 |
| capture | 1 | 350 | 15,574 | 4 | 09:34:00 | 09:34:04 |
| synthesize | 1 | 8,359 | 46,898 | 45 | 09:34:04 | 09:34:49 |

- **claude-opus-5-5**: 3 agent · 66 calls · out 44,085 · in 134 · cache_read 4,826,786 · cache_create 319,086
- **claude-sonnet-5-5**: 3 agent · 6 calls · out 12,719 · in 12 · cache_read 83,679 · cache_create 109,920
- **claude-haiku-5-5**: 3 agent · 8 calls · out 4,472 · in 16 · cache_read 84,473 · cache_create 78,542
