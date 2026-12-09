// The entry of /proto/them-can-tren-luoi (row 12b, design pass S1-D): the registry in page.tsx loads it by slug.
import { ThemCanTrenLuoiShowcase } from "./them-can-tren-luoi-showcase";
import { roleOf, stateOf } from "./them-can-tren-luoi-data";

type Query = Record<string, string | string[] | undefined>;

/** The showcase at the state and role the address names; a new key per state so each opens fresh. */
export async function proto(searchParams: Promise<Query>) {
  const { state, vai } = await searchParams;
  const s = stateOf(state);
  const r = roleOf(vai);
  return <ThemCanTrenLuoiShowcase key={`${s}-${r}`} state={s} role={r} />;
}
