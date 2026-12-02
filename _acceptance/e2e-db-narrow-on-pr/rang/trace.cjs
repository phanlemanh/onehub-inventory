/* eslint-disable @typescript-eslint/no-require-imports, no-undef -- loaded by `node --require`, a CommonJS hook */
// Loaded with `node --require` by doc-that.py: appends the absolute path of every file the process opens, reads,
// lists or stats to the file named by TRACE_OUT. ES module imports do not pass through `fs`; doc-that.py walks them.
const fs = require("fs");
const path = require("path");

const out = process.env.TRACE_OUT;
const log = (p) => {
  try {
    if (typeof p !== "string" && !(p instanceof URL)) return;
    fs.appendFileSync(out, path.resolve(p instanceof URL ? p.pathname : p) + "\n");
  } catch {
    // a path that cannot be logged is not a failure of the traced process
  }
};
for (const name of ["readFileSync", "readdirSync", "existsSync", "statSync", "lstatSync", "openSync", "accessSync", "realpathSync"]) {
  const original = fs[name];
  fs[name] = function (p, ...rest) {
    log(p);
    return original.call(this, p, ...rest);
  };
}
for (const name of ["readFile", "readdir", "stat", "open", "access"]) {
  const original = fs.promises[name];
  fs.promises[name] = function (p, ...rest) {
    log(p);
    return original.call(this, p, ...rest);
  };
}
