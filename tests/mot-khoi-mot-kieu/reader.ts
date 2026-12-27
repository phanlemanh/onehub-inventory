// The reader of row NQ-B's checks: it knows TypeScript and JSX and no name of this repository. Every name it looks for
// is handed in (declared.ts). Names are resolved, not matched as text: a name imported or re-exported under another one
// is still the same thing.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

export interface Report {
  counts: Record<string, number>;
  listed: string[];
  problems: string[];
}

export interface Reason {
  file: string;
  /** The value, the name or the expression at the place, as the check prints it. */
  what: string;
  why: string;
}

interface QuestionNames {
  /** Hooks whose first argument says what leaving would drop. */
  leaveHooks: readonly string[];
  /** Hooks that give a function putting the question: `go` first, then what leaving would drop. */
  askHooks: readonly string[];
  /** The name those hooks give it by. */
  ask: string;
}

export interface TypedNames extends QuestionNames {
  /** Tags that take typed text. */
  fields: readonly string[];
  /** Tags around a field that hold its `value` for it. */
  valueRoots: readonly string[];
  /** Dialogs that ask by themselves, and the property that turns it off. */
  dialogs: readonly { tag: string; off: string }[];
  /** Panels that are not the record: a question told to the record from inside one is heard by nobody. */
  overlays: readonly string[];
  /** The property of the question that says something was typed. */
  dirty: string;
  /** Fields whose text lives in `holder`, as `text` there; `body`: the holder hears every key typed inside it. */
  holders: readonly { file: string; what: string; holder: string; text: string }[];
  reasons: readonly Reason[];
}

export interface FreeNames {
  /** Dialogs that send what is filled in them, and the property that turns their question off. */
  dialogs: TypedNames["dialogs"];
  /** Properties of a control that hand over what a person typed or chose. */
  changes: readonly string[];
  /** Properties that hold a control still. */
  locks: readonly string[];
  reasons: readonly Reason[];
}

export interface OpenerNames extends QuestionNames {
  /** The file that owns the record's address. */
  home: string;
  /** Its functions that move the address without asking. */
  straight: readonly string[];
  /** Its hooks that give a caller ways to move the address without asking: every use has a reason. */
  hands: readonly string[];
  /** Functions of `home` that put the question about the whole open record, then go on with what they are given. */
  asksAll: readonly string[];
  /** Functions that swap what the record shows: every use stands inside the question. */
  mustAsk: readonly string[];
  /** The hook that gives the router. */
  router: string;
  /** The address parameters of the record. */
  params: readonly string[];
  /** Functions of `home` that give an address with a record, a draft or the send panel in it, or a hook that gives one. */
  hrefs: readonly string[];
  reasons: readonly Reason[];
}

// ---------------------------------------------------------------------------------------------------------------- tree

export interface Tree {
  files: Map<string, ts.SourceFile>;
  checker: ts.TypeChecker;
}

const BASE = "/tree/";
const OPTIONS: ts.CompilerOptions = {
  target: ts.ScriptTarget.ES2023,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.ReactJSX,
  noLib: true,
  types: [],
  allowImportingTsExtensions: true,
  noEmit: true,
  paths: { "@/*": [`${BASE}src/*`] },
};
/** Files parsed before, by name and text: a broken copy parses only what its edits changed. */
const parsed = new Map<string, { text: string; file: ts.SourceFile }>();

/** The source of `root` with some files changed or added, by path from `root`. */
export interface BrokenCopy {
  root: string;
  changed: ReadonlyMap<string, string>;
}

/** Every file of `root`/src, read from disk once. */
const onDisk = new Map<string, ReadonlyMap<string, string>>();
function sourceOf(root: string): ReadonlyMap<string, string> {
  const known = onDisk.get(root);
  if (known) return known;
  const out = new Map<string, string>();
  for (const entry of readdirSync(join(root, "src"), { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name)) continue;
    const path = join(entry.parentPath, entry.name);
    out.set(path.slice(root.length + 1), readFileSync(path, "utf8"));
  }
  onDisk.set(root, out);
  return out;
}

/** Reads src/**\/*.{ts,tsx} without tests, minus what `skip` matches. */
export function readTree(from: string | BrokenCopy, skip: readonly RegExp[]): Tree {
  const { root, changed } =
    typeof from === "string" ? { root: from, changed: new Map<string, string>() } : from;
  const files = new Map<string, ts.SourceFile>();
  for (const [path, text] of new Map([...sourceOf(root), ...changed])) {
    if (!path.startsWith("src/")) continue;
    if (!/\.tsx?$/.test(path) || /\.(test|d)\.tsx?$/.test(path)) continue;
    if (skip.some((s) => s.test(path))) continue;
    const known = parsed.get(path);
    if (known?.text === text) files.set(path, known.file);
    else {
      const file = ts.createSourceFile(BASE + path, text, ts.ScriptTarget.ES2023, true);
      if (!known) parsed.set(path, { text, file });
      files.set(path, file);
    }
  }
  const at = (name: string) =>
    name.startsWith(BASE) ? files.get(name.slice(BASE.length)) : undefined;
  const program = ts.createProgram({
    rootNames: [...files.keys()].sort().map((f) => BASE + f),
    options: OPTIONS,
    host: {
      getSourceFile: at,
      fileExists: (name) => at(name) !== undefined,
      readFile: (name) => at(name)?.text,
      getDefaultLibFileName: () => "",
      writeFile: () => undefined,
      getCurrentDirectory: () => BASE,
      getCanonicalFileName: (name) => name,
      useCaseSensitiveFileNames: () => true,
      getNewLine: () => "\n",
    },
  });
  return { files, checker: program.getTypeChecker() };
}

const pathOf = (node: ts.Node) => node.getSourceFile().fileName.slice(BASE.length);
const lineOf = (node: ts.Node) =>
  node.getSourceFile().getLineAndCharacterOfPosition(node.getStart()).line + 1;
/** The source text of a node on one line. */
const textOf = (node: ts.Node) =>
  node
    .getText()
    .replace(/\s+/g, " ")
    .replace(/,? ([)\]}])/g, (_, close: string) => (close === "}" ? " }" : close));

function walk(node: ts.Node, see: (n: ts.Node) => void): void {
  see(node);
  ts.forEachChild(node, (c) => walk(c, see));
}

/**
 * The nodes under one that `pick` takes, in the order `walk` meets them, without going below what `stop` names. The
 * tree of a file never changes, so each is gone through once, however many broken copies hold that file.
 */
function picked<T extends ts.Node>(
  pick: (n: ts.Node) => n is T,
  stop?: (n: ts.Node) => boolean,
): (under: ts.Node) => readonly T[] {
  const known = new WeakMap<ts.Node, readonly T[]>();
  return (under) => {
    const before = known.get(under);
    if (before) return before;
    const out: T[] = [];
    const see = (n: ts.Node): void => {
      if (stop?.(n)) return;
      if (pick(n)) out.push(n);
      ts.forEachChild(n, see);
    };
    see(under);
    known.set(under, out);
    return out;
  };
}

/** The declared thing behind a name, through imports and re-exports as far as the tree goes. */
function symbolOf(tree: Tree, id: ts.Node): ts.Symbol | undefined {
  let symbol: ts.Symbol | undefined;
  if (ts.isPropertyAccessExpression(id)) {
    // `panel.open` of `import * as panel`.
    const base = ts.isIdentifier(id.expression) ? symbolOf(tree, id.expression) : undefined;
    symbol =
      base && base.flags & ts.SymbolFlags.Module
        ? base.exports?.get(id.name.escapedText)
        : undefined;
    if (!symbol && base && base.flags & ts.SymbolFlags.Module)
      symbol = tree.checker.getExportsOfModule(base).find((s) => s.name === id.name.text);
  } else if (ts.isIdentifier(id)) {
    symbol = ts.isShorthandPropertyAssignment(id.parent)
      ? tree.checker.getShorthandAssignmentValueSymbol(id.parent)
      : tree.checker.getSymbolAtLocation(id);
  }
  if (!symbol || !(symbol.flags & ts.SymbolFlags.Alias)) return symbol;
  const target = tree.checker.getAliasedSymbol(symbol);
  return target.declarations?.length ? target : symbol;
}

/**
 * Every word that can stand for one of `declared` in the tree: the names themselves, and each name an import or an
 * export gives to a thing it had under another one. A word that is not here need not be resolved.
 */
const givesNameIn = picked(
  (
    n,
  ): n is ts.ImportEqualsDeclaration | ts.ImportClause | ts.ImportSpecifier | ts.ExportSpecifier =>
    ts.isImportEqualsDeclaration(n) ||
    (ts.isImportClause(n) && n.name !== undefined) ||
    ((ts.isImportSpecifier(n) || ts.isExportSpecifier(n)) && n.propertyName !== undefined),
);
function namesFor(tree: Tree, declared: readonly string[]): Set<string> {
  const out = new Set([...declared, "default"]);
  for (const source of tree.files.values())
    for (const n of givesNameIn(source)) if (n.name) out.add(n.name.text);
  return out;
}

/** The name a thing was declared under; for a thing outside the tree, the name it is imported by. */
function nameOf(tree: Tree, id: ts.Node): string {
  const symbol = symbolOf(tree, id);
  const at = symbol?.declarations?.[0];
  if (at && ts.isImportSpecifier(at)) return (at.propertyName ?? at.name).text;
  return symbol?.name ?? textOf(id);
}

