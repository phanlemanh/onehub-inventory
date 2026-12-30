// Row ZL-4 (so-co-zalo-va-ket-ban, AC-8, eval E8), SP-4: what a customer is given is built by the module `sharing`, and nothing
// of an owner on the network can get there. No customer page exists yet, so this holds the module it will be built from; what
// a stranger can open today is walked in tests/e2e-db/ket-ban-trang-khach.spec.ts. Each rule has its broken copy.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..");
const SHARING = "src/modules/sharing";

type Module = { name: string; depends_on: string[] };

/** The files that take something from the module of the network, or name one of its tables or doors. */
const reaches = (files: [string, string][]) =>
  files
    .filter(([, text]) =>
      /modules\/messaging|\.\.\/messaging|\/messaging\/|\bmessaging_|\bconversations?\b/.test(text),
    )
    .map(([file]) => file);
/** Every module `from` may use, straight or through another. */
function behind(modules: Module[], from: string): Set<string> {
  const seen = new Set<string>();
  const visit = (name: string): void => {
    for (const next of modules.find((m) => m.name === name)?.depends_on ?? [])
      if (!seen.has(next)) visit((seen.add(next), next));
  };
  visit(from);
  return seen;
}

const files = readdirSync(join(ROOT, SHARING), { recursive: true, encoding: "utf8" })
  .filter((file) => /\.tsx?$/.test(file))
  .map((file): [string, string] => [file, readFileSync(join(ROOT, SHARING, file), "utf8")]);
/** Each module of the map with those it may use: one block a module, one line for its list. */
const modules = readFileSync(join(ROOT, "architecture/modules.yaml"), "utf8")
  .split(/^ {2}- name: /m)
  .slice(1)
  .map((block): Module => ({
    name: /^[\w-]+/.exec(block)![0],
    depends_on: /^ {4}depends_on: \[(.*?)\]/m.exec(block)![1]!.split(/,\s*/).filter(Boolean),
  }));

describe("what a customer is given knows nothing of the network", () => {
  it("no file of sharing takes from messaging or names what it keeps", () => {
    expect(files.length).toBeGreaterThan(10);
    expect(reaches(files)).toEqual([]);
    for (const broken of [
      'import { standing } from "@/modules/messaging";',
      'import { readRelations } from "../messaging/relation-store";',
      'await client.query("select relation from messaging_relations");',
    ])
      expect(reaches([...files, ["planted.ts", broken]]), broken).toEqual(["planted.ts"]);
  });

  it("sharing may not depend on messaging, straight or through another module", () => {
    const all = behind(modules, "sharing");
    expect([...all]).toContain("listings");
    expect([...all]).not.toContain("messaging");
    const planted = modules.map((m) =>
      m.name === "listings" ? { ...m, depends_on: [...m.depends_on, "messaging"] } : m,
    );
    expect([...behind(planted, "sharing")]).toContain("messaging");
  });
});
