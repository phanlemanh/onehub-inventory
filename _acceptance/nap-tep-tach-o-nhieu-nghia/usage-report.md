### S4 round 1 — wf_146c9700-0a8 (20 agent, 101,758 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 35 | 26,326 | 76 | 3,733,966 | 341 |
| review:measurement | claude-opus-5-5 | 22 | 15,332 | 46 | 2,128,844 | 228 |
| review:conventions | claude-opus-5-5 | 19 | 12,775 | 42 | 1,622,307 | 178 |
| synthesize:report | claude-sonnet-5-5 | 2 | 9,530 | 4 | 55,170 | 57 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 8,442 | 6 | 99,411 | 58 |
| ui:E12 | claude-sonnet-5-5 | 6 | 4,712 | 12 | 557,061 | 53 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,779 | 4 | 37,299 | 268 |
| triage | claude-sonnet-5-5 | 2 | 3,579 | 4 | 38,913 | 27 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,077 | 4 | 33,763 | 18 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,838 | 4 | 37,299 | 117 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,184 | 4 | 37,299 | 69 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,114 | 4 | 37,299 | 77 |
| refute:table.ts | claude-sonnet-5-5 | 6 | 1,886 | 12 | 220,225 | 25 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 1,477 | 4 | 37,299 | 82 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 877 | 4 | 37,299 | 60 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 659 | 4 | 37,299 | 21 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 632 | 4 | 37,336 | 12 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 564 | 4 | 32,587 | 6 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 550 | 4 | 37,299 | 12 |
| capture:provenance | claude-sonnet-5-5 | 2 | 425 | 4 | 32,695 | 9 |


wall: 480s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 8,442 | 99,411 | 58 | 19:47:51 | 19:48:49 |
| ui | 1 | 4,712 | 557,061 | 54 | 19:47:51 | 19:48:45 |
| machine | 10 | 18,187 | 369,491 | 270 | 19:47:51 | 19:52:21 |
| review | 3 | 54,433 | 7,485,117 | 342 | 19:48:04 | 19:53:46 |
| chep-anh | 1 | 564 | 32,587 | 6 | 19:53:46 | 19:53:53 |
| triage | 1 | 3,579 | 38,913 | 27 | 19:53:53 | 19:54:20 |
| refute | 1 | 1,886 | 220,225 | 25 | 19:54:20 | 19:54:44 |
| capture | 1 | 425 | 32,695 | 9 | 19:54:44 | 19:54:54 |
| synthesize | 1 | 9,530 | 55,170 | 57 | 19:54:54 | 19:55:51 |

- **claude-opus-5-5**: 3 agent · 76 calls · out 54,433 · in 164 · cache_read 7,485,117 · cache_create 415,667
- **claude-sonnet-5-5**: 6 agent · 21 calls · out 28,574 · in 42 · cache_read 1,003,475 · cache_create 398,995
- **claude-haiku-5-5**: 11 agent · 22 calls · out 18,751 · in 44 · cache_read 402,078 · cache_create 444,131
### S4 round 2 — wf_53167184-138 (30 agent, 131,484 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 25 | 23,318 | 54 | 2,483,614 | 263 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 19 | 20,430 | 38 | 994,830 | 1766 |
| review:measurement | claude-opus-5-5 | 15 | 15,546 | 34 | 1,543,294 | 178 |
| ui:E12 | claude-sonnet-5-5 | 19 | 11,335 | 38 | 2,325,293 | 233 |
| synthesize:report | claude-sonnet-5-5 | 2 | 10,394 | 4 | 53,132 | 57 |
| review:conventions | claude-opus-5-5 | 20 | 9,881 | 42 | 1,327,528 | 145 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,702 | 4 | 7,072 | 343 |
| triage | claude-sonnet-5-5 | 2 | 3,474 | 4 | 39,446 | 25 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,065 | 4 | 37,295 | 21 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,981 | 4 | 37,295 | 32 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,672 | 4 | 37,295 | 139 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,235 | 4 | 37,295 | 86 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,200 | 4 | 37,295 | 78 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,176 | 4 | 37,295 | 70 |
| refute:nhap-tep-tach-o.test.ts | claude-sonnet-5-5 | 7 | 1,851 | 14 | 271,245 | 27 |
| machine:make check | claude-haiku-5-5 | 2 | 1,849 | 4 | 37,306 | 57 |
| refute:store.ts | claude-sonnet-5-5 | 6 | 1,766 | 14 | 229,039 | 24 |
| refute:nhap-tep-tach-o.db.test.ts | claude-sonnet-5-5 | 4 | 1,443 | 8 | 125,134 | 21 |
| refute:table.ts | claude-sonnet-5-5 | 4 | 1,304 | 10 | 126,898 | 17 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,220 | 4 | 37,310 | 31 |
| refute:nhap-tep-tach-o.test.ts | claude-sonnet-5-5 | 4 | 1,131 | 8 | 121,774 | 17 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 1,079 | 4 | 33,759 | 16 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 976 | 4 | 37,295 | 91 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 924 | 4 | 32,543 | 8 |
| refute:nhap-tep-tach-o-man.test.tsx | claude-sonnet-5-5 | 3 | 897 | 6 | 79,283 | 13 |
| refute:table.ts | claude-sonnet-5-5 | 3 | 888 | 6 | 82,420 | 13 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 854 | 4 | 37,332 | 12 |
| refute:nhap-tep-tach-o.db.test.ts | claude-sonnet-5-5 | 2 | 789 | 4 | 36,576 | 9 |
| refute:nhap-tep-tach-o.spec.ts | claude-sonnet-5-5 | 3 | 750 | 6 | 78,977 | 11 |
| capture:provenance | claude-sonnet-5-5 | 2 | 354 | 4 | 33,119 | 7 |


