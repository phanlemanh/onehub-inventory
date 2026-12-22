import { randomBytes } from "node:crypto";

import { describe, expect, it } from "vitest";

import { loadConfig } from "../src/config.ts";

const good = () => ({
  MESSAGING_PRODUCT_URL: "https://product.example.test",
  MESSAGING_SERVICE_KEY: randomBytes(24).toString("hex"),
  ZALO_SESSION_KEY: randomBytes(32).toString("base64"),
  ZALO_DATA_DIR: "/var/lib/zalo",
});

function refusal(env: Record<string, string | undefined>): string {
  try {
    loadConfig(env);
  } catch (error) {
    return (error as Error).message;
  }
  return "";
}

describe("the configuration of the service", () => {
  it("reads the four variables", () => {
    const env = good();
    const config = loadConfig(env);
    expect(config.productUrl).toBe("https://product.example.test");
    expect(config.serviceKey).toBe(env.MESSAGING_SERVICE_KEY);
    expect(config.sessionSecret.toString("base64")).toBe(env.ZALO_SESSION_KEY);
    expect(config.dataDir).toBe("/var/lib/zalo");
    expect(config.bypassSecret).toBeUndefined();
  });

  it("reads the optional bypass of the trial address", () => {
    expect(loadConfig({ ...good(), PRODUCT_BYPASS_SECRET: "bypass" }).bypassSecret).toBe("bypass");
  });

  it.each([
    ["ZALO_SESSION_KEY", undefined],
    ["ZALO_SESSION_KEY", ""],
    ["ZALO_SESSION_KEY", randomBytes(16).toString("base64")],
    ["ZALO_SESSION_KEY", "not base64 at all, not even close!!"],
    ["MESSAGING_SERVICE_KEY", undefined],
    ["MESSAGING_SERVICE_KEY", randomBytes(15).toString("hex") + "a"],
    ["ZALO_DATA_DIR", undefined],
    ["MESSAGING_PRODUCT_URL", undefined],
    ["MESSAGING_PRODUCT_URL", "not-an-address"],
  ])("names %s and not its value when it is missing or wrong", (name, value) => {
    const message = refusal({ ...good(), [name]: value });
    expect(message).toContain(name);
    if (value) expect(message).not.toContain(value);
  });

  it("asks for https, except on this machine", () => {
    const at = (url: string) => refusal({ ...good(), MESSAGING_PRODUCT_URL: url });
    expect(at("http://product.example.test")).toContain("MESSAGING_PRODUCT_URL");
    expect(at("http://localhost.example.test")).toContain("MESSAGING_PRODUCT_URL");
    for (const url of ["http://localhost:3470", "http://127.0.0.1:3470", "http://[::1]:3470"])
      expect(at(url), url).toBe("");
  });
});
