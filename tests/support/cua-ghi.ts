// The write doors of /api/v1 and how each one refuses a write from a tab drawn for somebody else (record
// trang-cu-khong-ghi-nham). A door is one writing method of one route file. The guard test reads the doors from the tree and
// compares them with this list; the database test calls every checked and every inbox door through its real route file.
import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import ts from "typescript";

export const API_ROOT = "src/app/api/v1";

/** Compared by the shared door, or by the two handlers that read the session themselves: 401 before any data is touched. */
export const CHECKED: readonly string[] = [
  "POST company-layer/[part]",
  "PATCH company-layer/[part]/[id]",
  "POST company-layer/[part]/[id]/retire",
  "POST company-layer/pending-projects/[id]/link",
  "DELETE company-layer/pending-projects/[id]/link",
  "POST company-layer/pending-units/assign",
  "POST company-layer/pending-units/match",
  "PUT company/fee-schedule",
  "POST contacts",
  "PATCH contacts/[id]",
  "DELETE contacts/[id]",
  "POST contacts/[id]/erase",
  "POST contacts/[id]/merge",
  "POST contacts/[id]/reveal",
  "POST contacts/lookup",
  "POST handovers",
  "POST handovers/[id]/undo",
  "POST imports",
  "POST imports/[id]/batches",
  "POST imports/[id]/undo",
  "POST imports/preview",
  "POST imports/suggest",
  "PATCH listing-photos/[photoId]",
  "POST listings",
  "PATCH listings/[id]",
  "DELETE listings/[id]",
  "POST listings/[id]/claim",
  "PATCH listings/[id]/list-agent",
  "POST listings/[id]/owners",
  "DELETE listings/[id]/owners/[ownerId]",
  "POST listings/[id]/owners/[ownerId]/reveal",
  "POST listings/[id]/photos",
  "POST members",
  "POST members/[id]/lock",
  "POST members/[id]/remove",
  "PUT members/[id]/roles",
  "POST members/[id]/unlock",
  "POST messaging/channel/code",
  "POST messaging/channel/code/watch",
  "POST messaging/channel/disconnect",
  "POST saved-views",
  "PATCH saved-views/[id]",
  "DELETE saved-views/[id]",
  "POST share-links",
];

/** The inbox compares by itself and answers 409 `another-owner`: its screens act on that word (row ZL-2). */
export const INBOX: readonly string[] = [
  "POST messaging/asks/[listing]",
  "POST messaging/buyers",
  "PATCH messaging/conversations/[id]",
  "POST messaging/conversations/[id]/assignment",
  "POST messaging/conversations/[id]/contact",
  "PATCH messaging/conversations/[id]/contact",
  "PATCH messaging/conversations/[id]/entries/[entry]",
  "POST messaging/conversations/[id]/here",
  "POST messaging/conversations/[id]/listings",
  "POST messaging/conversations/[id]/messages",
  "POST messaging/conversations/[id]/notes",
  "POST messaging/conversations/[id]/reply",
  "POST messaging/conversations/[id]/reply/dismiss",
  "POST messaging/conversations/[id]/reply/record",
  "POST messaging/conversations/[id]/unlock",
  "POST messaging/find",
  "POST messaging/invitations",
  "POST messaging/lookups/[task]",
  "POST messaging/lookups/contact",
  "POST messaging/lookups/number",
  "POST messaging/photos/[entry]/listings",
  "PUT messaging/reading",
];

/** Compared by nobody, and why. */
export const EXEMPT: Readonly<Record<string, string>> = {
  "POST auth/code": "asks for a sign-in code: there is no session to compare with yet",
  "POST auth/session": "signs in: it makes the session",
  "DELETE auth/session": "signs out: whoever is signed in, the browser is to be signed out",
  "PUT auth/session/company": "changes the company of the session itself",
  "POST messaging/service": "the messaging service calls with its own key, never from a tab",
  "POST web-vitals": "speed samples go by sendBeacon, which carries no header of ours",
};

const WRITE = /^(POST|PUT|PATCH|DELETE)$/;
const bound = (n: ts.BindingName): string[] =>
  ts.isIdentifier(n)
    ? [n.text]
    : n.elements.flatMap((e) => (ts.isOmittedExpression(e) ? [] : bound(e.name)));

/** Every writing method a route file exports, however it is written; `export *` cannot be read here and is refused. */
export function writingMethods(path: string, text: string): string[] {
  const out: string[] = [];
  ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true).forEachChild((n) => {
    if (ts.isExportDeclaration(n)) {
      if (!n.exportClause || !ts.isNamedExports(n.exportClause))
        throw new Error(`${path}: «export *» hides which methods it has`);
      out.push(...n.exportClause.elements.map((e) => e.name.text));
    }
    if (!ts.canHaveModifiers(n)) return;
    if (!ts.getModifiers(n)?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return;
    if (ts.isFunctionDeclaration(n) && n.name) out.push(n.name.text);
    if (ts.isVariableStatement(n))
      out.push(...n.declarationList.declarations.flatMap((d) => bound(d.name)));
  });
  return out.filter((m) => WRITE.test(m));
}

/** Every write door under `root`, as «METHOD route». */
export function writeDoors(root: string = API_ROOT): string[] {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((f) => f.isFile() && /^route\.(ts|tsx|js|jsx|mjs)$/.test(f.name))
    .flatMap((f) => {
      const path = join(f.parentPath, f.name);
      const route = relative(root, f.parentPath).split(sep).join("/");
      return writingMethods(path, readFileSync(path, "utf8")).map((m) => `${m} ${route}`);
    })
    .sort();
}