type Tag = ts.JsxOpeningElement | ts.JsxSelfClosingElement;
const isTag = (n: ts.Node): n is Tag => ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n);
const tagsIn = picked(isTag);
const tagsAndCallsIn = picked(
  (n): n is Tag | ts.CallExpression => isTag(n) || ts.isCallExpression(n),
);
const tagsCallsAndNamesIn = picked(
  (n): n is Tag | ts.CallExpression | ts.Identifier =>
    ts.isIdentifier(n) || isTag(n) || ts.isCallExpression(n),
);
const shorthandsIn = picked(ts.isShorthandPropertyAssignment);
const bindingsIn = picked(ts.isBindingElement);
/** `ref.current = …` */
const refsSetIn = picked(
  (n): n is ts.BinaryExpression & { left: ts.PropertyAccessExpression } =>
    ts.isBinaryExpression(n) &&
    n.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
    ts.isPropertyAccessExpression(n.left) &&
    n.left.name.text === "current",
);
/** The names a declaration uses as a value. */
const valueNamesIn = picked(
  ts.isIdentifier,
  (n) => ts.isTypeNode(n) || ts.isImportDeclaration(n) || ts.isInterfaceDeclaration(n),
);
/** The name of a tag, also through `const Field = Input`. */
function tagName(tree: Tree, tag: Tag): string {
  if (ts.isIdentifier(tag.tagName) && /^[a-z]/.test(tag.tagName.text)) return tag.tagName.text;
  let name: ts.Node = tag.tagName;
  for (let i = 0; i < 5; i += 1) {
    const init = constantOf(tree, name);
    if (!init || !ts.isIdentifier(init)) break;
    name = init;
  }
  return nameOf(tree, name);
}

/** What a `const` was given. */
function constantOf(tree: Tree, id: ts.Node): ts.Expression | undefined {
  const at = symbolOf(tree, id)?.valueDeclaration;
  return at &&
    ts.isVariableDeclaration(at) &&
    at.initializer &&
    ts.getCombinedNodeFlags(at) & ts.NodeFlags.Const
    ? bare(at.initializer)
    : undefined;
}

/** The expression of a tag's property; `true` for one written bare; undefined when it is not there. */
function attr(tag: Tag, name: string): ts.Expression | true | undefined {
  for (const a of tag.attributes.properties)
    if (ts.isJsxAttribute(a) && a.name.getText() === name) {
      if (!a.initializer) return true;
      if (ts.isJsxExpression(a.initializer)) return a.initializer.expression;
      return a.initializer;
    }
  return undefined;
}

const isFunction = (n: ts.Node | undefined): n is ts.FunctionLikeDeclaration & { body: ts.Node } =>
  n !== undefined &&
  (ts.isFunctionDeclaration(n) || ts.isArrowFunction(n) || ts.isFunctionExpression(n)) &&
  n.body !== undefined;

const bare = (e: ts.Expression): ts.Expression =>
  ts.isParenthesizedExpression(e) ||
  ts.isAsExpression(e) ||
  ts.isNonNullExpression(e) ||
  ts.isSatisfiesExpression(e) ||
  ts.isAwaitExpression(e)
    ? bare(e.expression)
    : e;

/** What a function gives back: the expressions of its own returns. */
function returnsOf(fn: ts.FunctionLikeDeclaration & { body: ts.Node }): ts.Expression[] {
  if (!ts.isBlock(fn.body)) return [fn.body as ts.Expression];
  const out: ts.Expression[] = [];
  const see = (n: ts.Node) => {
    if (n !== fn.body && ts.isFunctionLike(n)) return;
    if (ts.isReturnStatement(n) && n.expression) out.push(n.expression);
    ts.forEachChild(n, see);
  };
  see(fn.body);
  return out;
}

/** The function a name stands for, also through `const f = () => …`. */
function functionOf(tree: Tree, callee: ts.Node) {
  const at = symbolOf(tree, callee)?.valueDeclaration;
  if (isFunction(at)) return at;
  const init = at && ts.isVariableDeclaration(at) && at.initializer && bare(at.initializer);
  return init && isFunction(init) ? init : undefined;
}

/** Every place a component is drawn. */
function sitesIn(tree: Tree): Map<ts.Symbol, Tag[]> {
  const out = new Map<ts.Symbol, Tag[]>();
  for (const file of tree.files.values())
    for (const n of tagsIn(file)) {
      if (!ts.isIdentifier(n.tagName) || /^[a-z]/.test(n.tagName.text)) continue;
      const symbol = symbolOf(tree, n.tagName);
      if (symbol) out.set(symbol, [...(out.get(symbol) ?? []), n]);
    }
  return out;
}

// ----------------------------------------------------------------------------------------------- where a text comes from

/** A piece of data: the variable that holds it and the way in, as `draft` + `closePrice`. */
interface Path {
  root: ts.Symbol;
  way: readonly string[];
  /** The variable is a component's state: what a person types is kept there. */
  state: boolean;
  /** Only asked whether it is there (`draft !== null`): says nothing about what is in it. */
  presence?: boolean;
}

/** What a function's parameter stands for at the call being followed. */
type Env = ReadonlyMap<ts.Symbol, { expr: ts.Expression; env: Env }>;
const EMPTY: Env = new Map();
/** `text`: only what is shown. `condition`: everything the answer depends on. */
type Mode = "text" | "condition";
const ANY = "*";
const DEEP = 40;
const LISTS = new Set(["map", "some", "every", "filter", "find", "flatMap", "findIndex"]);

class Tracer {
  /** Components whose properties were followed out to the places that draw them. */
  readonly through = new Set<ts.Symbol>();
  private depth = 0;

  constructor(
    private readonly tree: Tree,
    private readonly sites: Map<ts.Symbol, Tag[]>,
  ) {}

  private guard<T>(run: () => T[]): T[] {
    if (this.depth > DEEP) return [];
    this.depth += 1;
    try {
      return run();
    } finally {
      this.depth -= 1;
    }
  }

  private callEnv(fn: ts.FunctionLikeDeclaration, args: readonly ts.Expression[], env: Env): Env {
    const next = new Map(env);
    fn.parameters.forEach((p, i) => {
      const symbol = (p as unknown as { symbol?: ts.Symbol }).symbol;
      if (symbol && args[i]) next.set(symbol, { expr: args[i], env });
    });
    return next;
  }

  /** The data an expression is made of. */
  paths(from: ts.Expression, env: Env, mode: Mode): Path[] {
    return this.guard(() => {
      const e = bare(from);
      const both = (...es: ts.Expression[]) => es.flatMap((x) => this.paths(x, env, mode));
      if (ts.isIdentifier(e)) return this.named(e, env, mode);
      if (ts.isPropertyAccessExpression(e))
        return this.member(e.expression, e.name.text, env, mode);
      if (ts.isElementAccessExpression(e)) {
        const key = e.argumentExpression;
        return this.member(e.expression, ts.isStringLiteral(key) ? key.text : ANY, env, mode);
      }
      if (ts.isConditionalExpression(e))
        return mode === "text"
          ? both(e.whenTrue, e.whenFalse)
          : [...this.presence(e.condition, env), ...both(e.whenTrue, e.whenFalse)];
      if (ts.isBinaryExpression(e)) return this.binary(e, env, mode);
      if (ts.isPrefixUnaryExpression(e))
        return mode === "text" ? [] : this.presence(e.operand as ts.Expression, env);
      if (ts.isTemplateExpression(e)) return both(...e.templateSpans.map((s) => s.expression));
      if (ts.isArrayLiteralExpression(e)) return both(...e.elements);
      if (ts.isSpreadElement(e)) return both(e.expression);
      if (ts.isObjectLiteralExpression(e))
        return e.properties.flatMap((p) =>
          ts.isPropertyAssignment(p)
            ? both(p.initializer)
            : ts.isShorthandPropertyAssignment(p)
              ? this.named(p.name, env, mode)
              : ts.isSpreadAssignment(p)
                ? both(p.expression)
                : [],
        );
      if (ts.isCallExpression(e)) return this.call(e, env, mode);
      return [];
    });
  }

  private binary(e: ts.BinaryExpression, env: Env, mode: Mode): Path[] {
    const K = ts.SyntaxKind;
    const [op, l, r] = [e.operatorToken.kind, e.left, e.right];
    if (op === K.AmpersandAmpersandToken)
      return mode === "text"
        ? this.paths(r, env, mode)
        : [...this.presence(l, env), ...this.paths(r, env, mode)];
    if (op === K.BarBarToken || op === K.QuestionQuestionToken || op === K.PlusToken)
      return [...this.paths(l, env, mode), ...this.paths(r, env, mode)];
    if (mode === "text") return [];
    const nothing = (x: ts.Expression) =>
      x.kind === K.NullKeyword || (ts.isIdentifier(x) && x.text === "undefined");
    if (nothing(r)) return this.presence(l, env);
    if (nothing(l)) return this.presence(r, env);
    return [...this.paths(l, env, mode), ...this.paths(r, env, mode)];
  }

  /** An operand read as yes or no: a bare name there only says that the thing is there. */
  private presence(from: ts.Expression, env: Env): Path[] {
    const e = bare(from);
    const found = this.paths(e, env, "condition");
    return ts.isIdentifier(e) || ts.isPropertyAccessExpression(e)
      ? this.objects(e, env).length === 0 && !this.computed(e, env)
        ? found.map((p) => ({ ...p, presence: true }))
        : found
      : found;
  }

