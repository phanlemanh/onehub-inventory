### S4 round 1 — wf_228b6ba1-23c (24 agent, 98,577 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 28 | 23,473 | 56 | 1,891,289 | 241 |
| review:measurement | claude-opus-5-5 | 18 | 16,761 | 38 | 1,393,414 | 166 |
| review:conventions | claude-opus-5-5 | 17 | 14,950 | 36 | 902,555 | 154 |
| synthesize:report | claude-sonnet-5-5 | 2 | 9,253 | 4 | 37,046 | 55 |
| baseline:diffBase | claude-sonnet-5-5 | 3 | 9,201 | 6 | 64,050 | 49 |
| triage | claude-sonnet-5-5 | 2 | 4,134 | 4 | 21,912 | 29 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 2,101 | 4 | 20,275 | 26 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 1,981 | 4 | 20,275 | 11 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 4 | 1,961 | 8 | 47,244 | 783 |
| judge:E11:operational-feasibility | claude-sonnet-5-5 | 3 | 1,586 | 8 | 50,759 | 13 |
| judge:E11:domain-correctness | claude-sonnet-5-5 | 3 | 1,556 | 8 | 46,996 | 13 |
| judge:E11:spec-alignment | claude-sonnet-5-5 | 3 | 1,546 | 8 | 50,755 | 13 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 1,539 | 4 | 20,275 | 9 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 1,420 | 4 | 20,275 | 13 |
| machine:npm run build | claude-haiku-5-5 | 2 | 980 | 4 | 20,215 | 13 |
| machine:make check | claude-haiku-5-5 | 2 | 841 | 4 | 16,717 | 164 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 836 | 4 | 20,275 | 25 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 816 | 4 | 20,273 | 21 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 748 | 4 | 20,275 | 39 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 700 | 4 | 20,275 | 6 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 655 | 4 | 20,273 | 18 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 654 | 4 | 20,275 | 6 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 547 | 4 | 20,275 | 7 |
| capture:provenance | claude-sonnet-5-5 | 2 | 338 | 4 | 15,508 | 4 |


wall: 1049s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| baseline | 1 | 9,201 | 64,050 | 49 | 17:20:47 | 17:21:36 |
| machine | 14 | 15,779 | 307,197 | 960 | 17:20:47 | 17:36:47 |
| judge | 3 | 4,688 | 148,510 | 16 | 17:20:56 | 17:21:11 |
| review | 3 | 55,184 | 4,187,258 | 242 | 17:21:00 | 17:25:02 |
| triage | 1 | 4,134 | 21,912 | 29 | 17:36:47 | 17:37:15 |
| capture | 1 | 338 | 15,508 | 4 | 17:37:15 | 17:37:20 |
| synthesize | 1 | 9,253 | 37,046 | 55 | 17:37:21 | 17:38:16 |

- **claude-opus-5-5**: 3 agent · 63 calls · out 55,184 · in 130 · cache_read 4,187,258 · cache_create 320,070
- **claude-sonnet-5-5**: 7 agent · 18 calls · out 27,614 · in 42 · cache_read 287,026 · cache_create 227,022
- **claude-haiku-5-5**: 14 agent · 30 calls · out 15,779 · in 60 · cache_read 307,197 · cache_create 285,275
### S4 round 2 — wf_a55aa427-856 (19 agent, 44,304 out-tok)

| label | model | calls | out | in | cache_read | s |
|---|---|--:|--:|--:|--:|--:|
| review:bugs | claude-opus-5-5 | 8 | 7,249 | 16 | 232,384 | 75 |
| synthesize:report | claude-sonnet-5-5 | 2 | 7,127 | 4 | 33,546 | 39 |
| review:conventions | claude-opus-5-5 | 11 | 7,111 | 22 | 373,252 | 72 |
| review:measurement | claude-opus-5-5 | 7 | 6,186 | 14 | 203,269 | 64 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 2,252 | 4 | 20,307 | 114 |
| machine:DATABASE_URL= make e2e | claude-haiku-5-5 | 5 | 2,097 | 10 | 70,230 | 775 |
| triage | claude-sonnet-5-5 | 2 | 1,754 | 4 | 19,315 | 14 |
| judge:E11:operational-feasibility | claude-sonnet-5-5 | 3 | 1,482 | 8 | 50,823 | 12 |
| judge:E11:domain-correctness | claude-sonnet-5-5 | 2 | 1,269 | 4 | 16,409 | 10 |
| judge:E11:spec-alignment | claude-sonnet-5-5 | 2 | 1,191 | 4 | 20,168 | 10 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 1,133 | 4 | 20,307 | 27 |
| machine:npm run build | claude-haiku-5-5 | 2 | 1,119 | 4 | 20,247 | 10 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 804 | 4 | 20,307 | 37 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 739 | 4 | 20,307 | 6 |
| machine:bash _acceptance/bo-thu-dang-nhap-duoi-t | claude-haiku-5-5 | 2 | 716 | 4 | 20,305 | 18 |
| refute:bai-do-that.sh | claude-sonnet-5-5 | 2 | 615 | 4 | 19,070 | 6 |
| refute:bai-do-that.sh | claude-sonnet-5-5 | 2 | 596 | 4 | 15,720 | 6 |
| machine:make check | claude-haiku-5-5 | 2 | 467 | 4 | 16,749 | 165 |
| capture:provenance | claude-sonnet-5-5 | 2 | 397 | 4 | 15,540 | 5 |


wall: 1016s

| vai tro | agents | out | cache_read | wall s | bat dau | ket thuc |
|---|--:|--:|--:|--:|---|---|
| machine | 8 | 9,327 | 208,759 | 951 | 18:51:29 | 19:07:20 |
| review | 3 | 20,546 | 808,905 | 76 | 18:51:29 | 18:52:46 |
| judge | 3 | 3,942 | 87,400 | 13 | 18:51:29 | 18:51:43 |
| triage | 1 | 1,754 | 19,315 | 14 | 19:07:20 | 19:07:34 |
| refute | 2 | 1,211 | 34,790 | 7 | 19:07:34 | 19:07:41 |
| capture | 1 | 397 | 15,540 | 5 | 19:07:41 | 19:07:46 |
| synthesize | 1 | 7,127 | 33,546 | 39 | 19:07:46 | 19:08:25 |

- **claude-opus-5-5**: 3 agent · 26 calls · out 20,546 · in 52 · cache_read 808,905 · cache_create 132,506
- **claude-sonnet-5-5**: 8 agent · 17 calls · out 14,431 · in 36 · cache_read 190,591 · cache_create 223,094
- **claude-haiku-5-5**: 8 agent · 19 calls · out 9,327 · in 38 · cache_read 208,759 · cache_create 170,439
