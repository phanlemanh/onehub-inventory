// The error Excel 365 shows in a cell (row NT-H, nap-tep-loi-excel-moi). For a new error such as #SPILL! Excel writes
// #VALUE! in the cell, for older programs, and keeps the real one in the workbook's rich data; the cell's `vm` attribute
// points there. This follows that mark, part by part, to the error's number and gives its name. Any gap on the way — a
// missing part, a broken one, an index out of its list, an unknown number — gives null and the cell keeps its own text.
import { strFromU8, unzipSync } from "fflate";

/** Numbers of the Error Types of MS-XLSX 2.3.6.1.3. 18 is an outside service's error: the file does not say its name. */
const NAMES: ReadonlyMap<number, string> = new Map([
  [4, "#NAME?"],
  [8, "#SPILL!"],
  [9, "#CONNECT!"],
  [10, "#BLOCKED!"],
  [11, "#UNKNOWN!"],
  [12, "#FIELD!"],
  [13, "#CALC!"],
  [14, "#BUSY!"],
  [17, "#BUSY!"],
  [19, "#TIMEOUT!"],
]);

const METADATA = "xl/metadata.xml";
const VALUES = "xl/richData/rdrichvalue.xml";
const STRUCTURES = "xl/richData/rdrichvaluestructure.xml";
const RICH_TYPE = "XLRICHVALUE";

/** Each element of this name with its attributes and what it holds, in order, whatever its namespace prefix. */
function elements(xml: string, name: string): { tag: string; inner: string }[] {
  const re = new RegExp(
    `<(?:[\\w.-]+:)?${name}(?=[\\s/>])([^>]*?)(?:/>|>([\\s\\S]*?)</(?:[\\w.-]+:)?${name}>)`,
    "g",
  );
  return [...xml.matchAll(re)].map((m) => ({ tag: m[1] ?? "", inner: m[2] ?? "" }));
}

/** One attribute with this very name: `t` is not `xr:t`. */
const attribute = (tag: string, key: string): string | null =>
  new RegExp(`(?:^|\\s)${key}="([^"]*)"`).exec(tag)?.[1] ?? null;

/** An index written as plain digits, null otherwise. */
const index = (text: string | null | undefined): number | null =>
  text && /^\d+$/.test(text.trim()) ? Number(text) : null;

/** From a cell's `vm` to the name of its error, for one workbook. Never throws. */
export function richErrors(bytes: Uint8Array): (vm: number) => string | null {
  const none = () => null;
  try {
    const wanted = new Set([METADATA, VALUES, STRUCTURES]);
    const parts = unzipSync(bytes, { filter: (f) => wanted.has(f.name) });
    if (Object.keys(parts).length < wanted.size) return none;
    const [metadata, values, structures] = [METADATA, VALUES, STRUCTURES].map((p) =>
      strFromU8(parts[p]!),
    ) as [string, string, string];

    const types = elements(metadata, "metadataType").map((t) => attribute(t.tag, "name"));
    // The blocks a cell's `vm` counts, from 1; each holds one record (type from 1, value from 0).
    const cellBlocks = elements(elements(metadata, "valueMetadata")[0]?.inner ?? "", "bk").map(
      (b) => elements(b.inner, "rc"),
    );
    // The blocks of the rich type, from 0; each names a place in the list of rich values.
    const richBlocks = elements(
      elements(metadata, "futureMetadata").find((f) => attribute(f.tag, "name") === RICH_TYPE)
        ?.inner ?? "",
      "bk",
    ).map((b) => index(attribute(elements(b.inner, "rvb")[0]?.tag ?? "", "i")));
    const richValues = elements(values, "rv").map((v) => ({
      structure: index(attribute(v.tag, "s")),
      cells: elements(v.inner, "v").map((c) => c.inner),
    }));
    const shapes = elements(structures, "s").map((s) => ({
      type: attribute(s.tag, "t"),
      keys: elements(s.inner, "k").map((k) => attribute(k.tag, "n")),
    }));

    return (vm) => {
      const record = cellBlocks[vm - 1]?.find(
        (rc) => types[(index(attribute(rc.tag, "t")) ?? 0) - 1] === RICH_TYPE,
      );
      const block = index(attribute(record?.tag ?? "", "v"));
      const place = block === null ? null : richBlocks[block];
      const value = place === null || place === undefined ? undefined : richValues[place];
      const shape = value?.structure === null ? undefined : shapes[value?.structure ?? -1];
      if (!value || shape?.type !== "_error") return null;
      const code = index(value.cells[shape.keys.indexOf("errorType")]);
      return code === null ? null : (NAMES.get(code) ?? null);
    };
  } catch {
    return none;
  }
}
