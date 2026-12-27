// The rule «a change made from old roles is refused» lives in the product's code, not in the database function
// (_acceptance/doi-vai-khong-de-len-nhau, E7), so it holds only while every change of roles goes through it: one caller
// of the function, one caller of that caller, and the roles seen come from the person's own request.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

const RULE = "src/modules/identity/members.ts";
const DOOR = "src/modules/identity/members-http.ts";
type Files = Readonly<Record<string, string>>;

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return path === "src/generated" ? [] : sources(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}
const product: Files = Object.fromEntries(
  sources("src").map((path) => [path, readFileSync(path, "utf8")]),
);

/** The code without its comments: a sentence about a function is not a call of it. */
const code = (text: string) =>
  text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|\s)\/\/[^\n]*/g, "$1");
const IMPORT = /import\s*(?:type\s*)?\{[^}]*\}\s*from\s*["'][^"']+["']/g;
/**
 * Every place that names `name`, its declaration and its imports aside, as «file» once per place. A name handed on
 * («run(setMemberRoles)») or put together from parts is a way to call it as much as a call is.
 */
const callers = (files: Files, name: RegExp) =>
  Object.entries(files).flatMap(([path, text]) =>
    [
      ...code(text)
        .replace(IMPORT, "")
        .replace(/function\s+setMemberRoles\s*\(/g, "")
        .matchAll(name),
    ].map(() => path),
  );

/** What is wrong with the way to the rule; empty when there is exactly one. */
function problems(files: Files): string[] {
  if (Object.keys(files).length < 100) return ["không đọc được mã sản phẩm"];
  const out: string[] = [];
  const steps = [
    ["app.member_set_roles", /\bmember_set_roles\b/g, RULE],
    ["setMemberRoles", /\bsetMemberRoles\b/g, DOOR],
  ] as const;
  for (const [name, call, home] of steps) {
    const found = callers(files, call);
    if (found.length === 0) out.push(`${name}: không còn chỗ gọi`);
    if (found.length > 1) out.push(`${name}: hai chỗ gọi (${found.join(", ")})`);
    if (found.length === 1 && found[0] !== home) out.push(`${name}: gọi ở ${found[0]}`);
  }
  // Another name for the function would hide a second caller from the count above.
  for (const [path, text] of Object.entries(files))
    if (/\bsetMemberRoles\s+as\b/.test(code(text)))
      out.push(`setMemberRoles: mang tên khác ở ${path}`);
  const body = code(files[DOOR] ?? "");
  const read = /const input = await body\(req, RolesBody\)/.test(body);
  const given = /setMemberRoles\(\s*deps,\s*ctx,\s*userId,\s*\{\s*seen: input\.seen,/.test(body);
  if (!read || !given) out.push("đã thấy không lấy từ người bấm");
  return out;
}
const but = (path: string, change: (text: string) => string): Files => {
  const before = product[path] ?? "";
  const after = change(before);
  if (after === before) throw new Error(`bản phá không đổi gì: ${path}`);
  return { ...product, [path]: after };
};

describe("doi-vai-khong-de-len-nhau · one way to change roles", () => {
  it("mot-cho-goi: one caller at each step, and the roles seen come from the request", () => {
    expect(problems(product)).toEqual([]);
  });

  it("cung-khoa: the server waits on the very lock of the database function, or a removal could slip in between", () => {
    const newest = readdirSync("db/migrations")
      .filter((f) => f.endsWith(".sql"))
      .sort()
      .map((f) => readFileSync(join("db/migrations", f), "utf8"))
      .findLast((t) => /create (or replace )?function app\.member_set_roles\(/i.test(t));
    const own = newest?.slice(newest.search(/function app\.member_set_roles\(/i));
    const theirs = own?.match(/pg_advisory_xact_lock\(hashtext\('([^']+)' \|\| (\w+)::text\)\)/);
    expect(theirs?.[1], "không đọc được khoá của hàm").toBeTruthy();
    expect(own!.slice(0, own!.indexOf(theirs![0])), "khoá theo sàn khác").toMatch(
      new RegExp(`${theirs![2]}\\s+uuid\\s*:=\\s*app\\.current_company_id\\(\\)`),
    );
    expect(product[RULE], "khoá khác khoá của hàm").toContain(
      `pg_advisory_xact_lock(hashtext('${theirs![1]}' || app.current_company_id()::text))`,
    );
  });

  it("chieu-do: a second caller, no caller and a server that reads the roles seen itself are each named", () => {
    const elsewhere = "src/modules/identity/roles.ts";
    expect(
      problems(but(elsewhere, (t) => `${t}\nexport const q = "select app.member_set_roles($1)";`)),
    ).toEqual([`app.member_set_roles: hai chỗ gọi (${RULE}, ${elsewhere})`]);
    expect(
      problems(
        but(elsewhere, (t) => `${t}\nexport const f = () => setMemberRoles(d, c, u, change);`),
      ),
    ).toEqual([`setMemberRoles: hai chỗ gọi (${DOOR}, ${elsewhere})`]);
    // Without a bracket after the name, or without the schema before it, it is still a second way.
    expect(
      problems(but(elsewhere, (t) => `${t}\nexport const g = () => run(setMemberRoles);`)),
    ).toEqual([`setMemberRoles: hai chỗ gọi (${DOOR}, ${elsewhere})`]);
    expect(
      problems(
        but(elsewhere, (t) => `${t}\nexport const s = ["app", "member_set_roles"].join(".");`),
      ),
    ).toEqual([`app.member_set_roles: hai chỗ gọi (${RULE}, ${elsewhere})`]);
    expect(problems(but(RULE, (t) => t.replaceAll("app.member_set_roles", "app.khac")))).toEqual([
      "app.member_set_roles: không còn chỗ gọi",
    ]);
    expect(problems(but(DOOR, (t) => t.replaceAll("setMemberRoles(", "khac(")))).toEqual([
      "setMemberRoles: không còn chỗ gọi",
      "đã thấy không lấy từ người bấm",
    ]);
    expect(
      problems(but(DOOR, (t) => t.replace("seen: input.seen,", "seen: await rolesNow(userId),"))),
    ).toEqual(["đã thấy không lấy từ người bấm"]);
    expect(
      problems(but(elsewhere, (t) => `${t}\nimport { setMemberRoles as doi } from "./members";`)),
    ).toEqual([`setMemberRoles: mang tên khác ở ${elsewhere}`]);
    expect(problems({})).toEqual(["không đọc được mã sản phẩm"]);
  });
});
