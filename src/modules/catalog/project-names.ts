// Names of the shared catalog's projects by their slug (row DT-5a): a company's pending unit can belong to a project of
// the catalog before the catalog has the unit itself, and its listing shows that project's name.
import type { QueryClient } from "./read-units";

/** The name of each of these projects, by slug; a slug that is not a project of the catalog is simply absent. */
export async function readCatalogProjectNames(
  client: QueryClient,
  slugs: readonly string[],
): Promise<Map<string, string>> {
  if (slugs.length === 0) return new Map();
  const { rows } = await client.query(
    "select slug, name from catalog_nodes where node_type = 'project' and slug = any($1::text[])",
    [[...new Set(slugs)]],
  );
  return new Map((rows as { slug: string; name: string }[]).map((r) => [r.slug, r.name]));
}