  /** A name for a computed answer (`const dirty = …`), not for the data itself. */
  private computed(e: ts.Expression, env: Env): boolean {
    if (ts.isPropertyAccessExpression(e)) return this.objects(e.expression, env).length > 0;
    const symbol = symbolOf(this.tree, e);
    const given = symbol && env.get(symbol);
    if (given) {
      const x = bare(given.expr);
      return (
        !(ts.isIdentifier(x) || ts.isPropertyAccessExpression(x)) || this.computed(x, given.env)
      );
    }
    const at = symbol?.valueDeclaration;
    if (!at || !ts.isVariableDeclaration(at) || !at.initializer) return false;
    const init = bare(at.initializer);
    return (
      !(ts.isIdentifier(init) || ts.isPropertyAccessExpression(init)) || this.computed(init, env)
    );
  }

  private call(e: ts.CallExpression, env: Env, mode: Mode): Path[] {
    const callee = bare(e.expression);
    if (ts.isPropertyAccessExpression(callee) && !symbolOf(this.tree, callee)) {
      const over = callee.expression;
      const fn = e.arguments[0] && this.inline(e.arguments[0]);
      if (fn && LISTS.has(callee.name.text) && mode === "condition" && callee.name.text !== "find")
        return returnsOf(fn).flatMap((r) => this.paths(r, env, mode));
      return [
        ...this.paths(over, env, mode),
        ...(fn ? [] : e.arguments.flatMap((a) => this.paths(a, env, mode))),
      ];
    }
    const fn = functionOf(this.tree, callee);
    if (!fn) {
      const first = e.arguments[0] && this.inline(e.arguments[0]);
      if (first) return returnsOf(first).flatMap((r) => this.paths(r, env, mode));
      return e.arguments.flatMap((a) => this.paths(a, env, mode));
    }
    const inner = this.callEnv(fn, e.arguments, env);
    return returnsOf(fn).flatMap((r) => this.paths(r, inner, mode));
  }

  private inline(e: ts.Expression) {
    const x = bare(e);
    return isFunction(x) ? x : undefined;
  }

  private member(base: ts.Expression, name: string, env: Env, mode: Mode): Path[] {
    const literals = this.objects(base, env);
    if (literals.length > 0)
      return literals.flatMap((o) => this.property(o.literal, name, o.env, mode));
    return this.paths(base, env, mode).map((p) =>
      name === "length" ? p : { ...p, way: [...p.way, name] },
    );
  }

  private property(
    literal: ts.ObjectLiteralExpression,
    name: string,
    env: Env,
    mode: Mode,
  ): Path[] {
    for (const p of literal.properties) {
      if (ts.isPropertyAssignment(p) && p.name.getText() === name)
        return this.paths(p.initializer, env, mode);
      if (ts.isShorthandPropertyAssignment(p) && p.name.text === name)
        return this.named(p.name, env, mode);
    }
    return literal.properties.flatMap((p) =>
      ts.isSpreadAssignment(p) ? this.member(p.expression, name, env, mode) : [],
    );
  }

  private named(id: ts.Identifier, env: Env, mode: Mode): Path[] {
    if (id.text === "undefined") return [];
    const symbol = symbolOf(this.tree, id);
    if (!symbol) return [];
    const given = env.get(symbol);
    if (given) return this.paths(given.expr, given.env, mode);
    const self: Path = { root: symbol, way: [], state: false };
    const at = symbol.valueDeclaration;
    if (!at) return [self];
    if (ts.isBindingElement(at)) return this.binding(at, env, mode, self);
    if (ts.isParameter(at)) return this.parameter(at, null, env, mode, self);
    if (!ts.isVariableDeclaration(at) || !at.initializer) return [self];
    const found = this.paths(at.initializer, env, mode);
    return found.length > 0 ? found : [self];
  }

  /** `const [text, setText] = useState("")`: `text` is where the typing is kept. */
  private isState(at: ts.BindingElement): boolean {
    const owner = at.parent.parent;
    if (!ts.isArrayBindingPattern(at.parent) || !ts.isVariableDeclaration(owner)) return false;
    const init = owner.initializer && bare(owner.initializer);
    return (
      at.parent.elements[0] === at &&
      init !== undefined &&
      ts.isCallExpression(init) &&
      /^use(State|Reducer)$/.test(nameOf(this.tree, init.expression))
    );
  }

  private binding(at: ts.BindingElement, env: Env, mode: Mode, self: Path): Path[] {
    if (this.isState(at)) return [{ ...self, state: true }];
    const name = ts.isArrayBindingPattern(at.parent) ? ANY : (at.propertyName ?? at.name).getText();
    const owner = at.parent.parent;
    if (ts.isVariableDeclaration(owner)) {
      if (!owner.initializer) return [self];
      const found = this.member(owner.initializer, name, env, mode);
      return found.length > 0 ? found : [self];
    }
    if (ts.isParameter(owner)) return this.parameter(owner, name, env, mode, self);
    return [self];
  }

  /** A parameter: what the call gave it, what a list hands its callback, or what the places that draw it pass. */
  private parameter(
    at: ts.ParameterDeclaration,
    name: string | null,
    env: Env,
    mode: Mode,
    self: Path,
  ): Path[] {
    const own = (at as unknown as { symbol?: ts.Symbol }).symbol;
    const given = own && env.get(own);
    const take = (e: ts.Expression, scope: Env) =>
      name === null ? this.paths(e, scope, mode) : this.member(e, name, scope, mode);
    if (given) return take(given.expr, given.env);
    const fn = at.parent;
    const first = fn.parameters[0] === at;
    const list = this.listOf(fn);
    if (list)
      return first
        ? this.member(list, ANY, env, mode).map((p) =>
            name === null ? p : { ...p, way: [...p.way, name] },
          )
        : [];
    const component = this.symbolOfFunction(fn);
    if (!component || !first) return [self];
    const here = (this.sites.get(component) ?? []).filter((t) => pathOf(t) === pathOf(at));
    if (here.length > 0) this.through.add(component);
    const found = here.flatMap((tag) => {
      if (name === null) return [];
      const value = attr(tag, name);
      if (value && value !== true) return this.paths(value, EMPTY, mode);
      return tag.attributes.properties.flatMap((p) =>
        ts.isJsxSpreadAttribute(p) ? this.member(p.expression, name, EMPTY, mode) : [],
      );
    });
    if (found.length > 0) return found;
    this.through.add(component);
    return [name === null ? self : { ...self, root: own ?? self.root, way: [name] }];
  }

  /** The list whose `map` (or `some`, …) calls this function. */
  private listOf(fn: ts.Node): ts.Expression | undefined {
    const call = fn.parent;
    if (!ts.isCallExpression(call) || !call.arguments.includes(fn as ts.Expression))
      return undefined;
    const callee = bare(call.expression);
    return ts.isPropertyAccessExpression(callee) && LISTS.has(callee.name.text)
      ? callee.expression
      : undefined;
  }

  symbolOfFunction(fn: ts.Node): ts.Symbol | undefined {
    const at = ts.isFunctionDeclaration(fn)
      ? fn.name
      : ts.isVariableDeclaration(fn.parent)
        ? fn.parent.name
        : undefined;
    return at && ts.isIdentifier(at) ? symbolOf(this.tree, at) : undefined;
  }

  /** The object literals an expression may be, with what their parameters stand for. */
  objects(from: ts.Expression, env: Env): { literal: ts.ObjectLiteralExpression; env: Env }[] {
    return this.guard(() => {
      const e = bare(from);
      if (ts.isObjectLiteralExpression(e)) return [{ literal: e, env }];
      if (ts.isConditionalExpression(e))
        return [...this.objects(e.whenTrue, env), ...this.objects(e.whenFalse, env)];
      if (ts.isBinaryExpression(e))
        return [...this.objects(e.left, env), ...this.objects(e.right, env)];
      if (ts.isCallExpression(e)) {
        const fn = functionOf(this.tree, bare(e.expression)) ?? this.memo(e);
        if (!fn) return [];
        const inner = this.callEnv(fn, e.arguments, env);
        return returnsOf(fn).flatMap((r) => this.objects(r, inner));
      }
      if (ts.isPropertyAccessExpression(e)) {
        if (e.name.text === "current") return this.kept(e, env);
        return this.objects(e.expression, env).flatMap((o) =>
          o.literal.properties.flatMap((p) =>
            ts.isPropertyAssignment(p) && p.name.getText() === e.name.text
              ? this.objects(p.initializer, o.env)
              : [],
          ),
        );
      }
      if (!ts.isIdentifier(e)) return [];
      const symbol = symbolOf(this.tree, e);
      const given = symbol && env.get(symbol);
      if (given) return this.objects(given.expr, given.env);
      const at = symbol?.valueDeclaration;
      if (!at) return [];
      if (ts.isVariableDeclaration(at))
        return at.initializer ? this.objects(at.initializer, env) : [];
      if (ts.isParameter(at)) return this.handed(at, null);
      if (ts.isBindingElement(at) && ts.isParameter(at.parent.parent))
        return this.handed(at.parent.parent, (at.propertyName ?? at.name).getText());
      return [];
    });
  }

  private memo(e: ts.CallExpression) {
    return nameOf(this.tree, e.expression) === "useMemo" && e.arguments[0]
      ? this.inline(e.arguments[0])
      : undefined;
  }

  /** `ref.current`: whatever the file puts in it. */
  private kept(e: ts.PropertyAccessExpression, env: Env) {
    const ref = symbolOf(this.tree, e.expression);
    const out: { literal: ts.ObjectLiteralExpression; env: Env }[] = [];
    if (!ref) return out;
    for (const n of refsSetIn(e.getSourceFile()))
      if (symbolOf(this.tree, n.left.expression) === ref) out.push(...this.objects(n.right, env));
    return out;
  }

