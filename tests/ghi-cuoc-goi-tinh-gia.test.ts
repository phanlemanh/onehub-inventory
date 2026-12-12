// Row 14a (ghi-cuoc-goi), AC-2 and Hỏi-4: from a wanted net to the owner's price — the smallest price, rounded up to a
// million, whose net is not under the net typed — and the broker rate of one sum, 0 to 5 % by 0,1, saved nowhere.
// Pinned red messages: «tinh-nguoc-24-o: …», «moi-gioi-0-toi-5: …», «tinh-gia-khong-ghi: …».
import { describe, expect, it } from "vitest";

import { formatMoneyPrecise } from "@/lib/format";
import { grossAfter } from "@/modules/listings/ui/record-parts/call-calc";

import {
  DEFAULT_OWN_ITEM,
  defaultFeeSchedule,
  grossForNet,
  netToSeller,
  parseRatePercent,
  withBrokerRate,
  type FeeInclusion,
} from "@/modules/company-config";

const MILLION = 1_000_000;
const INCLUSIONS: readonly FeeInclusion[] = ["Included", "Excluded"];
const BROKER_RATES = [0, DEFAULT_OWN_ITEM.rateBasisPoints, 500] as const;
const NETS = [MILLION, 950 * MILLION, 2_750 * MILLION, 120_000 * MILLION] as const;

describe("tinh-nguoc-24-o", () => {
  const cells = INCLUSIONS.flatMap((inclusion) =>
    BROKER_RATES.flatMap((rate) => NETS.map((net) => ({ inclusion, rate, net }))),
  );

  it("has 24 cells", () => expect(cells).toHaveLength(24));

  it.each(cells)("$inclusion · broker $rate bp · net $net", ({ inclusion, rate, net }) => {
    const items = withBrokerRate(defaultFeeSchedule(), rate)!;
    const g = grossForNet(net, inclusion, items);
    expect(g, "tinh-nguoc-24-o: không ra giá").not.toBeNull();
    expect(g! % MILLION, "tinh-nguoc-24-o: giá không tròn triệu").toBe(0);
    expect(
      netToSeller(g, inclusion, items)!,
      "tinh-nguoc-24-o: về tay dưới số đã gõ",
    ).toBeGreaterThanOrEqual(net);
    if (g! > MILLION)
      expect(
        netToSeller(g! - MILLION, inclusion, items)!,
        "tinh-nguoc-24-o: giá chưa nhỏ nhất",
      ).toBeLessThan(net);
    if (inclusion === "Excluded")
      expect(g, "tinh-nguoc-24-o: không bao phí mà hai số khác nhau").toBe(net);
  });

  it("rounds a net that is not a whole million up to the next million, fees excluded too", () => {
    expect(grossForNet(950_500_000, "Excluded", defaultFeeSchedule())).toBe(951 * MILLION);
  });

  it("gives no price for a net that is not a positive whole number", () => {
    for (const net of [0, -MILLION, 1.5, Number.NaN, Number.MAX_SAFE_INTEGER + 2])
      expect(grossForNet(net, "Included", defaultFeeSchedule())).toBeNull();
  });
});

describe("moi-gioi-0-toi-5", () => {
  it("takes 0 to 5 % by 0,1 on the default own item, and refuses −0,1 · 5,1 · 0,05", () => {
    const rate = (text: string) => withBrokerRate(defaultFeeSchedule(), parseRatePercent(text)!);
    expect(rate("1,5")?.find((i) => i.code === DEFAULT_OWN_ITEM.code)?.rateBasisPoints).toBe(150);
    expect(rate("0")).not.toBeNull();
    expect(rate("5")).not.toBeNull();
    for (const text of ["-0,1", "5,1", "0,05"])
      expect(rate(text), `moi-gioi-0-toi-5: nhận «${text}»`).toBeNull();
  });

  it("leaves the law items as they are", () => {
    const law = (items: ReturnType<typeof defaultFeeSchedule>) =>
      items.filter((i) => i.kind === "Law");
    expect(law(withBrokerRate(defaultFeeSchedule(), 300)!)).toEqual(law(defaultFeeSchedule()));
  });
});

describe("tinh-gia-khong-ghi", () => {
  it("changes neither the schedule it is given nor any item of it", () => {
    const items = Object.freeze(defaultFeeSchedule().map((i) => Object.freeze({ ...i })));
    expect(() => withBrokerRate(items, 200), "tinh-gia-khong-ghi: đổi bảng thuế phí").not.toThrow();
    expect(
      () => grossForNet(950 * MILLION, "Included", items),
      "tinh-gia-khong-ghi: đổi bảng thuế phí",
    ).not.toThrow();
    expect(items.find((i) => i.code === DEFAULT_OWN_ITEM.code)?.rateBasisPoints).toBe(
      DEFAULT_OWN_ITEM.rateBasisPoints,
    );
  });
});

// S4 round 1 (AC-4): «Về tay» typed last stands; the asking price follows the condition and the rate.
describe("grossAfter", () => {
  const items = defaultFeeSchedule();
  const net = (inclusion: FeeInclusion, broker = "1") =>
    ({ inclusion, broker, from: "net", net: "950 triệu" }) as const;
  it("follows the typed net under each condition and rate", () => {
    for (const inclusion of INCLUSIONS)
      expect(grossAfter(net(inclusion), items)).toBe(
        formatMoneyPrecise(grossForNet(950 * MILLION, inclusion, withBrokerRate(items, 100)!)!),
      );
    expect(grossAfter(net("Excluded"), items), "khong-bao-phi-hai-so-bang-nhau").toBe(
      formatMoneyPrecise(950 * MILLION),
    );
    expect(grossAfter(net("Included", "2,5"), items)).toBe(
      formatMoneyPrecise(grossForNet(950 * MILLION, "Included", withBrokerRate(items, 250)!)!),
    );
  });
  it("leaves the price alone when the price was typed last or nothing reads", () => {
    expect(grossAfter({ ...net("Included"), from: "gross" }, items)).toBeNull();
    expect(grossAfter({ ...net("Included"), net: "abc" }, items)).toBeNull();
    expect(grossAfter(net("Included", "9"), items)).toBeNull();
  });
});
