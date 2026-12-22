// Preloaded into vitest and every child (NODE_OPTIONS) by cong.mjs.
// CM6_VET=<file>: writes one line per port claimed. CM6_GIU=<file>: in a test worker, first fills both port ranges of the
// run's temporary folder with claims owned by the runner's main process, which lives as long as the run.
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import os from "node:os";
import path from "node:path";
import process from "node:process";

const { CM6_VET, CM6_GIU } = process.env;
if (CM6_VET) {
  const make = fs.mkdirSync;
  fs.mkdirSync = function (p, ...a) {
    const r = make.call(this, p, ...a);
    if (/onehub-cong[\\/]\d+$/.test(String(p))) fs.appendFileSync(CM6_VET, `${path.basename(String(p))}\n`);
    return r;
  };
  syncBuiltinESMExports();
}
if (CM6_GIU && /onehub-test-runs/.test(os.tmpdir())) {
  const dir = path.join(os.tmpdir(), "onehub-cong");
  let n = 0;
  for (const [first, size] of [[3500, 400], [4000, 900]])
    for (let p = first; p < first + size; p += 1) {
      fs.mkdirSync(path.join(dir, String(p)), { recursive: true });
      fs.writeFileSync(path.join(dir, String(p), ".chu"), `${process.ppid}\n`);
      n += 1;
    }
  fs.appendFileSync(CM6_GIU, `${n}\n`);
}
