// Module hooks for E2, registered after tsx so they run first.
// - @playwright/test resolves to the stand-in next to this file.
// - With KIEM60_VAI_THEM set, the register loader returns one more role of that name (the "register" run of E2).
const GIA = new URL("./playwright-gia.mjs", import.meta.url).href;

export async function resolve(specifier, context, next) {
  if (specifier === "@playwright/test") return { url: GIA, shortCircuit: true };
  return next(specifier, context);
}

export async function load(url, context, next) {
  const out = await next(url, context);
  const extra = process.env["KIEM60_VAI_THEM"];
  if (!extra || !url.endsWith("/tools/e2e_templates/register.ts")) return out;
  const source = String(out.source);
  if (!/function loadRegister\b/.test(source)) throw new Error("kiem-60: register.ts không còn loadRegister");
  const patch = `
{ const that = loadRegister;
  loadRegister = function (...a) {
    const r = that(...a);
    return { ...r, roles: [...r.roles, { name: ${JSON.stringify(extra)}, label: null }] };
  }; }
`;
  return { ...out, source: source + patch };
}
