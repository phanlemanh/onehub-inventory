### S4 round 1 — wf_a949813c-c7b (19 agent, 121,750 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 38 | 40,821 | 76 | 2,721,259 | 3811 |
| review:conventions | claude-opus-5-6 | 9 | 13,827 | 18 | 933,153 | 203 |
| review:measurement | claude-opus-5-6 | 8 | 12,572 | 16 | 691,042 | 165 |
| synthesize:report | claude-sonnet-5-6 | 5 | 10,876 | 10 | 287,294 | 73 |
| review:bugs | claude-opus-5-6 | 8 | 9,184 | 18 | 763,850 | 105 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 7,054 | 6 | 105,960 | 115 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 4 | 4,028 | 8 | 143,740 | 129 |
| triage | claude-sonnet-5-6 | 2 | 3,601 | 4 | 43,579 | 25 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 4 | 3,119 | 8 | 143,428 | 144 |
| refute:contact-check.ts | claude-sonnet-5-6 | 5 | 2,797 | 10 | 194,281 | 35 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,703 | 6 | 93,467 | 52 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,675 | 6 | 93,454 | 48 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,650 | 6 | 93,459 | 82 |
| refute:contact-check.ts | claude-sonnet-5-6 | 3 | 2,562 | 6 | 94,136 | 25 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 2 | 939 | 4 | 39,121 | 61 |
| machine:npm run build | claude-haiku-5-5 | 2 | 657 | 4 | 42,663 | 31 |
| machine:make check | claude-haiku-5-5 | 2 | 598 | 4 | 3,536 | 604 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 2 | 562 | 4 | 42,657 | 10 |
| capture:provenance | claude-sonnet-5-6 | 2 | 525 | 4 | 37,828 | 14 |


wall: 5111s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 10 | 58,752 | 3,416,784 | 4963 | 06:37:31 | 08:00:14 |
| review | 3 | 35,583 | 2,388,045 | 203 | 06:37:31 | 06:40:54 |
| baseline | 1 | 7,054 | 105,960 | 115 | 06:37:31 | 06:39:27 |
| triage | 1 | 3,601 | 43,579 | 25 | 08:00:14 | 08:00:39 |
| refute | 2 | 5,359 | 288,417 | 35 | 08:00:39 | 08:01:15 |
| capture | 1 | 525 | 37,828 | 14 | 08:01:15 | 08:01:29 |
| synthesize | 1 | 10,876 | 287,294 | 74 | 08:01:29 | 08:02:43 |

- **claude-haiku-5-5**: 10 agent · 63 calls · out 58,752 · in 126 · cache_read 3,416,784 · cache_create 558,427
- **claude-opus-5-6**: 3 agent · 25 calls · out 35,583 · in 52 · cache_read 2,388,045 · cache_create 460,231
- **claude-sonnet-5-6**: 6 agent · 20 calls · out 27,415 · in 40 · cache_read 763,078 · cache_create 371,879
### S4 round 2 — wf_2dc3e047-634 (17 agent, 106,168 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 38 | 39,042 | 76 | 2,854,679 | 3839 |
| review:measurement | claude-opus-5-6 | 7 | 10,487 | 14 | 660,955 | 103 |
| review:bugs | claude-opus-5-6 | 6 | 10,207 | 12 | 515,538 | 162 |
| review:conventions | claude-opus-5-6 | 7 | 8,844 | 14 | 561,605 | 94 |
| synthesize:report | claude-sonnet-5-6 | 4 | 8,545 | 8 | 222,174 | 50 |
| baseline:diffBase | claude-sonnet-5-6 | 3 | 7,052 | 6 | 109,305 | 87 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 4 | 3,890 | 8 | 150,748 | 220 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 4 | 3,797 | 8 | 150,846 | 122 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,652 | 6 | 96,785 | 43 |
| triage | claude-sonnet-5-6 | 2 | 2,629 | 4 | 42,459 | 18 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,576 | 6 | 96,797 | 62 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 3 | 2,504 | 6 | 96,839 | 77 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,197 | 4 | 42,208 | 37 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 2 | 963 | 4 | 38,647 | 52 |
| machine:bash _acceptance/chep-1-o-gui-khach/rang | claude-haiku-5-5 | 2 | 695 | 4 | 42,183 | 7 |
| machine:make check | claude-haiku-5-5 | 2 | 597 | 4 | 3,536 | 594 |
| capture:provenance | claude-sonnet-5-6 | 2 | 491 | 4 | 37,373 | 8 |


wall: 5124s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 10 | 57,913 | 3,573,268 | 5048 | 10:08:57 | 11:33:06 |
| review | 3 | 29,538 | 1,738,098 | 165 | 10:08:57 | 10:11:42 |
| baseline | 1 | 7,052 | 109,305 | 87 | 10:08:57 | 10:10:24 |
| triage | 1 | 2,629 | 42,459 | 18 | 11:33:06 | 11:33:24 |
| capture | 1 | 491 | 37,373 | 8 | 11:33:24 | 11:33:31 |
| synthesize | 1 | 8,545 | 222,174 | 50 | 11:33:31 | 11:34:21 |

- **claude-haiku-5-5**: 10 agent · 63 calls · out 57,913 · in 126 · cache_read 3,573,268 · cache_create 597,101
- **claude-opus-5-6**: 3 agent · 20 calls · out 29,538 · in 40 · cache_read 1,738,098 · cache_create 423,695
- **claude-sonnet-5-6**: 4 agent · 11 calls · out 18,717 · in 22 · cache_read 411,311 · cache_create 271,766