wall: 2324s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 48,745 | 5,354,436 | 277 | 21:51:03 | 21:55:40 |
| machine | 13 | 45,439 | 1,408,674 | 2198 | 21:51:03 | 22:27:41 |
| ui | 1 | 11,335 | 2,325,293 | 233 | 21:51:03 | 21:54:56 |
| chep-anh | 1 | 924 | 32,543 | 8 | 22:27:41 | 22:27:49 |
| triage | 1 | 3,474 | 39,446 | 25 | 22:27:49 | 22:28:14 |
| refute | 9 | 10,819 | 1,151,346 | 28 | 22:28:14 | 22:28:42 |
| capture | 1 | 354 | 33,119 | 8 | 22:28:42 | 22:28:49 |
| synthesize | 1 | 10,394 | 53,132 | 57 | 22:28:49 | 22:29:47 |

- **claude-opus-5-5**: 3 agent · 60 calls · out 48,745 · in 130 · cache_read 5,354,436 · cache_create 372,312
- **claude-haiku-5-5**: 14 agent · 45 calls · out 46,363 · in 90 · cache_read 1,441,217 · cache_create 619,900
- **claude-sonnet-5-5**: 13 agent · 61 calls · out 36,376 · in 126 · cache_read 3,602,336 · cache_create 730,781
### S4 round 3 — wf_f1941bdd-870 (27 agent, 155,711 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 38 | 40,996 | 82 | 4,255,304 | 460 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 26 | 28,530 | 52 | 1,509,519 | 2586 |
| review:measurement | claude-opus-5-5 | 21 | 17,397 | 46 | 2,212,862 | 189 |
| review:conventions | claude-opus-5-5 | 28 | 16,768 | 60 | 2,217,229 | 208 |
| synthesize:report | claude-sonnet-5-5 | 2 | 8,914 | 4 | 52,453 | 49 |
| ui:E12 | claude-sonnet-5-5 | 6 | 7,050 | 12 | 577,365 | 64 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,514 | 4 | 37,380 | 284 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,094 | 4 | 37,380 | 118 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,961 | 4 | 37,380 | 17 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,857 | 4 | 37,380 | 33 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,840 | 4 | 37,380 | 26 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,769 | 4 | 37,380 | 52 |
| triage | claude-sonnet-5-5 | 2 | 2,620 | 4 | 38,670 | 21 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,467 | 4 | 37,380 | 49 |
| refute:nhap-tep-tach-o-man.test.tsx | claude-sonnet-5-5 | 3 | 1,805 | 6 | 81,532 | 19 |
| refute:chep-cho-khach-luat-an.test.ts | claude-sonnet-5-5 | 5 | 1,653 | 10 | 169,250 | 22 |
| refute:nhap-tep-tach-o-du-lieu-nguoi.test.ts | claude-sonnet-5-5 | 5 | 1,558 | 10 | 180,869 | 21 |
| refute:table.ts | claude-sonnet-5-5 | 5 | 1,286 | 10 | 175,472 | 19 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,135 | 4 | 37,324 | 15 |
| refute:nhap-tep-tach-o.test.ts | claude-sonnet-5-5 | 3 | 1,040 | 6 | 83,442 | 13 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 931 | 4 | 37,417 | 11 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 765 | 4 | 37,380 | 9 |
| refute:nhap-tep-tach-o.db.test.ts | claude-sonnet-5-5 | 2 | 652 | 4 | 36,039 | 9 |
| chep-anh:ui | claude-haiku-5-5 | 2 | 643 | 4 | 32,628 | 6 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 631 | 4 | 37,380 | 10 |
| machine:make check | claude-haiku-5-5 | 2 | 472 | 4 | 7,072 | 537 |
| capture:provenance | claude-sonnet-5-5 | 2 | 363 | 4 | 32,656 | 8 |