  /** The objects handed to a parameter: a component's property, or the argument of a callback given as a property. */
  private handed(at: ts.ParameterDeclaration, name: string | null) {
    const fn = at.parent;
    const component = this.symbolOfFunction(fn);
    if (component && name !== null)
      return (this.sites.get(component) ?? [])
        .filter((t) => pathOf(t) === pathOf(at))
        .flatMap((tag) => {
          const value = attr(tag, name);
          return value && value !== true ? this.objects(value, EMPTY) : [];
        });
    const property = fn.parent.parent;
    if (name !== null || !ts.isJsxExpression(fn.parent) || !ts.isJsxAttribute(property)) return [];
    const drawn = functionOf(this.tree, (property.parent.parent as Tag).tagName);
    const index = fn.parameters.indexOf(at);
    const out: { literal: ts.ObjectLiteralExpression; env: Env }[] = [];
    if (!drawn) return out;
    walk(drawn.body, (n) => {
      if (!ts.isCallExpression(n) || !ts.isIdentifier(n.expression) || !n.arguments[index]) return;
      const called = symbolOf(this.tree, n.expression)?.valueDeclaration;
      if (
        called &&
        ts.isBindingElement(called) &&
        called.parent.parent === drawn.parameters[0] &&
        (called.propertyName ?? called.name).getText() === property.name.getText()
      )
        out.push(...this.objects(n.arguments[index]!, EMPTY));
    });
    return out;
  }
}

// ------------------------------------------------------------------------------------------------------- the question

/** Whether a call puts the question, and which argument says what would be lost. */
function questionArgument(tree: Tree, call: ts.CallExpression, d: QuestionNames): number | null {
  const callee = bare(call.expression);
  if (ts.isIdentifier(callee) && d.leaveHooks.includes(nameOf(tree, callee))) return 0;
  const fromHook = (e: ts.Expression | undefined) =>
    e !== undefined &&
    ts.isCallExpression(bare(e)) &&
    d.askHooks.includes(nameOf(tree, (bare(e) as ts.CallExpression).expression));
  if (ts.isPropertyAccessExpression(callee) && callee.name.text === d.ask) {
    const at = symbolOf(tree, callee.expression)?.valueDeclaration;
    return at && ts.isVariableDeclaration(at) && fromHook(at.initializer) ? 1 : null;
  }
  const at = ts.isIdentifier(callee) ? symbolOf(tree, callee)?.valueDeclaration : undefined;
  return at &&
    ts.isBindingElement(at) &&
    (at.propertyName ?? at.name).getText() === d.ask &&
    ts.isVariableDeclaration(at.parent.parent) &&
    fromHook(at.parent.parent.initializer)
    ? 1
    : null;
}

/** What each file's questions look at. */
function askedPaths(tree: Tree, sites: Map<ts.Symbol, Tag[]>, file: ts.SourceFile, d: TypedNames) {
  const tracer = new Tracer(tree, sites);
  const paths: Path[] = [];
  const states = new Set<ts.Symbol>();
  tagsAndCallsIn(file).forEach((n) => {
    if (!ts.isCallExpression(n)) return;
    const index = questionArgument(tree, n, d);
    const leave = index === null ? undefined : n.arguments[index];
    if (!leave) return;
    for (const { literal, env } of tracer.objects(leave, EMPTY))
      for (const p of literal.properties) {
        if (ts.isPropertyAssignment(p) && p.name.getText() === d.dirty) {
          const seen = tracer.paths(p.initializer, env, "condition");
          paths.push(...seen);
          for (const q of seen) states.add(q.root);
          // `typed ? { dirty: true } : null`: the question hangs on the state in front of it.
          const choice = p.parent.parent;
          if (
            p.initializer.kind === ts.SyntaxKind.TrueKeyword &&
            ts.isConditionalExpression(choice)
          )
            for (const q of tracer.paths(choice.condition, env, "condition")) states.add(q.root);
        }
        if (ts.isShorthandPropertyAssignment(p) && p.name.text === d.dirty)
          paths.push(...tracer.paths(p.name, env, "condition"));
      }
  });
  return { paths, states };
}

/** Whether the question looks at this text: the same variable, and a way in that contains it. */
const looksAt = (asked: Path, text: Path) =>
  asked.root === text.root &&
  asked.way.length <= text.way.length &&
  asked.way.every((w, i) => w === ANY || w === text.way[i]) &&
  (!asked.presence || asked.way.length === text.way.length);

// ------------------------------------------------------------------------------------------------------- typed fields

interface Place {
  file: string;
  what: string;
  tag: Tag;
}

/**
 * Whether a tag stands in a dialog that asks: directly, through a component that puts its children in one, or because
 * the component it belongs to is only ever drawn inside one.
 */
function inAskingDialog(
  tree: Tree,
  sites: Map<ts.Symbol, Tag[]>,
  tag: Tag,
  d: Pick<TypedNames, "dialogs">,
  deep = 0,
): boolean {
  let owner: ts.Node | undefined;
  for (let n: ts.Node = tag.parent; n; n = n.parent) {
    if (ts.isJsxElement(n) && n.openingElement !== tag && asks(tree, n.openingElement, d))
      return true;
    if (isFunction(n) && ts.isSourceFile(topOf(n).parent)) owner = n;
  }
  const component = owner && new Tracer(tree, sites).symbolOfFunction(owner);
  const drawn = (component && sites.get(component)) ?? [];
  return (
    deep < 5 && drawn.length > 0 && drawn.every((s) => inAskingDialog(tree, sites, s, d, deep + 1))
  );
}

/** Whether an answer is `false`, also through a constant or what a property is when nobody gives it. */
function saysNo(tree: Tree, from: ts.Expression, deep = 0): boolean {
  const e = bare(from);
  if (e.kind === ts.SyntaxKind.FalseKeyword) return true;
  if (deep > 5 || !ts.isIdentifier(e)) return false;
  const at = symbolOf(tree, e)?.valueDeclaration;
  const given = at && ts.isBindingElement(at) ? at.initializer : constantOf(tree, e);
  return given !== undefined && saysNo(tree, given, deep + 1);
}

/** Whether an object spread onto a dialog turns its question off; one that cannot be read may, so it counts. */
function turnsOff(tree: Tree, from: ts.Expression, off: string): boolean {
  const e = bare(from);
  if (ts.isConditionalExpression(e))
    return turnsOff(tree, e.whenTrue, off) || turnsOff(tree, e.whenFalse, off);
  const literal = ts.isObjectLiteralExpression(e) ? e : constantOf(tree, e);
  if (!literal || !ts.isObjectLiteralExpression(literal)) return true;
  return literal.properties.some((p) => {
    if (ts.isSpreadAssignment(p)) return turnsOff(tree, p.expression, off);
    if (ts.isPropertyAssignment(p)) return p.name.getText() === off && saysNo(tree, p.initializer);
    return ts.isShorthandPropertyAssignment(p) && p.name.text === off && saysNo(tree, p.name);
  });
}

function asks(tree: Tree, tag: Tag, d: Pick<TypedNames, "dialogs">, deep = 0): boolean {
  const dialog = d.dialogs.find((x) => x.tag === tagName(tree, tag));
  if (dialog) {
    const own = attr(tag, dialog.off);
    if (own) return own === true || !saysNo(tree, own);
    return !tag.attributes.properties.some(
      (p) => ts.isJsxSpreadAttribute(p) && turnsOff(tree, p.expression, dialog.off),
    );
  }
  const shell = functionOf(tree, tag.tagName);
  if (!shell || deep > 5) return false;
  let found = false;
  walk(shell.body, (n) => {
    if (
      !ts.isJsxExpression(n) ||
      !n.expression ||
      !/^(props\.)?children$/.test(textOf(n.expression))
    )
      return;
    for (let up: ts.Node = n.parent; up !== shell.body.parent; up = up.parent)
      if (ts.isJsxElement(up) && asks(tree, up.openingElement, d, deep + 1)) found = true;
  });
  return found;
}

/** Whether what a node belongs to is drawn, or called by something drawn, inside a panel that is not the record. */
function inOverlay(
  tree: Tree,
  sites: Map<ts.Symbol, Tag[]>,
  node: ts.Node,
  d: TypedNames,
  seen = new Set<ts.Node>(),
): boolean {
  for (let n: ts.Node = node.parent; n; n = n.parent)
    if (ts.isJsxElement(n) && d.overlays.includes(tagName(tree, n.openingElement))) return true;
  const top = topOf(node);
  if (seen.has(top)) return false;
  seen.add(top);
  const owner = ownerOf(tree, top);
  if (!owner) return false;
  const drawn: ts.Node[] = [...(sites.get(owner) ?? [])];
  if (/^use[A-Z]/.test(owner.name))
    for (const file of tree.files.values())
      if (file.text.includes(owner.name))
        for (const n of tagsAndCallsIn(file))
          if (ts.isCallExpression(n) && symbolOf(tree, bare(n.expression)) === owner) drawn.push(n);
  return drawn.some((n) => inOverlay(tree, sites, n, d, seen));
}

/** The function or the constant a statement of a file declares. */
function ownerOf(tree: Tree, top: ts.Node): ts.Symbol | undefined {
  const at = ts.isFunctionDeclaration(top)
    ? top.name
    : ts.isVariableStatement(top)
      ? top.declarationList.declarations[0]?.name
      : undefined;
  return at && ts.isIdentifier(at) ? symbolOf(tree, at) : undefined;
}

/** The value a field shows: its own, or that of the tag around it which holds it. */
function valueOf(tree: Tree, tag: Tag, d: TypedNames): ts.Expression | undefined {
  const own = attr(tag, "value") ?? attr(tag, "defaultValue");
  if (own && own !== true) return own;
  for (let n: ts.Node = tag.parent; n && !ts.isFunctionLike(n); n = n.parent)
    if (ts.isJsxElement(n) && d.valueRoots.includes(tagName(tree, n.openingElement))) {
      const held = attr(n.openingElement, "value");
      return held === true ? undefined : held;
    }
  return undefined;
}

