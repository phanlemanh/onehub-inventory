// AC-6: the kit now turns five keys on when a repository leaves them out. Read with the kit's own reader, four are said
// here and one is on by default; the config does not change; and every batch package passes the config check of both kits.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { cli, dropTemp, fetchKit, gitShow, isMain, mergeBase, repoRoot, sh, tempDir } from "./kit.mjs";
import { CONFIG, DEFAULT_KEYS, DISPATCH_SHAPE, DOT_DIR, DOT_FILE, DOT_NEW_KEY, NEW_KIT, OLD_KIT } from "./matrix.mjs";

const last = (key) => key.split(".").pop();

// Each default key as the kit reads it from `configText`, and the keys its own key ledger says are on by default.
export async function readKeys(configText, newDir) {
  const { MAC_DINH, docKhoa } = createRequire(import.meta.url)(join(newDir, NEW_KIT.core, "lib/khoa-mac-dinh.cjs"));
  const dir = tempDir("keys");
  try {
    mkdirSync(dirname(join(dir, CONFIG)));
    writeFileSync(join(dir, CONFIG), configText);
    const { stdout } = await sh(process.execPath, [join(newDir, NEW_KIT.core, "scripts/so-khoa.cjs"), "--root", dir, "--nang"]);
    return {
      keys: Object.keys(MAC_DINH).map((key) => ({ key, value: docKhoa(configText, key).giaTri, from: docKhoa(configText, key).nguon })),
      ledger: [...stdout.matchAll(/^đang bật mặc định: (\S+) = /gm)].map((m) => m[1]).sort(),
    };
  } finally {
    dropTemp(dir);
  }
}

// Each batch package of the tree with the word of both kits' config check; `texts` replaces the text of a package.
export async function readDots(root, oldDir, newDir, texts = {}) {
  const [before, after] = await Promise.all([oldDir, newDir].map((d) => import(pathToFileURL(join(d, DISPATCH_SHAPE)).href)));
  const problem = (kit, pkg) => {
    try {
      kit.kiemCauHinh(pkg);
      return null;
    } catch (e) {
      return e.message;
    }
  };
  const names = existsSync(join(root, DOT_DIR)) ? readdirSync(join(root, DOT_DIR)).sort() : [];
  return names
    .filter((name) => existsSync(join(root, DOT_DIR, name, DOT_FILE)))
    .map((name) => {
      const file = `${DOT_DIR}/${name}/${DOT_FILE}`;
      const pkg = JSON.parse(texts[file] ?? readFileSync(join(root, file), "utf8"));
      return { name, file, old: problem(before, pkg), new: problem(after, pkg), declares: pkg.suc_khoe?.[DOT_NEW_KEY] !== undefined };
    });
}

export function judge({ keys, ledger, config, baseConfig, dots }) {
  const red = (what) => ({ ok: false, line: `keys: ${what}` });
  if (
    keys
      .map((k) => k.key)
      .sort()
      .join() !==
    DEFAULT_KEYS.map((k) => k.key)
      .sort()
      .join()
  )
    return red(`the kit's default keys are ${keys.map((k) => k.key).join(", ")}`);
  for (const want of DEFAULT_KEYS) {
    const { value, from } = keys.find((k) => k.key === want.key);
    if (value === want.value) continue;
    return red(
      want.from === "kho"
        ? `${last(want.key)} is ${value}, want ${want.value}`
        : `${last(want.key)} is ${value} from ${from === "kho" ? "the repo" : "the default"}, want ${want.value} from the default`,
    );
  }
  const byDefault = keys
    .filter((k) => k.from !== "kho")
    .map((k) => k.key)
    .sort();
  const wantDefault = DEFAULT_KEYS.filter((k) => k.from !== "kho").map((k) => k.key);
  if (byDefault.join() !== wantDefault.join())
    return red(`on by default: ${byDefault.map(last).sort().join(", ") || "none"}; want only ${wantDefault.map(last).join(", ")}`);
  if (ledger.join() !== byDefault.join())
    return red(`so-khoa.cjs --nang says on by default: ${ledger.map(last).join(", ") || "none"}; the reader says ${byDefault.map(last).join(", ")}`);
  if (config !== baseConfig) return red(`${CONFIG} differs from origin/main`);
  if (dots.length === 0) return red(`no dot package under ${DOT_DIR}, want at least 1`);
  for (const d of dots) {
    for (const [side, kit] of [
      ["old", OLD_KIT],
      ["new", NEW_KIT],
    ])
      if (d[side] !== null) return red(`${d.file} fails the config check of dispatch ${kit.tag}: ${d[side]}`);
    if (d.declares) return red(`${d.file} declares suc_khoe.${DOT_NEW_KEY}`);
  }
  const said = DEFAULT_KEYS.filter((k) => k.from === "kho").map((k) => `${last(k.key)}=${k.value}`);
  return {
    ok: true,
    line: [
      `keys: kit ${NEW_KIT.tag} reads ${said.join(", ")} from the repo and ${last(wantDefault[0])}=true from the default, the only key on by default; ${CONFIG} equals origin/main`,
      `keys: ${dots.length} dot packages (${dots.map((d) => d.name).join(", ")}) pass the config check of dispatch ${OLD_KIT.tag} and ${NEW_KIT.tag}; none declares suc_khoe.${DOT_NEW_KEY}`,
    ],
  };
}

export async function readInput(root, oldDir, newDir) {
  const config = readFileSync(join(root, CONFIG), "utf8");
  const [keys, dots] = await Promise.all([readKeys(config, newDir), readDots(root, oldDir, newDir)]);
  return { ...keys, config, baseConfig: gitShow(root, mergeBase(root), CONFIG), dots };
}

export async function measure({ root = repoRoot() } = {}) {
  return judge(await readInput(root, fetchKit(OLD_KIT), fetchKit(NEW_KIT)));
}

if (isMain(import.meta.url)) await cli(measure);
