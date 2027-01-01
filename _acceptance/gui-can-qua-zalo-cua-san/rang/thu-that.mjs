#!/usr/bin/env node
// The owner's trial of units sent on the real Zalo (AC-10): `node _acceptance/gui-can-qua-zalo-cua-san/rang/thu-that.mjs <commit>`, with
// the commit that is going to be graded. Opens a browser the owner follows and writes evidence/thu-that.jsonl. Only the owner scans the
// code, presses and holds the two phones. `thu-that.mjs dien-lai` rehearses it with the fake Zalo and nobody at the machine: whole, then
// with one thing wrong each time.
import { launch } from "../../../tests/e2e-db/chay-thu-that.mjs";

launch({ record: "gui-can-qua-zalo-cua-san" });