/** Every file reached from the declarations of `from`, by what they use as a value; one at a time, as it is met. */
function* drawnFrom(tree: Tree, from: ts.SourceFile): Generator<string, void> {
  const seen = new Set<ts.Node>();
  function* visit(top: ts.Node): Generator<string, void> {
    if (seen.has(top)) return;
    seen.add(top);
    yield pathOf(top);
    for (const n of valueNamesIn(top)) {
      const at = symbolOf(tree, n)?.valueDeclaration;
      if (at && !ts.isSourceFile(at)) yield* visit(topOf(at));
    }
  }
  yield pathOf(from);
  for (const statement of from.statements) yield* visit(statement);
}

export function checkTyped(tree: Tree, d: TypedNames): Report {
  const sites = sitesIn(tree);
  const problems: string[] = [];
  const listed: string[] = [];
  const counts = {
    files: 0,
    filesWithField: 0,
    fields: 0,
    dialog: 0,
    wired: 0,
    held: 0,
    exempt: 0,
  };
  const unused = [...d.reasons];
  const usedHolders = new Set<TypedNames["holders"][number]>();
  const askedBy = new Map<string, ReturnType<typeof askedPaths>>();
  const askedIn = (file: string) => {
    let known = askedBy.get(file);
    const source = tree.files.get(file);
    if (!known && source) askedBy.set(file, (known = askedPaths(tree, sites, source, d)));
    return known ?? { paths: [], states: new Set<ts.Symbol>() };
  };
  const drawnBy = new Map<string, { met: Set<string>; more: Iterator<string, void> }>();
  /** Whether `holder` draws something of `file`; goes no further than it has to, and goes on from there next time. */
  const draws = (holder: string, file: string): boolean => {
    let known = drawnBy.get(holder);
    if (!known) {
      const source = tree.files.get(holder);
      if (!source) return false;
      drawnBy.set(holder, (known = { met: new Set(), more: drawnFrom(tree, source) }));
    }
    while (!known.met.has(file)) {
      const next = known.more.next();
      if (next.done) return false;
      known.met.add(next.value);
    }
    return true;
  };
  const excused = (file: string, what: string) => {
    const at = unused.findIndex((r) => r.file === file && r.what === what);
    if (at < 0) return false;
    const [r] = unused.splice(at, 1);
    listed.push(`${file} ${what}: ${r!.why}`);
    return true;
  };
  const say = (file: string, what: string) =>
    problems.push(`typed place without a leave question: ${file} ${what}`);

  const places: Place[] = [];
  for (const [file, source] of tree.files) {
    if (!file.endsWith(".tsx")) continue;
    counts.files += 1;
    tagsAndCallsIn(source).forEach((n) => {
      if (
        ts.isCallExpression(n) &&
        ts.isIdentifier(n.expression) &&
        d.leaveHooks.includes(nameOf(tree, n.expression)) &&
        inOverlay(tree, sites, n, d)
      )
        problems.push(
          `question asked outside the record: ${file} ${ownerOf(tree, topOf(n))?.name ?? "?"}`,
        );
      if (!isTag(n)) return;
      const inPlace = attr(n, "contentEditable");
      const edited = inPlace === true || (inPlace !== undefined && !saysNo(tree, inPlace));
      if (!edited && !d.fields.includes(tagName(tree, n))) return;
      const type = attr(n, "type");
      const readOnly = attr(n, "readOnly");
      if (type && type !== true && ts.isStringLiteral(type) && type.text === "file") return;
      if (readOnly === true || (readOnly && readOnly.kind === ts.SyntaxKind.TrueKeyword)) return;
      const value = valueOf(tree, n, d);
      places.push({ file, tag: n, what: value ? textOf(value) : tagName(tree, n) });
    });
  }
  counts.fields = places.length;
  counts.filesWithField = new Set(places.map((p) => p.file)).size;

  for (const { file, what, tag } of places) {
    if (inAskingDialog(tree, sites, tag, d)) {
      counts.dialog += 1;
      continue;
    }
    const tracer = new Tracer(tree, sites);
    const value = valueOf(tree, tag, d);
    const texts = value ? tracer.paths(value, EMPTY, "text").filter((p) => p.state) : [];
    const asked = askedIn(file).paths;
    if (texts.length > 0 && texts.every((t) => asked.some((a) => looksAt(a, t)))) {
      counts.wired += 1;
      continue;
    }
    if (excused(file, what)) {
      counts.exempt += 1;
      continue;
    }
    const holders = d.holders.filter((h) => h.file === file && h.what === what);
    if (holders.length === 0) {
      say(file, what);
      continue;
    }
    counts.held += 1;
    holders.forEach((h) => usedHolders.add(h));
    // The components of this file that hand the text in: each place that draws one, in any file, has to be covered.
    const wrappers = [...tracer.through].filter((c) => c.valueDeclaration);
    for (const c of wrappers)
      for (const site of sites.get(c) ?? []) {
        const at = pathOf(site);
        if (at === file || inAskingDialog(tree, sites, site, d)) continue;
        if (holders.some((h) => draws(h.holder, at))) continue;
        if (!excused(at, c.name)) say(at, c.name);
      }
  }

  for (const h of d.holders) {
    if (!usedHolders.has(h)) problems.push(`stale holder: ${h.file} ${h.what}`);
    const asked = askedIn(h.holder);
    if (!draws(h.holder, h.file)) {
      problems.push(`holder does not render it: ${h.holder} ${h.file}`);
      continue;
    }
    const [root, ...way] = h.text.split(".");
    const known =
      h.text === "body"
        ? hearsItsBody(tree, tree.files.get(h.holder)!, asked.states)
        : asked.paths.some(
            (p) =>
              p.state && p.root.name === root && !p.presence && way.every((w, i) => p.way[i] === w),
          );
    if (!known) problems.push(`holder forgot the value: ${h.holder} ${h.text}`);
  }
  for (const r of unused) problems.push(`stale exemption: ${r.file} ${r.what}`);
  return { counts, listed, problems };
}

/** Every control of a dialog that sends: one that nothing holds still can be changed after what it said was sent. */
export function checkFree(tree: Tree, d: FreeNames): Report {
  const sites = sitesIn(tree);
  const problems: string[] = [];
  const listed: string[] = [];
  const counts = { controls: 0, held: 0, exempt: 0 };
  const unused = [...d.reasons];
  for (const [file, source] of tree.files) {
    if (!file.endsWith(".tsx")) continue;
    tagsAndCallsIn(source).forEach((n) => {
      if (!isTag(n)) return;
      const change = d.changes.find((name) => attr(n, name) !== undefined);
      if (!change || !inAskingDialog(tree, sites, n, d)) return;
      counts.controls += 1;
      const locks = d.locks.map((name) => attr(n, name)).filter((v) => v !== undefined);
      if (locks.some((v) => v === true || !saysNo(tree, v))) {
        counts.held += 1;
        return;
      }
      const given = attr(n, "value") ?? attr(n, "checked");
      const what = `${tagName(tree, n)} ${given && given !== true ? textOf(given) : change}`;
      const at = unused.findIndex((r) => r.file === file && r.what === what);
      if (at < 0) {
        problems.push(`control free while its dialog sends: ${file} ${what}`);
        return;
      }
      counts.exempt += 1;
      listed.push(`${file} ${what}: ${unused.splice(at, 1)[0]!.why}`);
    });
  }
  for (const r of unused) problems.push(`stale exemption: ${r.file} ${r.what}`);
  return { counts, listed, problems };
}

/** Whether a tag of the file sets, on every key typed inside it, the state its question hangs on. */
function hearsItsBody(tree: Tree, file: ts.SourceFile, states: Set<ts.Symbol>): boolean {
  let heard = false;
  walk(file, (n) => {
    if (!isTag(n)) return;
    const on = attr(n, "onInput");
    if (!on || on === true) return;
    walk(on, (c) => {
      if (!ts.isCallExpression(c) || !ts.isIdentifier(c.expression)) return;
      const at = symbolOf(tree, c.expression)?.valueDeclaration;
      if (!at || !ts.isBindingElement(at) || !ts.isArrayBindingPattern(at.parent)) return;
      const state = at.parent.elements[0];
      if (state && ts.isBindingElement(state) && at.parent.elements[1] === at)
        for (const s of states) if (s.valueDeclaration === state) heard = true;
    });
  });
  return heard;
}

// ---------------------------------------------------------------------------------------------- what opens over a record

/** The methods that can move the address, by any object: `checkOpeners` then asks what they are called on. */
const METHODS = /^(pushState|replaceState|back|forward|go|push|replace|set|append|delete)$/;

