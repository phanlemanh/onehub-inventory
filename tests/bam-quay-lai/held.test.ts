// Row BL-1, AC-10: the words of the inventory's address held back from Next (decision 0108): what the proxy tells Next,
// what it hands to the page, and that nobody else can.
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DRAFT_PARAM, RECORD_PARAM, SEND_PARAM } from "@/components/candidate/record-panel";
import { HELD_HEADER, HELD_WORDS, holdBack, wholeQuery } from "@/modules/listings";
import { QUERY_WORD } from "@/modules/listings/ui/query-words";

import { proxy } from "../../src/proxy";

const FORGED = "status=Closed&role=CompanyAdmin&view=khong-phai-cua-minh";
/** What Next and the page get for an address: the address told to Next, and the header the page reads. */
function through(search: string, headers: Record<string, string> = {}) {
  const url = `https://san.test/inventory${search}`;
  const answer = proxy(new NextRequest(url, { headers }))!;
  const passed = (answer.headers.get("x-middleware-override-headers") ?? "").split(",");
  return {
    told: new URL(answer.headers.get("x-middleware-rewrite") ?? url).search,
    held: passed.includes(HELD_HEADER)
      ? answer.headers.get(`x-middleware-request-${HELD_HEADER}`)
      : null,
    passed,
  };
}
/** The query as Next gives it to a page. */
const given = (search: string) => {
  const params = new URLSearchParams(search);
  return Object.fromEntries(
    [...new Set(params.keys())].map((word) => {
      const all = params.getAll(word);
      return [word, all.length > 1 ? all : all[0]];
    }),
  );
};
const page = (search: string, headers?: Record<string, string>) => {
  const { told, held } = through(search, headers);
  return wholeQuery(given(told), held);
};
afterEach(() => vi.unstubAllEnvs());

describe("the address in two", () => {
  it("every filter picked in place is one page to Next", () => {
    const picked = [
      "",
      "?status=Active",
      "?status=Hold&record=a",
      "?filter=Listing.unitNumber%3AA1&filter=Unit.bedroomsTotal%3A2",
      "?place=%5BD%E1%BB%B1+%C3%A1n%5D+A",
      "?them=1",
      "?gui=1",
    ];
    expect(new Set(picked.map((search) => through(search).told))).toEqual(new Set([""]));
  });
  it("the words of the record panel are the panel's own", () => {
    expect(HELD_WORDS).toEqual([
      QUERY_WORD.status,
      QUERY_WORD.filter,
      QUERY_WORD.place,
      RECORD_PARAM,
      DRAFT_PARAM,
      SEND_PARAM,
    ]);
  });
  it.each([
    "?unit=A1&building=B",
    // The server finds the one unit and sends the person to its record: a page of its own each time it is asked for.
    "?unit=A1&status=Active",
    "?unit=A1&record=a",
    "?view=goc-nhin-1",
    "?role=ListAgent&zalo=1",
    "?trang-thai=dang-ban&vung=A",
  ])("%s goes to Next as it is", (search) => {
    expect(through(search)).toMatchObject({ told: search, held: null });
  });
});

describe("the page is told the address the person opened", () => {
  it.each([
    "?status=Active",
    "?view=goc-nhin-1&status=Active&record=a",
    "?unit=A1&place=X&place=Y&filter=a%3A1&filter=a%3A2",
    "?status=&record=",
    "?status=%zz&filter=%F0%9F%8F%A0+%26+%3D",
    "?vung=X&status=Active",
  ])("%s", (search) => {
    expect(page(search)).toEqual(given(search));
  });
  it("an address too long for a header goes to Next as it is", () => {
    const long = `?filter=${"a".repeat(5_000)}`;
    expect(through(long)).toMatchObject({ told: long, held: null });
    expect(page(long)).toEqual(given(long));
  });
});

describe("a header from outside", () => {
  it.each(["", "?unit=A1", "?view=v", "?status=Active", `?filter=${"a".repeat(5_000)}`])(
    "is dropped at «%s»",
    (search) => {
      expect(page(search, { [HELD_HEADER]: FORGED }), "the header from outside was read").toEqual(
        given(search),
      );
      expect(page(search, { "X-Inventory-Held": FORGED })).toEqual(given(search));
    },
  );
  it("the other headers of the request go on", () => {
    const { passed } = through("?status=Active", { cookie: "a=b", "accept-language": "vi" });
    expect(passed).toEqual(expect.arrayContaining(["cookie", "accept-language", HELD_HEADER]));
  });
});

describe("no proxy before the page", () => {
  it("the page reads the address Next gives it", () => {
    expect(wholeQuery(given("?status=Active&record=a"), null)).toEqual(
      given("?status=Active&record=a"),
    );
    // A header from outside says nothing where Next gives a filter itself, and never a word of another kind.
    expect(wholeQuery(given("?status=Active"), FORGED)).toEqual(given("?status=Active"));
    expect(wholeQuery(given("?unit=A1"), FORGED)).toEqual({ unit: "A1", status: "Closed" });
  });
  it("nothing is held back twice", () => {
    expect(holdBack(new URLSearchParams("unit=A1"))).toBeNull();
  });
});
