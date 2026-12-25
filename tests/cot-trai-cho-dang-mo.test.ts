// Which place of the left column is open while a screen below it is (row ZL-3: a conversation opened from «Tất cả» of the inbox).
import { expect, it } from "vitest";

import { openLinkIndex } from "../src/components/templates/app-shell/second-column";

const LINKS = ["/inbox?place=mine", "/inbox", "/inbox?place=all"].map((href) => ({
  href,
  title: href,
}));
const open = (path: string, search = "") => LINKS[openLinkIndex(LINKS, path, search)]?.href;

it("a page inside a screen keeps the place its address carries", () => {
  expect(open("/inbox/a", "conversation=t&place=all")).toBe("/inbox?place=all");
  expect(open("/inbox/a", "conversation=t&place=mine")).toBe("/inbox?place=mine");
  expect(open("/inbox/a", "conversation=t")).toBe("/inbox");
  expect(open("/inbox", "place=all")).toBe("/inbox?place=all");
  expect(open("/inbox")).toBe("/inbox");
  expect(open("/inboxes", "place=all")).toBeUndefined();
});

it("a page inside a screen whose links carry nothing keeps the first link that leads there", () => {
  const plain = ["/listings", "/listings/new", "/people"].map((href) => ({ href, title: href }));
  expect(openLinkIndex(plain, "/people/p1", "")).toBe(2);
  expect(openLinkIndex(plain, "/listings/l1", "")).toBe(0);
  const twice = ["/people", "/people"].map((href, i) => ({ href, title: `${href} ${i}` }));
  expect(openLinkIndex(twice, "/people/p1", "")).toBe(0);
});

it("words of the address that no link asks for change nothing, on the screen and on a page inside it", () => {
  const views = ["/inventory", "/inventory?view=a"].map((href) => ({ href, title: href }));
  expect(openLinkIndex(views, "/inventory", "sort=price")).toBe(0);
  expect(openLinkIndex(views, "/inventory", "sort=price&view=a")).toBe(1);
  expect(openLinkIndex(views, "/inventory/l1", "sort=price")).toBe(0);
  expect(openLinkIndex(views, "/inventory/l1", "sort=price&view=b")).toBe(0);
});

it("a place that asks for other words gives way to the screen it is inside", () => {
  const links = ["/people", "/people/groups?view=a"].map((href) => ({ href, title: href }));
  expect(openLinkIndex(links, "/people/groups", "")).toBe(0);
  expect(openLinkIndex(links, "/people/groups", "view=a")).toBe(1);
});
