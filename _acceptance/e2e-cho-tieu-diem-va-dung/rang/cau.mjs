// Reads a TypeScript test file as statements, for the static measures of e2e-cho-tieu-diem-va-dung (kiem-lop.mjs).
// A statement ends at `;` outside strings, comments and brackets, or at a brace; every brace opens or closes a block, so
// a test's callback body is a block of statements. Each statement carries its first line, its text with
// whitespace folded, and the block it belongs to (statements of one block share a number).

/** @returns {{ line: number, text: string, block: number }[]} */
export function statements(source) {
  const out = [];
  let buf = "";
  let start = -1;
  let line = 1;
  let depth = 0; // ( and [
  let block = 0;
  let blockSeq = 0;
  const stack = [];
  const flush = () => {
    const text = buf.replace(/\s+/g, " ").trim();
    if (text) out.push({ line: start, text, block });
    buf = "";
    start = -1;
  };
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];
    if (ch === "\n") line++;
    // Comments are dropped: a statement written in a comment is not a statement.
    if (ch === "/" && next === "/") {
      while (i < source.length && source[i] !== "\n") i++;
      line++;
      if (buf) buf += " ";
      continue;
    }
    if (ch === "/" && next === "*") {
      i += 2;
      while (i < source.length && !(source[i] === "*" && source[i + 1] === "/")) {
        if (source[i] === "\n") line++;
        i++;
      }
      i++;
      continue;
    }
    if (start < 0 && !/\s/.test(ch)) start = line;
    if (ch === '"' || ch === "'" || ch === "`") {
      let j = i + 1;
      while (j < source.length && source[j] !== ch) {
        if (source[j] === "\\") j++;
        if (source[j] === "\n") line++;
        j++;
      }
      buf += source.slice(i, j + 1);
      i = j;
      continue;
    }
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    // A brace opens a block wherever it stands (a callback's body inside a call is a block of its own); `;` ends a
    // statement only at the bracket depth of its block.
    if (ch === "{" || ch === "}" || (ch === ";" && depth === 0)) {
      if (ch === ";") buf += ";";
      flush();
      if (ch === "{") {
        stack.push([block, depth]);
        block = ++blockSeq;
        depth = 0;
      } else if (ch === "}") {
        [block, depth] = stack.pop() ?? [0, 0];
      }
      continue;
    }
    buf += ch;
  }
  flush();
  return out;
}

/** The body of `function <name>(` or `const <name> = async (`, as source text, or null. */
export function body(source, name) {
  const head = new RegExp(`(?:function\\s+${name}\\s*\\(|const\\s+${name}\\s*=\\s*async\\b)`).exec(source);
  if (!head) return null;
  let i = source.indexOf("{", head.index);
  // Skip the parameter list's own braces: the body is the first `{` after `)` at depth 0 of the parameters.
  const close = source.indexOf(")", head.index);
  if (close > 0) i = source.indexOf("{", close);
  let d = 0;
  for (let j = i; j < source.length; j++) {
    if (source[j] === "{") d++;
    if (source[j] === "}") {
      d--;
      if (d === 0) return source.slice(i + 1, j);
    }
  }
  return null;
}
