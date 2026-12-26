### S4 round 2 — wf_3189bdce-933 (21 agent, 113,966 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 19 | 18,498 | 38 | 1,111,500 | 1819 |
| review:measurement | claude-opus-5-6 | 5 | 12,486 | 10 | 393,995 | 136 |
| synthesize:report | claude-sonnet-5-6 | 4 | 11,309 | 10 | 234,967 | 66 |
| review:bugs | claude-opus-5-6 | 6 | 9,823 | 12 | 577,471 | 122 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 8,013 | 6 | 110,891 | 64 |
| ui:E10 | claude-sonnet-5-6 | 7 | 7,831 | 14 | 949,089 | 66 |
| review:conventions | claude-opus-5-6 | 6 | 7,814 | 12 | 476,030 | 87 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 7 | 6,931 | 14 | 316,195 | 439 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 7 | 6,372 | 14 | 315,459 | 482 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,877 | 6 | 96,570 | 23 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,847 | 6 | 96,557 | 26 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,640 | 6 | 96,573 | 30 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,507 | 6 | 96,487 | 31 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,253 | 6 | 96,493 | 36 |
| triage | claude-sonnet-5-6 | 2 | 1,658 | 4 | 42,692 | 14 |
| machine:make check | claude-haiku-5-5 | 2 | 1,633 | 4 | 3,536 | 372 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,092 | 4 | 42,574 | 35 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 2 | 665 | 4 | 39,022 | 37 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 646 | 4 | 37,807 | 6 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 2 | 581 | 4 | 42,558 | 9 |
| capture:provenance | claude-sonnet-5-6 | 2 | 490 | 4 | 38,086 | 11 |


wall: 3430s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 12 | 53,896 | 2,353,524 | 3332 | 06:41:30 | 07:37:02 |
| review | 3 | 30,123 | 1,447,496 | 137 | 06:41:30 | 06:43:47 |
| baseline | 1 | 8,013 | 110,891 | 64 | 06:41:30 | 06:42:34 |
| ui | 1 | 7,831 | 949,089 | 67 | 06:41:30 | 06:42:36 |
| chep-anh | 1 | 646 | 37,807 | 6 | 07:37:02 | 07:37:08 |
| triage | 1 | 1,658 | 42,692 | 14 | 07:37:08 | 07:37:22 |
| capture | 1 | 490 | 38,086 | 11 | 07:37:22 | 07:37:34 |
| synthesize | 1 | 11,309 | 234,967 | 66 | 07:37:34 | 07:38:40 |

- **claude-haiku-5-5**: 13 agent · 58 calls · out 54,542 · in 116 · cache_read 2,391,331 · cache_create 721,865
- **claude-opus-5-6**: 3 agent · 17 calls · out 30,123 · in 34 · cache_read 1,447,496 · cache_create 488,005
- **claude-sonnet-5-6**: 5 agent · 18 calls · out 29,301 · in 38 · cache_read 1,375,725 · cache_create 457,120

### S4 round 3 (report run) — wf_4a23207f-ec4 (12 agent, 76,659 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| synthesize:report | claude-sonnet-5-6 | 13 | 16,623 | 26 | 1,431,518 | 106 |
| review:bugs | claude-opus-5-6 | 9 | 15,771 | 18 | 1,145,887 | 165 |
| review:measurement | claude-opus-5-6 | 7 | 15,603 | 14 | 701,789 | 152 |
| review:conventions | claude-opus-5-6 | 9 | 9,996 | 18 | 956,035 | 102 |
| triage | claude-sonnet-5-6 | 2 | 4,400 | 4 | 45,325 | 27 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,359 | 6 | 97,505 | 32 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,269 | 6 | 97,518 | 45 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 3 | 3,110 | 6 | 97,517 | 31 |
| refute:cua-sua-so-ban.test.ts | claude-sonnet-5-6 | 3 | 1,855 | 6 | 91,488 | 18 |
| machine:bash _acceptance/phi-va-truong-rieng-kho | claude-haiku-5-5 | 2 | 1,551 | 4 | 43,173 | 25 |
| machine:make check | claude-haiku-5-5 | 2 | 574 | 4 | 3,536 | 331 |
| capture:provenance | claude-sonnet-5-6 | 2 | 548 | 4 | 38,291 | 9 |


wall: 624s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 41,370 | 2,803,711 | 166 | 07:55:30 | 07:58:17 |
| machine | 5 | 11,863 | 339,249 | 464 | 07:55:30 | 08:03:14 |
| triage | 1 | 4,400 | 45,325 | 27 | 08:03:14 | 08:03:41 |
| refute | 1 | 1,855 | 91,488 | 18 | 08:03:41 | 08:03:59 |
| capture | 1 | 548 | 38,291 | 9 | 08:03:59 | 08:04:08 |
| synthesize | 1 | 16,623 | 1,431,518 | 106 | 08:04:08 | 08:05:54 |

- **claude-sonnet-5-6**: 4 agent · 20 calls · out 23,426 · in 40 · cache_read 1,606,622 · cache_create 310,116
- **claude-opus-5-6**: 3 agent · 25 calls · out 41,370 · in 50 · cache_read 2,803,711 · cache_create 586,509
- **claude-haiku-5-5**: 5 agent · 13 calls · out 11,863 · in 26 · cache_read 339,249 · cache_create 291,158