export function checkOpeners(tree: Tree, d: OpenerNames): Report {
  const problems: string[] = [];
  const listed: string[] = [];
  const counts = {
    files: tree.files.size,
    straight: 0,
    mustAsk: 0,
    address: 0,
    links: 0,
    home: 0,
    hands: 0,
  };
  const unused = [...d.reasons];
  const found = new Set<string>();
  const judge = (node: ts.Node, what: string) => {
    const file = pathOf(node);
    const at = unused.findIndex((r) => r.file === file && r.what === what);
    if (at < 0) {
      problems.push(
        `record replaced without the leave question: ${file}:${lineOf(node)} (${what})`,
      );
      return;
    }
    const [r] = unused.splice(at, 1);
    listed.push(`${file} ${what}: ${r!.why}`);
  };
  const own = tree.files.get(d.home);
  const declaredIn = (symbol: ts.Symbol | undefined) => symbol?.valueDeclaration?.getSourceFile();
  /** The panel's own question for what stands outside it; another function of the same name does not count. */
  const asksAll = (call: ts.CallExpression) => {
    const symbol = symbolOf(tree, bare(call.expression));
    return symbol !== undefined && d.asksAll.includes(symbol.name) && declaredIn(symbol) === own;
  };
  /** What stands for the browser's history or the router, under any name. */
  const moves = (from: ts.Expression): boolean => {
    const e = bare(from);
    if (/(^|\.)(history|router)$/.test(textOf(e))) return true;
    if (ts.isCallExpression(e)) return nameOf(tree, bare(e.expression)) === d.router;
    const held = constantOf(tree, e);
    return held !== undefined && moves(held);
  };
  /** Every word that can stand for something taken out of an object: `push` of `const { push } = useRouter()`. */
  const takenOut = namesFor(
    tree,
    [...tree.files.values()].flatMap((file) =>
      bindingsIn(file)
        .filter((n) => METHODS.test((n.propertyName ?? n.name).getText()))
        .map((n) => n.name.getText()),
    ),
  );
  /** The method called, and what it is called on; `const { push } = useRouter()` reads as a method too. */
  const methodOf = (call: ts.CallExpression): { name: string; on: ts.Expression } | undefined => {
    const callee = bare(call.expression);
    if (ts.isPropertyAccessExpression(callee))
      return { name: callee.name.text, on: callee.expression };
    const taken = ts.isIdentifier(callee) && takenOut.has(callee.text);
    const at = taken ? symbolOf(tree, callee)?.valueDeclaration : undefined;
    if (!at || !ts.isBindingElement(at) || !ts.isObjectBindingPattern(at.parent)) return undefined;
    const owner = at.parent.parent;
    return ts.isVariableDeclaration(owner) && owner.initializer && moves(owner.initializer)
      ? { name: (at.propertyName ?? at.name).getText(), on: owner.initializer }
      : undefined;
  };
  const inQuestion = (node: ts.Node) => {
    for (let n = node; n.parent; n = n.parent)
      if (
        ts.isCallExpression(n.parent) &&
        n.parent.expression !== n &&
        (questionArgument(tree, n.parent, d) === 1 || asksAll(n.parent))
      )
        return true;
    return false;
  };
  /** What a `const` holds; nothing for a function, whose words are not an address. */
  const heldBy = (e: ts.Expression): ts.Expression | undefined => {
    const at = symbolOf(tree, e)?.valueDeclaration;
    const constant =
      at && ts.isVariableDeclaration(at) && ts.getCombinedNodeFlags(at) & ts.NodeFlags.Const;
    const init = constant && at.initializer ? bare(at.initializer) : undefined;
    return isFunction(init) ? undefined : init;
  };
  const isParam = (e: ts.Expression | undefined): boolean => {
    if (!e) return false;
    if (ts.isStringLiteralLike(e)) return d.params.includes(e.text);
    if (ts.isPropertyAccessExpression(e) && ts.isIdentifier(e.expression)) {
      const held = heldBy(e.expression);
      return Boolean(
        held &&
        ts.isObjectLiteralExpression(held) &&
        held.properties.some(
          (p) =>
            ts.isPropertyAssignment(p) &&
            p.name.getText() === e.name.text &&
            isParam(p.initializer),
        ),
      );
    }
    return isParam(heldBy(e));
  };
  /** A function of `home` that gives such an address, or what its hook gave: `const href = useRecordHref()`. */
  const givesAddress = (callee: ts.Expression): boolean => {
    const symbol = symbolOf(tree, callee);
    if (symbol && d.hrefs.includes(symbol.name) && declaredIn(symbol) === own) return true;
    const held = ts.isIdentifier(callee) ? heldBy(callee) : undefined;
    return Boolean(held && ts.isCallExpression(held) && givesAddress(bare(held.expression)));
  };
  /** Whether an address opens something over the record, followed through the constants it is made of. */
  const namesParam = (e: ts.Expression, deep = 0): boolean => {
    let named = false;
    walk(e, (n) => {
      if (named) return;
      if (ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n))
        named = d.params.some((p) => new RegExp(`[?&]${p}=`).test(n.text));
      else if (ts.isTemplateExpression(n))
        named = n.templateSpans.some((span, i) => {
          const before = i === 0 ? n.head.text : n.templateSpans[i - 1]!.literal.text;
          return (
            /[?&]$/.test(before) && span.literal.text.startsWith("=") && isParam(span.expression)
          );
        });
      else if (ts.isCallExpression(n)) named = givesAddress(bare(n.expression));
      else if (ts.isIdentifier(n) && !ts.isPropertyAccessExpression(n.parent) && deep < 5) {
        const held = heldBy(n);
        named = held !== undefined && namesParam(held, deep + 1);
      }
    });
    return named;
  };
  /** The link's own handler stops the browser from following it: where it goes then is a call, judged as every other. */
  const opensInPlace = (tag: Tag): boolean => {
    const given = attr(tag, "onClick");
    if (!given || given === true) return false;
    const e = bare(given);
    // `onClick={open(id)}`: the function that makes the handler holds the handler's words too.
    const handler = isFunction(e)
      ? e
      : functionOf(tree, ts.isCallExpression(e) ? bare(e.expression) : e);
    let stops = false;
    if (handler)
      walk(handler.body, (n) => {
        stops ||=
          ts.isCallExpression(n) &&
          ts.isPropertyAccessExpression(n.expression) &&
          n.expression.name.text === "preventDefault";
      });
    return stops;
  };

  const historyMove = (n: ts.Node): boolean => {
    const method = ts.isCallExpression(n) ? methodOf(n) : undefined;
    return (
      method !== undefined &&
      /^((push|replace)State|back|forward|go)$/.test(method.name) &&
      moves(method.on)
    );
  };
  /**
   * Inside `home` itself: what moves the address there and does not stand in the question. A function of its own, or a
   * constant that holds one, passes the move on to whoever names it; one that `home` gives away is judged there.
   */
  const movers = new Set<ts.Symbol>();
  const given = new Set<ts.Symbol>();
  const excused = [...d.straight, ...d.hands];
  const judgeHome = (source: ts.SourceFile) => {
    const file = tree.checker.getSymbolAtLocation(source);
    for (const s of file ? tree.checker.getExportsOfModule(file) : [])
      given.add(s.flags & ts.SymbolFlags.Alias ? tree.checker.getAliasedSymbol(s) : s);
    const holderOf = (n: ts.Node): ts.Symbol | undefined => {
      let inFunction = false;
      for (let at = n.parent; !ts.isSourceFile(at); at = at.parent) {
        if (ts.isFunctionDeclaration(at) && at.name) return symbolOf(tree, at.name);
        inFunction ||= isFunction(at) || ts.isMethodDeclaration(at);
        if (inFunction && ts.isVariableDeclaration(at) && ts.isIdentifier(at.name))
          return symbolOf(tree, at.name);
      }
      return undefined;
    };
    const names = (n: ts.Node): boolean => {
      if (!ts.isIdentifier(n) || ts.isExportSpecifier(n.parent) || ts.isTypeQueryNode(n.parent))
        return false;
      const symbol = symbolOf(tree, n);
      // One that goes straight on purpose is excused where it is called, here as anywhere.
      const straight = symbol && given.has(symbol) && excused.includes(symbol.name);
      if (!symbol || !(straight || movers.has(symbol))) return false;
      return (symbol.valueDeclaration as { name?: ts.Node } | undefined)?.name !== n;
    };
    let hits: { node: ts.Node; holder: ts.Symbol | undefined }[] = [];
    for (let before = -1; before !== movers.size;) {
      before = movers.size;
      hits = [];
      tagsCallsAndNamesIn(source).forEach((n) => {
        if ((historyMove(n) || names(n)) && !inQuestion(n))
          hits.push({ node: n, holder: holderOf(n) });
      });
      for (const { holder } of hits) if (holder && !given.has(holder)) movers.add(holder);
    }
    for (const { node, holder } of hits) {
      if (holder && !given.has(holder)) continue;
      counts.home += 1;
      if (holder && excused.includes(holder.name)) continue;
      judge(node, `${holder?.name ?? "module"}: ${textOf(node)}`);
    }
  };
  if (own) judgeHome(own);
  /** The names `home` writes as `{ navigate }`: only a property of such a name can be one it hands out. */
  const shorthands = new Set<string>();
  if (own) for (const n of shorthandsIn(own)) shorthands.add(n.name.text);
  /** `address.navigate` of what a hook of `hands` gave. Asks for the type of what it stands on, so by name first. */
  const handed = (n: ts.Identifier): boolean => {
    if (!shorthands.has(n.text)) return false;
    const at = ts.isPropertyAccessExpression(n.parent)
      ? tree.checker.getSymbolAtLocation(n)?.valueDeclaration
      : undefined;
    if (!at || at.getSourceFile() !== own || !ts.isShorthandPropertyAssignment(at)) return false;
    const value = tree.checker.getShorthandAssignmentValueSymbol(at);
    return value !== undefined && movers.has(value);
  };

  const mayName = namesFor(tree, [...d.straight, ...d.hands, ...d.mustAsk]);
  for (const [file, source] of tree.files)
    tagsCallsAndNamesIn(source).forEach((n) => {
      if (ts.isIdentifier(n)) {
        if (!mayName.has(n.text) && !shorthands.has(n.text)) return;
        const parent = n.parent;
        if (ts.isImportSpecifier(parent) || ts.isExportSpecifier(parent)) return;
        if (file !== d.home && handed(n)) {
          counts.hands += 1;
          if (!inQuestion(n)) judge(n, textOf(parent));
          return;
        }
        const member = ts.isPropertyAccessExpression(parent) && parent.name === n;
        const symbol = symbolOf(tree, member ? parent : n);
        if (!symbol?.valueDeclaration) return;
        const isDeclaration = (symbol.valueDeclaration as { name?: ts.Node }).name === n;
        if (d.straight.includes(symbol.name) && declaredIn(symbol) === own) {
          if (isDeclaration) found.add(symbol.name);
          if (isDeclaration || file === d.home) return;
          counts.straight += 1;
          if (!inQuestion(n)) judge(n, n.text);
        } else if (d.hands.includes(symbol.name) && declaredIn(symbol) === own) {
          if (isDeclaration) found.add(symbol.name);
          if (isDeclaration || file === d.home || ts.isTypeQueryNode(parent)) return;
          counts.hands += 1;
          judge(n, n.text);
        } else if (
          d.mustAsk.includes(symbol.name) &&
          ts.isSourceFile(topOf(symbol.valueDeclaration).parent)
        ) {
          if (isDeclaration) found.add(symbol.name);
          if (isDeclaration) return;
          counts.mustAsk += 1;
          if (!inQuestion(n)) judge(n, n.text);
        }
        return;
      }
      if (file === d.home) return;
      if (isTag(n)) {
        const href = attr(n, "href");
        if (!href || href === true || !namesParam(href)) return;
        counts.links += 1;
        if (!opensInPlace(n)) judge(href, `href=${textOf(href.parent)}`);
        return;
      }
      if (!ts.isCallExpression(n)) return;
      const method = methodOf(n);
      if (!method) return;
      const { name, on } = method;
      const writes =
        (/^((push|replace)State|back|forward|go)$/.test(name) && moves(on)) ||
        (/^(push|replace)$/.test(name) && n.arguments[0] && namesParam(n.arguments[0])) ||
        (/^(set|append|delete)$/.test(name) && isParam(n.arguments[0]));
      if (!writes) return;
      counts.address += 1;
      judge(n, textOf(n));
    });
  for (const name of [...d.asksAll, ...d.hrefs])
    if (own?.statements.some((s) => ts.isFunctionDeclaration(s) && s.name?.text === name))
      found.add(name);
  for (const name of [...d.straight, ...d.hands, ...d.mustAsk, ...d.asksAll, ...d.hrefs])
    if (!found.has(name)) problems.push(`declared name is not there: ${name}`);
  for (const r of unused) problems.push(`stale exemption: ${r.file} ${r.what}`);
  return { counts, listed, problems };
}

