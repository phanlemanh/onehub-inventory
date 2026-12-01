// AC-1: the widths design-assembly is told equal the widths of the Playwright projects, in order.
import { readText, rootOf, say, fail } from "./lib.mjs";

const root = rootOf();
const sizes = JSON.parse(readText(root, "design/screen-sizes.json")).widths;
const config = readText(root, "playwright.config.ts");
const projects = [...config.matchAll(/\{\s*name:\s*"[^"]*",\s*width:\s*(\d+)/g)].map((m) => Number(m[1]));
if (projects.length === 0) fail("screen-sizes: no playwright project width found in playwright.config.ts", 2);
const extra = sizes.filter((w) => !projects.includes(w));
if (extra.length) fail(extra.map((w) => `screen-sizes: width ${w} is not a playwright project`));
const missing = projects.filter((w) => !sizes.includes(w));
if (missing.length) fail(missing.map((w) => `screen-sizes: playwright project ${w} is missing from design/screen-sizes.json`));
if (sizes.join() !== projects.join()) fail(`screen-sizes: order ${sizes.join(", ")} differs from ${projects.join(", ")}`);
say(`screen-sizes: ${sizes.join(", ")} = playwright projects`);
