// The source files under a folder, and how each is parsed: shared by the parts of the behaviour guard.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

export function sourceFiles(dir: string, named: RegExp = /\.(ts|tsx)$/): string[] {
  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return [];
  }
  return entries.flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path, named);
    return named.test(name) ? [path] : [];
  });
}

/**
 * How a file is parsed, by its ending (row 4, K-5): `.tsx` as TSX, `.ts` as TypeScript. Read as TSX, a type assertion
 * `<T>x` in a `.ts` file opens a JSX element that swallows the imports after it.
 */
export function scriptKindOf(fileName: string): ts.ScriptKind {
  return fileName.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
}
