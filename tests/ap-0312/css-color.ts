// Reads colour roles out of the stylesheet text the way the browser would: a block's own value, else :root's,
// following var() until a hex. Shared by the status colour test of record ap-quyet-dinh-thiet-ke-0312 (E1).

/** Tailwind's own colours that the stylesheet points at and does not declare itself. */
const BUILT_IN: Record<string, string> = { "--color-white": "#ffffff", "--color-black": "#000000" };

function declarations(css: string, selector: ":root" | ".dark"): Map<string, string> {
  const out = new Map<string, string>();
  const escaped = selector.replace(".", "\\.");
  const blocks = css.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, "g"));
  for (const block of blocks) {
    for (const m of (block[1] ?? "").matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
      if (m[1] && m[2]) out.set(m[1], m[2].trim());
    }
  }
  return out;
}

/** The hex a custom property resolves to in the given block, or throws naming the property it could not follow. */
export function resolveCssColor(css: string, block: ":root" | ".dark", name: string): string {
  const root = declarations(css, ":root");
  const own = block === ".dark" ? declarations(css, ".dark") : root;
  let current = name;
  for (let hops = 0; hops < 10; hops++) {
    const value = own.get(current) ?? root.get(current) ?? BUILT_IN[current];
    if (value === undefined) throw new Error(`${current} is not declared in ${block}`);
    const ref = /^var\((--[\w-]+)\)$/.exec(value)?.[1];
    if (ref === undefined) {
      if (!/^#[0-9a-f]{6}$/i.test(value))
        throw new Error(`${current} is ${value}, not a hex colour`);
      return value.toLowerCase();
    }
    current = ref;
  }
  throw new Error(`${name} does not resolve within 10 steps`);
}

function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

/** WCAG 2.2 contrast ratio of two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const la = luminance(a);
  const lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