wall: 3532s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| review | 3 | 75,161 | 8,685,395 | 470 | 02:52:28 | 03:00:18 |
| machine | 13 | 52,966 | 1,927,752 | 3424 | 02:52:28 | 03:49:32 |
| ui | 1 | 7,050 | 577,365 | 64 | 02:52:28 | 02:53:32 |
| chep-anh | 1 | 643 | 32,628 | 6 | 03:49:32 | 03:49:39 |
| triage | 1 | 2,620 | 38,670 | 21 | 03:49:39 | 03:49:59 |
| refute | 6 | 7,994 | 726,604 | 24 | 03:49:59 | 03:50:23 |
| capture | 1 | 363 | 32,656 | 8 | 03:50:23 | 03:50:31 |
| synthesize | 1 | 8,914 | 52,453 | 49 | 03:50:31 | 03:51:21 |

- **claude-opus-5-5**: 3 agent · 87 calls · out 75,161 · in 188 · cache_read 8,685,395 · cache_create 435,839
- **claude-haiku-5-5**: 14 agent · 52 calls · out 53,609 · in 104 · cache_read 1,960,380 · cache_create 630,374
- **claude-sonnet-5-5**: 10 agent · 35 calls · out 26,941 · in 70 · cache_read 1,427,748 · cache_create 577,486
### S4 round 4 — wf_00dfb9ad-1bb (20 agent, 79,477 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 19 | 19,888 | 38 | 1,001,418 | 1768 |
| ui:E12 | claude-sonnet-5-5 | 15 | 9,462 | 30 | 1,775,141 | 221 |
| review:bugs | claude-opus-5-5 | 17 | 9,105 | 38 | 1,228,371 | 111 |
| review:measurement | claude-opus-5-5 | 11 | 6,380 | 24 | 773,392 | 74 |
| synthesize:report | claude-sonnet-5-5 | 2 | 5,116 | 4 | 46,544 | 32 |
| review:conventions | claude-opus-5-5 | 14 | 5,024 | 30 | 829,763 | 72 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,516 | 4 | 37,684 | 230 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,251 | 4 | 37,684 | 121 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,206 | 4 | 37,684 | 19 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 3,096 | 4 | 37,684 | 16 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,356 | 4 | 37,684 | 67 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 2,306 | 4 | 37,684 | 48 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,308 | 4 | 37,699 | 57 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 1,234 | 4 | 34,148 | 12 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 1,108 | 4 | 37,684 | 30 |
| machine:bash _acceptance/nap-tep-tach-o-nhieu-ng | claude-haiku-5-5 | 2 | 847 | 4 | 37,684 | 19 |
| machine:R="${CLAUDE_PLUGIN_ROOT:-$(node tools/ki | claude-haiku-5-5 | 2 | 770 | 4 | 37,721 | 9 |
| machine:make check | claude-haiku-5-5 | 2 | 588 | 4 | 37,695 | 310 |
| chep-anh:ui | claude-haiku-5-5 | 1 | 550 | 2 | 0 | 6 |
| capture:provenance | claude-sonnet-5-5 | 2 | 366 | 4 | 33,260 | 8 |


wall: 2414s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 13 | 43,474 | 1,450,153 | 2366 | 10:04:54 | 10:44:21 |
| ui | 1 | 9,462 | 1,775,141 | 221 | 10:04:54 | 10:08:35 |
| review | 3 | 20,509 | 2,831,526 | 122 | 10:04:54 | 10:06:56 |
| chep-anh | 1 | 550 | 0 | 6 | 10:44:21 | 10:44:27 |
| capture | 1 | 366 | 33,260 | 8 | 10:44:28 | 10:44:36 |
| synthesize | 1 | 5,116 | 46,544 | 32 | 10:44:36 | 10:45:08 |

- **claude-haiku-5-5**: 14 agent · 44 calls · out 44,024 · in 88 · cache_read 1,450,153 · cache_create 591,673
- **claude-sonnet-5-5**: 3 agent · 19 calls · out 14,944 · in 38 · cache_read 1,854,945 · cache_create 260,688
- **claude-opus-5-5**: 3 agent · 42 calls · out 20,509 · in 92 · cache_read 2,831,526 · cache_create 294,934