function topOf(node: ts.Node): ts.Node {
  let at = node;
  while (at.parent && !ts.isSourceFile(at.parent)) at = at.parent;
  return at;
}

// ------------------------------------------------------------------------------------------------------- locked buttons

export interface LockedNames {
  /** Tags that draw a button. */
  buttons: readonly string[];
  /** Properties that lock one: `disabled` and its like. */
  locks: readonly string[];
  /** Names that say something is being sent. */
  busy: readonly string[];
  reasons: readonly Reason[];
  debts: readonly { file: string; what: string; row: string }[];
}

/** Keeps the exceptions of a check: each line excuses one place, and a line left over is itself a problem. */
class Excuses {
  readonly listed: string[] = [];
  readonly counts = { reasons: 0, debts: 0 };
  private readonly reasons: Reason[];
  private readonly debts: { file: string; what: string; row: string }[];

  constructor(d: Pick<LockedNames, "reasons" | "debts">) {
    this.reasons = [...d.reasons];
    this.debts = [...d.debts];
  }

  /** Which kind of line excuses this place, or null when none does. */
  take(file: string, what: string): "reasons" | "debts" | null {
    for (const kind of ["reasons", "debts"] as const) {
      const list: { file: string; what: string }[] = this[kind];
      const at = list.findIndex((r) => r.file === file && r.what === what);
      if (at < 0) continue;
      const [line] = list.splice(at, 1) as [Reason & { row: string }];
      this.listed.push(`${file} ${what}: ${kind === "debts" ? `debt of ${line.row}` : line.why}`);
      return kind;
    }
    return null;
  }

  left(): string[] {
    return [...this.reasons, ...this.debts].map((r) => `stale exemption: ${r.file} ${r.what}`);
  }
}

