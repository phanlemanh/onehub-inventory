// The vitest configuration of a break: the edits of hai-chieu.mjs named by PHA are made to the module's text as it loads,
// in memory, so no file of the tree changes and several breaks run side by side.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { mergeConfig } from "vitest/config";

import base from "../../../vitest.config";
import { BREAKS } from "./hai-chieu.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const edits = BREAKS[process.env.PHA ?? ""]?.edits;
if (!edits) throw new Error(`no such break: ${process.env.PHA}`);

// vitest keeps what it transformed on disk, by the file's own text: a break would read the unbroken module from there, and
// leave the broken one for the next plain run.
export default mergeConfig(base, {
  root: ROOT,
  test: { fsModuleCache: false },
  plugins: [
    {
      name: "break",
      enforce: "pre" as const,
      transform(code: string, id: string) {
        const mine = edits.filter(([file]) => id === join(ROOT, file));
        if (mine.length === 0) return undefined;
        return mine.reduce((text, [file, from, to]) => {
          if (from === "*") return readFileSync(join(ROOT, to), "utf8");
          if (text.split(from).length !== 2)
            throw new Error(`the break ${process.env.PHA} does not fit ${file}: ${from}`);
          return text.replace(from, () => to);
        }, code);
      },
    },
  ],
});