export function checkLocked(tree: Tree, d: LockedNames): Report {
  const problems: string[] = [];
  const excuses = new Excuses(d);
  const counts = {
    files: 0,
    buttons: 0,
    busy: 0,
    reasons: 0,
    debts: 0,
    handed: 0,
    handedReasons: 0,
  };
  const K = ts.SyntaxKind;
  const constant = (e: ts.Expression) =>
    ts.isLiteralExpression(e) ||
    [K.TrueKeyword, K.FalseKeyword, K.NullKeyword].includes(e.kind) ||
    (ts.isIdentifier(e) && e.text === "undefined");

  /** What `Boolean(…)` and `useMemo(() => …)` answer with. */
  const answersOf = (e: ts.Expression): readonly ts.Expression[] | undefined => {
    if (!ts.isCallExpression(e)) return undefined;
    const name = nameOf(tree, bare(e.expression));
    if (name === "Boolean") return e.arguments;
    const fn = name === "useMemo" && e.arguments[0] ? bare(e.arguments[0]) : undefined;
    return isFunction(fn) ? returnsOf(fn) : undefined;
  };
  /** An answer worked out from others, as told from a text or a value handed on. */
  const worksOut = (from: ts.Expression, deep = 0): boolean => {
    const e = bare(from);
    if (ts.isBinaryExpression(e) || ts.isPrefixUnaryExpression(e) || ts.isConditionalExpression(e))
      return true;
    if (answersOf(e)) return true;
    const held = ts.isIdentifier(e) && deep < 10 ? constantOf(tree, e) : undefined;
    return held !== undefined && worksOut(held, deep + 1);
  };
  /** The locks an object spread onto a button carries, through constants and choices. */
  const spreadLocks = (from: ts.Expression, deep = 0): ts.Expression[] => {
    const e = bare(from);
    if (deep > 5) return [];
    if (ts.isConditionalExpression(e))
      return [...spreadLocks(e.whenTrue, deep + 1), ...spreadLocks(e.whenFalse, deep + 1)];
    if (ts.isBinaryExpression(e)) return spreadLocks(e.right, deep + 1);
    if (ts.isIdentifier(e)) {
      const held = constantOf(tree, e);
      return held ? spreadLocks(held, deep + 1) : [];
    }
    if (!ts.isObjectLiteralExpression(e)) return [];
    const locks = (name: string) => d.locks.includes(name) || d.busy.includes(name);
    return e.properties.flatMap((p) => {
      if (ts.isSpreadAssignment(p)) return spreadLocks(p.expression, deep + 1);
      if (ts.isPropertyAssignment(p))
        return locks(p.name.getText().replace(/["']/g, "")) ? [p.initializer] : [];
      return ts.isShorthandPropertyAssignment(p) && locks(p.name.text) ? [p.name] : [];
    });
  };

  /** Whether an expression says only that something is being sent, down to where its names are declared. */
  const onlyBusy = (from: ts.Expression, deep = 0): boolean => {
    const e = bare(from);
    if (deep > 10) return false;
    if (constant(e)) return true;
    if (ts.isConditionalExpression(e))
      return [e.condition, e.whenTrue, e.whenFalse].every((x) => onlyBusy(x, deep + 1));
    if (ts.isBinaryExpression(e)) return onlyBusy(e.left, deep + 1) && onlyBusy(e.right, deep + 1);
    if (ts.isPropertyAccessExpression(e)) return d.busy.includes(e.name.text);
    const inside = answersOf(e);
    if (inside) return inside.every((x) => onlyBusy(x, deep + 1));
    if (!ts.isIdentifier(e)) return false;
    const at = symbolOf(tree, e)?.valueDeclaration;
    if (at && ts.isVariableDeclaration(at) && at.initializer) {
      const init = bare(at.initializer);
      if (!ts.isCallExpression(init) || answersOf(init)) return onlyBusy(init, deep + 1);
    }
    const name =
      at && ts.isBindingElement(at) && at.propertyName ? at.propertyName.getText() : e.text;
    return d.busy.includes(name);
  };
  const judge = (file: string, what: string): "reasons" | "debts" | null => {
    const kind = excuses.take(file, what);
    if (!kind) problems.push(`button locked by something other than busy: ${file} ${what}`);
    return kind;
  };

  for (const [file, source] of tree.files) {
    if (file.endsWith(".tsx")) counts.files += 1;
    walk(source, (n) => {
      if (isTag(n)) {
        const button = d.buttons.includes(tagName(tree, n));
        for (const a of n.attributes.properties) {
          if (ts.isJsxSpreadAttribute(a)) {
            for (const lock of button ? spreadLocks(a.expression) : []) {
              counts.buttons += 1;
              if (lock.kind !== K.TrueKeyword && onlyBusy(lock)) counts.busy += 1;
              else {
                const kind = judge(file, `...${textOf(a.expression)}: ${textOf(lock)}`);
                if (kind) counts[kind] += 1;
              }
            }
            continue;
          }
          const name = a.name.getText();
          const locks = button && (d.locks.includes(name) || d.busy.includes(name));
          if (!locks && (button || !d.busy.includes(name) || /^[a-z]/.test(tagName(tree, n))))
            continue;
          const value = attr(n, name);
          if (!value) continue;
          const free = value !== true && onlyBusy(value);
          const text = value === true ? name : textOf(value);
          if (locks) {
            counts.buttons += 1;
            if (free) counts.busy += 1;
            else {
              const kind = judge(file, text);
              if (kind) counts[kind] += 1;
            }
          } else {
            // A dialog or a part that locks its own button by what it is told here.
            counts.handed += 1;
            if (!free && judge(file, `${name}={${text}}`)) counts.handedReasons += 1;
          }
        }
        return;
      }
      // `{ busy: a || b }`, `{ busy }`: what a hook tells the button that reads it. A text (copy) is left alone.
      const told = ts.isPropertyAssignment(n)
        ? n.initializer
        : ts.isShorthandPropertyAssignment(n)
          ? n.name
          : undefined;
      if (
        told &&
        ts.isObjectLiteralExpression(n.parent) &&
        d.busy.includes((n as ts.ObjectLiteralElement).name!.getText()) &&
        worksOut(told) &&
        !onlyBusy(told)
      ) {
        if (judge(file, textOf(n))) counts.handedReasons += 1;
      }
    });
  }
  problems.push(...excuses.left());
  return { counts, listed: excuses.listed, problems };
}

// ---------------------------------------------------------------------------------------------------------------- dates

export interface DateNames {
  /** The folder of the shared function: dates are written there. */
  home: string;
  /** Packages that write dates. */
  libraries: readonly string[];
  reasons: readonly Reason[];
  debts: readonly { file: string; what: string; row: string }[];
}

const GETTER = /^get(UTC)?(Date|Month|FullYear)$/;
const CUTS = new Set(["8,10", "5,7", "0,4", "0,10"]);
const JOINS = new Set(["/", "-", "."]);
const DAY_OPTIONS = new Set(["day", "month", "year", "dateStyle", "weekday"]);

export function checkDates(tree: Tree, d: DateNames): Report {
  const problems: string[] = [];
  const excuses = new Excuses(d);
  const counts = { files: 0, found: 0, reasons: 0, debts: 0 };

  const initOf = (e: ts.Expression): ts.Expression | undefined => {
    if (!ts.isIdentifier(e)) return undefined;
    const at = symbolOf(tree, e)?.valueDeclaration;
    return at && ts.isVariableDeclaration(at) ? at.initializer : undefined;
  };
  const method = (e: ts.Expression) =>
    ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression)
      ? { name: e.expression.name.text, on: e.expression.expression, args: e.arguments }
      : undefined;
  const isSplit = (from: ts.Expression, deep = 0): boolean => {
    const e = bare(from);
    if (deep > 8) return false;
    const m = method(e);
    if (m) {
      const by = m.args[0];
      if (m.name === "split") return Boolean(by && ts.isStringLiteral(by) && by.text === "-");
      return isSplit(m.on, deep + 1);
    }
    const init = initOf(e);
    return Boolean(init && isSplit(init, deep + 1));
  };
  const isCut = (e: ts.Expression) => {
    const m = method(e);
    return Boolean(
      m && /^(slice|substring)$/.test(m.name) && CUTS.has(m.args.map((a) => a.getText()).join(",")),
    );
  };
  /** Whether an expression is the day, the month or the year of a date. */
  const isPiece = (from: ts.Expression, deep = 0): boolean => {
    const e = bare(from);
    if (deep > 8) return false;
    const again = (x: ts.Expression) => isPiece(x, deep + 1);
    if (isCut(e)) return true;
    const m = method(e);
    if (m) return GETTER.test(m.name) || again(m.on);
    if (ts.isCallExpression(e)) return e.arguments.some(again);
    if (ts.isBinaryExpression(e)) return again(e.left) || again(e.right);
    if (ts.isTemplateExpression(e)) return e.templateSpans.some((s) => again(s.expression));
    if (ts.isElementAccessExpression(e)) return isSplit(e.expression);
    if (!ts.isIdentifier(e)) return false;
    const at = symbolOf(tree, e)?.valueDeclaration;
    if (at && ts.isBindingElement(at) && ts.isArrayBindingPattern(at.parent)) {
      const owner = at.parent.parent;
      return (
        ts.isVariableDeclaration(owner) && Boolean(owner.initializer && isSplit(owner.initializer))
      );
    }
    const init = initOf(e);
    return Boolean(init && again(init));
  };
  const joins = (n: ts.Node): boolean => {
    if (ts.isTemplateExpression(n))
      return n.templateSpans.some(
        (s, i) =>
          isPiece(s.expression) &&
          n.templateSpans[i + 1] !== undefined &&
          isPiece(n.templateSpans[i + 1]!.expression),
      );
    if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      // a + "/" + b
      const left = bare(n.left);
      return (
        ts.isBinaryExpression(left) &&
        ts.isStringLiteral(left.right) &&
        JOINS.has(left.right.text) &&
        isPiece(n.right) &&
        isPiece(
          ts.isBinaryExpression(left.left) && !isPiece(left.left) ? left.left.right : left.left,
        )
      );
    }
    const m = ts.isCallExpression(n) ? method(n) : undefined;
    const by = m?.args[0];
    if (!m || m.name !== "join" || !by || !ts.isStringLiteral(by) || !JOINS.has(by.text))
      return false;
    let list = bare(m.on);
    for (let inner = method(list); inner && !isSplit(list); inner = method(list))
      list = bare(inner.on);
    list = initOf(list) ?? list;
    return (
      isSplit(list) ||
      (ts.isArrayLiteralExpression(list) && list.elements.filter((x) => isPiece(x)).length > 1)
    );
  };
  /** A number, as far as the tree says: `n: number`, a sum, `Math.abs(…)`. */
  const isNumber = (from: ts.Expression): boolean => {
    const e = bare(from);
    return (
      Boolean(tree.checker.getTypeAtLocation(e).flags & ts.TypeFlags.NumberLike) ||
      (ts.isCallExpression(e) && /^Math\./.test(textOf(e.expression)))
    );
  };
  const formats = (n: ts.Node): boolean => {
    if (ts.isImportDeclaration(n))
      return (
        ts.isStringLiteral(n.moduleSpecifier) &&
        d.libraries.includes(n.moduleSpecifier.text.split("/")[0]!)
      );
    // iso.replace(/…/, "$3/$2/$1")
    const swapped = ts.isCallExpression(n) ? method(n) : undefined;
    const by = swapped?.args[1];
    if (swapped && /^replace(All)?$/.test(swapped.name) && by && ts.isStringLiteralLike(by))
      return /\$\d\D{1,3}\$\d/.test(by.text);
    if (!ts.isPropertyAccessExpression(n)) return false;
    if (n.name.text === "toLocaleDateString") return true;
    if (n.name.text === "DateTimeFormat") return n.expression.getText() === "Intl";
    if (n.name.text !== "toLocaleString" || !ts.isCallExpression(n.parent)) return false;
    const options = n.parent.arguments[1];
    return (
      !isNumber(n.expression) ||
      Boolean(
        options &&
        ts.isObjectLiteralExpression(options) &&
        options.properties.some((p) => p.name && DAY_OPTIONS.has(p.name.getText())),
      )
    );
  };
  /** The parts of a shown expression that are a whole date cut from its text. */
  const shown = (from: ts.Expression, deep = 0): ts.Expression[] => {
    const e = bare(from);
    if (deep > 8) return [];
    const again = (...es: ts.Expression[]) => es.flatMap((x) => shown(x, deep + 1));
    if (ts.isConditionalExpression(e)) return again(e.whenTrue, e.whenFalse);
    if (ts.isBinaryExpression(e)) {
      if (e.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken) return again(e.right);
      return [
        ts.SyntaxKind.PlusToken,
        ts.SyntaxKind.BarBarToken,
        ts.SyntaxKind.QuestionQuestionToken,
      ].includes(e.operatorToken.kind)
        ? again(e.left, e.right)
        : [];
    }
    if (ts.isTemplateExpression(e)) return again(...e.templateSpans.map((s) => s.expression));
    if (ts.isElementAccessExpression(e)) {
      const m = method(bare(e.expression));
      const by = m?.args[0];
      return m?.name === "split" && by && ts.isStringLiteral(by) && by.text === "T" ? [e] : [];
    }
    if (isCut(e)) return [e];
    const init = initOf(e);
    return init && shown(init, deep + 1).length > 0 ? [e] : [];
  };

  const judge = (node: ts.Node) => {
    const file = pathOf(node);
    const what = textOf(node);
    counts.found += 1;
    const kind = excuses.take(file, what);
    if (kind) counts[kind] += 1;
    else problems.push(`date written outside the shared function: ${file}:${lineOf(node)}`);
  };
  for (const [file, source] of tree.files) {
    counts.files += 1;
    if (file.startsWith(d.home)) continue;
    const see = (n: ts.Node) => {
      if (joins(n) || formats(n)) return judge(n);
      if (
        ts.isJsxExpression(n) &&
        n.expression &&
        (ts.isJsxElement(n.parent) || ts.isJsxFragment(n.parent))
      )
        for (const part of shown(n.expression)) judge(part);
      ts.forEachChild(n, see);
    };
    see(source);
  }
  problems.push(...excuses.left());
  return { counts, listed: excuses.listed, problems };
}

// --------------------------------------------------------------------------------------------- buttons at a screen's head

/** Every file that hands the head of a screen something to do: the tag, imported under any name, with this property. */
export function filesWithHeadButton(tree: Tree, head: { tag: string; prop: string }): string[] {
  const files = new Set<string>();
  for (const source of tree.files.values())
    tagsIn(source).forEach((n) => {
      if (tagName(tree, n) !== head.tag) return;
      const given = attr(n, head.prop);
      if (given && !(given !== true && textOf(given) === "undefined")) files.add(pathOf(n));
    });
  return [...files].sort();
}
